"""Standalone thermodynamic property calculations using CoolProp HEOS."""

import json
import math
import sys

import CoolProp as CP
import CoolProp.CoolProp as properties


FLUIDS = {
    "oxygen": "Oxygen",
    "nitrogen": "Nitrogen",
    "helium": "Helium",
    "hydrogen": "Hydrogen",
}


def finite_number(value, name):
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise ValueError(f"{name} must be a finite number")
    return value


def mixture_state(temperature_k, mole_fractions):
    """Construct an isolated HEOS state with validated SI inputs."""
    temperature = finite_number(temperature_k, "temperature_k")
    if temperature <= 0:
        raise ValueError("temperature_k must be positive")
    if not isinstance(mole_fractions, dict) or set(mole_fractions) - FLUIDS.keys():
        raise ValueError("Supported components are oxygen, nitrogen, helium and hydrogen")

    fractions = {
        name: finite_number(mole_fractions.get(name, 0), name)
        for name in FLUIDS
    }
    if any(value < 0 or value > 1 for value in fractions.values()):
        raise ValueError("Mole fractions must be between 0 and 1")
    total = sum(fractions.values())
    if not math.isclose(total, 1, rel_tol=0, abs_tol=1e-9):
        raise ValueError("Mole fractions must sum to 1")
    components = [name for name, fraction in fractions.items() if fraction > 0]
    state = CP.AbstractState("HEOS", "&".join(FLUIDS[name] for name in components))
    if len(components) > 1:
        state.set_mole_fractions([fractions[name] / total for name in components])
    return state, temperature, {name: fraction / total for name, fraction in fractions.items()}


def pressure_properties(state, temperature, pressure):
    try:
        state.update(CP.PT_INPUTS, pressure, temperature)
        density = state.rhomass()
        compressibility = state.compressibility_factor()
        if not all(math.isfinite(v) and v > 0 for v in (density, compressibility)):
            raise ValueError("Nonfinite or nonpositive property result")
    except (ValueError, RuntimeError) as error:
        raise ValueError(f"CoolProp evaluation failed at {pressure} Pa: {error}") from error
    return {"pressure_pa": pressure, "density_kg_m3": density, "compressibility_factor": compressibility}


def result_metadata(temperature, fractions):
    return {
        "backend": "HEOS",
        "coolprop_version": properties.get_global_param_string("version"),
        "temperature_k": temperature,
        "mole_fractions": fractions,
    }


def calculate_properties(*, temperature_k, mole_fractions, pressures_pa):
    """Return thermodynamic properties at a batch of absolute pressures (SI)."""
    state, temperature, fractions = mixture_state(temperature_k, mole_fractions)
    if not isinstance(pressures_pa, (tuple, list)) or not pressures_pa:
        raise ValueError("pressures_pa must be a nonempty array")
    pressures = [finite_number(p, "pressure_pa") for p in pressures_pa]
    if any(p <= 0 for p in pressures):
        raise ValueError("Absolute pressures must be positive")
    rows = [pressure_properties(state, temperature, pressure) for pressure in pressures]

    return {
        **result_metadata(temperature, fractions),
        "rows": rows,
    }


def pressure_for_density(state, temperature, density):
    state.update(CP.DmassT_INPUTS, density, temperature)
    pressure = state.p()
    if not math.isfinite(pressure) or pressure <= 0:
        raise ValueError("CoolProp returned an invalid absolute pressure")
    result = pressure_properties(state, temperature, pressure)
    if not math.isclose(result["density_kg_m3"], density, rel_tol=1e-8, abs_tol=1e-10):
        raise ValueError("CoolProp density and pressure calculations disagree")
    return pressure


def calculate_density_model(*, temperature_k, mole_fractions, surface_pressure_pa, density_limit_kg_m3):
    """Return an inverse density evaluation and samples for property charts."""
    state, temperature, fractions = mixture_state(temperature_k, mole_fractions)
    surface = finite_number(surface_pressure_pa, "surface_pressure_pa")
    limit = finite_number(density_limit_kg_m3, "density_limit_kg_m3")
    if surface <= 0 or limit < 0:
        raise ValueError("Invalid pressure or density limit")
    surface_density = pressure_properties(state, temperature, surface)["density_kg_m3"]
    limit_pressure = None if limit < surface_density else pressure_for_density(state, temperature, limit)
    chart_density = max(8, surface_density * 1.25)
    chart_pressure = pressure_for_density(state, temperature, chart_density)
    maximum_pressure = max(chart_pressure, limit_pressure or surface, 3500000) * 2
    pressures = [surface + (maximum_pressure - surface) * index / 200 for index in range(201)]
    pressures.extend([chart_pressure, 100000])
    if limit_pressure is not None:
        pressures.append(limit_pressure)
    rows = [pressure_properties(state, temperature, pressure) for pressure in sorted(set(pressures))]
    if any(left["density_kg_m3"] >= right["density_kg_m3"] for left, right in zip(rows, rows[1:])):
        raise ValueError("CoolProp density curve is not strictly increasing")
    components = [name for name, fraction in fractions.items() if fraction > 0]
    fluid_names = "&".join(FLUIDS[name] for name in components)
    commands = [
        "import CoolProp as CP",
        f"state = CP.AbstractState('HEOS', {fluid_names!r})",
    ]
    if len(components) > 1:
        commands.append(f"state.set_mole_fractions({[fractions[name] for name in components]!r})")
    commands.extend([
        f"state.update(CP.PT_INPUTS, {surface!r}, {temperature!r})",
        "surface_density = state.rhomass()",
    ])
    if limit_pressure is not None:
        commands.extend([
            f"state.update(CP.DmassT_INPUTS, {limit!r}, {temperature!r})",
            "pressure = state.p()",
            f"state.update(CP.PT_INPUTS, pressure, {temperature!r})",
            "verified_density = state.rhomass()",
        ])
    return {
        **result_metadata(temperature, fractions),
        "surface_density_kg_m3": surface_density,
        "limit_pressure_pa": limit_pressure,
        "chart_pressure_pa": chart_pressure,
        "calculation_commands": "\n".join(commands),
        "rows": rows,
    }


def main():
    try:
        request = json.load(sys.stdin)
        result = calculate_properties(**request)
        print(json.dumps(result, indent=2, allow_nan=False))
    except (ValueError, TypeError, RuntimeError) as error:
        print(json.dumps({"error": str(error)}), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
