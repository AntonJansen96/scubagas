import Module from '../vendor/coolprop/coolprop.js';

let library;
const fluidNames = { oxygen: 'Oxygen', nitrogen: 'Nitrogen', helium: 'Helium', hydrogen: 'Hydrogen' };

function calculate(cp, request) {
  const { temperature_k: temperature, mole_fractions: fractions, surface_pressure_pa: surface, density_limit_kg_m3: limit } = request;
  if (!Number.isFinite(temperature) || temperature <= 0 || !Number.isFinite(surface) || surface <= 0 || !Number.isFinite(limit) || limit < 0) throw new Error('Invalid density inputs.');
  const components = Object.keys(fluidNames).filter(name => fractions[name] > 0);
  const total = Object.values(fractions).reduce((sum, value) => sum + value, 0);
  if (Object.values(fractions).some(value => !Number.isFinite(value) || value < 0 || value > 1) || Math.abs(total - 1) > 1e-9) throw new Error('Invalid gas mixture.');
  const fluids = components.map(name => fluidNames[name]).join('&');
  const composition = components.map(name => fractions[name] / total);
  const state = cp.factory('HEOS', fluids);
  try {
    if (components.length > 1) state.set_mole_fractions(composition);
    const zIndex = cp.get_parameter_index('Z');
    function properties(pressure) {
      state.update(cp.input_pairs.PT_INPUTS, pressure, temperature);
      const density = state.rhomass();
      const z = state.keyed_output(zIndex);
      if (![density, z].every(value => Number.isFinite(value) && value > 0)) throw new Error('Invalid CoolProp result.');
      return { pressure_pa: pressure, density_kg_m3: density, compressibility_factor: z };
    }
    function pressureForDensity(density) {
      state.update(cp.input_pairs.DmassT_INPUTS, density, temperature);
      const pressure = state.p();
      if (!Number.isFinite(pressure) || pressure <= 0 || Math.abs(properties(pressure).density_kg_m3 - density) > Math.max(1e-10, density * 1e-8)) throw new Error('CoolProp density and pressure calculations disagree.');
      return pressure;
    }
    const surfaceDensity = properties(surface).density_kg_m3;
    const limitPressure = limit < surfaceDensity ? null : pressureForDensity(limit);
    const chartPressure = pressureForDensity(Math.max(8, surfaceDensity * 1.25));
    const maximum = Math.max(chartPressure, limitPressure ?? surface, 3500000) * 2;
    const pressures = Array.from({ length: 201 }, (_, index) => surface + (maximum - surface) * index / 200);
    pressures.push(chartPressure, 100000);
    if (limitPressure !== null) pressures.push(limitPressure);
    const rows = [...new Set(pressures)].sort((a, b) => a - b).map(properties);
    if (rows.some((row, index) => index > 0 && rows[index - 1].density_kg_m3 >= row.density_kg_m3)) throw new Error('CoolProp density curve is not strictly increasing.');
    const commands = ['import CoolProp as CP', `state = CP.AbstractState('HEOS', '${fluids}')`];
    if (components.length > 1) commands.push(`state.set_mole_fractions(${JSON.stringify(composition)})`);
    commands.push(`state.update(CP.PT_INPUTS, ${surface}, ${temperature})`, 'surface_density = state.rhomass()');
    if (limitPressure !== null) commands.push(`state.update(CP.DmassT_INPUTS, ${limit}, ${temperature})`, 'pressure = state.p()', `state.update(CP.PT_INPUTS, pressure, ${temperature})`, 'verified_density = state.rhomass()');
    return { backend: 'HEOS', coolprop_version: cp.get_global_param_string('version'), surface_density_kg_m3: surfaceDensity, limit_pressure_pa: limitPressure, chart_pressure_pa: chartPressure, rows, calculation_commands: commands.join('\n') };
  } finally {
    state.delete();
  }
}

function initializeLibrary() {
  library ??= Module().then(cp => {
    // The first HEOS state creation initializes CoolProp's internal fluid data.
    const state = cp.factory('HEOS', 'Oxygen&Nitrogen');
    state.delete();
    return cp;
  }).catch(error => {
    library = null;
    throw error;
  });
  return library;
}

self.onmessage = async ({ data: { id, request, type } }) => {
  try {
    const cp = await initializeLibrary();
    if (type === 'preload') {
      self.postMessage({ type: 'ready' });
      return;
    }
    self.postMessage({ id, result: calculate(cp, request) });
  } catch (error) {
    if (type !== 'preload') self.postMessage({ id, error: error.message || String(error) });
  }
};
