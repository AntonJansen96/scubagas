# CoolProp development model

This standalone Python module evaluates thermodynamic properties using CoolProp's HEOS backend. It supports oxygen, nitrogen, helium and hydrogen, including pure fluids and mixtures. It accepts a temperature in kelvin, mole fractions (0–1) and a batch of absolute pressures in pascals. Returned rows preserve input order and contain mass density in kg/m³ and dimensionless compressibility factor. The result includes the backend, library version, and normalized inputs for reproducibility.

## Run locally

From the repository root:

```sh
python3 -m venv /tmp/scubagas-coolprop-venv
/tmp/scubagas-coolprop-venv/bin/python -m pip install -r dev-tools/coolprop/requirements.txt
/tmp/scubagas-coolprop-venv/bin/python dev-tools/coolprop/calculator.py <<'JSON'
{"temperature_k":293.15,"mole_fractions":{"oxygen":0.21,"nitrogen":0.79},"pressures_pa":[100000,200000]}
JSON
```

Python callers can import `calculate_properties` directly. Other callers can use the JSON standard-input/standard-output interface. Invalid inputs or failed CoolProp evaluations produce a JSON error on standard error and a nonzero exit status. The function has no UI, storage or global mixture state.

CoolProp is distributed separately under its [MIT license](https://github.com/CoolProp/CoolProp/blob/master/LICENSE). Its [mixture documentation](https://coolprop.org/fluid_properties/Mixtures.html) describes the underlying model.

## Local website integration

Start the existing development server using the same virtual environment:

```sh
/tmp/scubagas-coolprop-venv/bin/python -B dev-tools/server.py
```

Open <http://127.0.0.1:8000/>. Select Technical mode, open Parameters, choose **Real gas**, and apply. The local experimental model uses CoolProp HEOS for the density-limit calculation and density-related charts. The note above the envelope identifies the library version, backend and temperature. Density reference overrides apply to the ideal model. The optimizer is available in Ideal gas mode. Selecting Ideal gas and applying restores the original calculation. The selector and API are available exclusively through the loopback development server. Refreshing the page resets the experimental selector to Ideal gas. Independent physical validation is still required before use in diving decisions.
