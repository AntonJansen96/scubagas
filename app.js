const page = document.querySelector('main');
const mobileSettingsDialog = document.querySelector('#mobile-settings-dialog');
const inputs = {
  oxygen: document.querySelector('#oxygen'),
  nitrogen: document.querySelector('#nitrogen'),
  helium: document.querySelector('#helium'),
  hydrogen: document.querySelector('#hydrogen'),
};
const gasInputs = Object.values(inputs);
const message = document.querySelector('#message');
const hydrogenOxygenWarning = 'Hydrogen mode requires ≤ 4% O₂ to mitigate combustion risk!';
let hydrogenWarningTimer;
const minimum = document.querySelector('#minimum');
const maximum = document.querySelector('#maximum');
const decoMaximum = document.querySelector('#deco-maximum');
const decoDepth = document.querySelector('#deco-depth');
const tank = document.querySelector('.tank');
const tankCallouts = document.querySelector('.tank-callouts');
const altitudeInput = document.querySelector('#altitude');
const altitudeUnitOutput = document.querySelector('#altitude-unit');
const surfacePressureOutput = document.querySelector('#surface-pressure');
const endInput = document.querySelector('#max-end');
const endUnitOutput = document.querySelector('#end-unit');
const narcosisMaximum = document.querySelector('#narcosis-maximum');
const endLimitLabel = document.querySelector('#end-limit-label');
const densityLimitInput = document.querySelector('#max-gas-density');
const densityMaximum = document.querySelector('#density-maximum');
const densityLimitLabel = document.querySelector('#density-limit-label');
const safeEnvelopeOutput = document.querySelector('#safe-envelope');
const envelopeLimit = document.querySelector('#envelope-limit');
const envelopeGasCode = document.querySelector('#envelope-gas-code');
let calculationState = null;
let realGasDensityProvider = null;
const parametersDialog = document.querySelector('#parameters-dialog');
const parametersForm = document.querySelector('#parameters-form');
const parameterNumbers = Array.from(parametersForm.querySelectorAll('input[inputmode="decimal"]'));
const oxygenNarcoticInput = parametersForm.elements.oxygenNarcotic;
const hydrogenToggle = document.querySelector('#hydrogen-toggle');
const minimumPpo2Label = document.querySelector('#minimum-ppo2-label');
const maximumPpo2Label = document.querySelector('#maximum-ppo2-label');
const decoPpo2Label = document.querySelector('#deco-ppo2-label');

function parseDecimal(value) {
  const text = value.trim().replace(',', '.');
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(text) ? Number(text) : NaN;
}

function numberValue(input) {
  return parseDecimal(input.value);
}

function numberValid(input) {
  const value = numberValue(input);
  return Number.isFinite(value) && value >= Number(input.dataset.min ?? -Infinity)
    && value <= Number(input.dataset.max ?? Infinity);
}

document.querySelectorAll('input[inputmode="decimal"]').forEach((input) => {
  input.addEventListener('input', () => {
    if (!input.value.includes(',')) return;
    const position = input.selectionStart;
    input.value = input.value.replaceAll(',', '.');
    input.setSelectionRange(position, position);
  });
});

function readParameters() {
  return {
    ...Object.fromEntries(parameterNumbers.map((input) => [input.name, numberValue(input)])),
    gasModel: parametersForm.elements.gasModel.value,
    oxygenNarcotic: oxygenNarcoticInput.checked,
    includeHydrogen: hydrogenToggle.checked,
  };
}

// Calculator preferences and canonical depths in meters.
let scale = 100;
let imperial = false;
let altitudeMeters = numberValue(altitudeInput);
let endMeters = numberValue(endInput);
let endUsesDefault = true;
const metersPerFoot = 0.3048;
let waterType = document.querySelector('input[name="water"]:checked').value;
let technical = false;
const presets = document.querySelectorAll('.preset');
const homeLink = document.querySelector('h1 a');
const defaultParameters = readParameters();
let technicalParameters = { ...defaultParameters };

function clearParameterErrors() {
  parameterNumbers.forEach((input) => input.setCustomValidity(''));
}

document.querySelector('#open-parameters').addEventListener('click', () => {
  parametersForm.elements.water.value = waterType;
  parameterNumbers.forEach((input) => {
    const value = technicalParameters[input.name];
    input.value = value === defaultParameters[input.name] ? input.defaultValue : value;
  });
  parametersForm.elements.gasModel.value = technicalParameters.gasModel;
  oxygenNarcoticInput.checked = technicalParameters.oxygenNarcotic;
  clearParameterErrors();
  parametersDialog.showModal();
});
parametersForm.addEventListener('input', clearParameterErrors);
parametersForm.addEventListener('reset', clearParameterErrors);
parametersForm.addEventListener('submit', (event) => {
  event.preventDefault();
  parameterNumbers.forEach((input) => {
    input.setCustomValidity(numberValid(input) ? '' : 'Enter a number within the allowed range.');
  });
  if (!parametersForm.reportValidity()) return;
  const next = readParameters();
  if (next.minPpo2 > next.maxPpo2) {
    parametersForm.elements.minPpo2.setCustomValidity('Minimum ppO₂ must not exceed working ppO₂.');
  }
  if (next.maxPpo2 > next.decoPpo2) {
    parametersForm.elements.decoPpo2.setCustomValidity('Deco ppO₂ must be at least working ppO₂.');
  }
  if (!parametersForm.reportValidity()) return;
  const enableHydrogen = technical && next.includeHydrogen && !hydrogenEnabled();
  if (technical) technicalParameters = next;
  waterType = parametersForm.elements.water.value;
  parametersDialog.close();
  if (mobileSettingsDialog.open) mobileSettingsDialog.close();
  applyHydrogenChange(enableHydrogen);
});

homeLink.addEventListener('click', (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.replaceState(null, '', homeLink.href);
  location.reload();
});

const format = (value) => Math.abs(value) < 1e-8 ? String(value) : Number(value.toFixed(8)).toString();

// Shift the decimal point without rounding a small fraction to eight places.
function convertGas(value, from, to) {
  if (from === to || !Number.isFinite(value)) return value;
  const [digits, exponent = 0] = String(value).split('e');
  return Number(digits + 'e' + (Number(exponent) + (to === 100 ? 2 : -2)));
}

// Gas percentages use tenths, equivalent to thousandths in fraction mode.
function roundGas(value, units = scale) {
  return Number.isFinite(value) ? Number(value.toFixed(units === 100 ? 1 : 3)) : value;
}

// Shared URL state
const shareNumber = (value) => Number(value.toPrecision(15));
const shareDefaults = {
  mode: 'recreational', units: 'metric', input: 'percent',
  oxygen: 21, helium: 0, hydrogen: 0, altitude: 0, end: 30, density: 5.2,
  water: 'en13319', ...defaultParameters,
};
let restoringState = false;

function saveSharedState({ valid, values, endValid, densityLimit }) {
  if (restoringState || !valid || !numberValid(altitudeInput)) return;
  if (technical && (!endValid || !Number.isFinite(densityLimit))) return;
  const state = {
    mode: technical ? 'technical' : 'recreational',
    units: imperial ? 'imperial' : 'metric',
    input: scale === 100 ? 'percent' : 'fraction',
    oxygen: convertGas(values[0], scale, 100),
    helium: convertGas(values[2], scale, 100),
    hydrogen: convertGas(values[3], scale, 100),
    altitude: shareNumber(Math.max(0, Math.min(11000, altitudeMeters))),
    end: endValid ? shareNumber(endMeters) : shareDefaults.end,
    density: Number.isFinite(densityLimit) ? densityLimit : shareDefaults.density,
    water: waterType,
    ...technicalParameters,
  };
  const hash = new URLSearchParams(Object.entries(state)
    .filter(([name, value]) => name === 'end' ? !endUsesDefault && endValid : value !== shareDefaults[name])).toString();
  const target = location.pathname + location.search + (hash ? '#' + hash : '');
  if (target !== location.pathname + location.search + location.hash) {
    history.replaceState(null, '', target);
  }
}

function restoreSharedState() {
  const params = new URLSearchParams(location.hash.slice(1));
  const choice = (name, allowed) => allowed.includes(params.get(name)) ? params.get(name) : shareDefaults[name];
  const number = (name, min, max = Infinity) => {
    const value = parseDecimal(params.get(name) ?? '');
    return Number.isFinite(value) && value >= min && value <= max ? value : shareDefaults[name];
  };
  const mode = choice('mode', ['recreational', 'technical']);
  const units = choice('units', ['metric', 'imperial']);
  const inputUnits = choice('input', ['percent', 'fraction']);
  const isTechnical = mode === 'technical';
  restoringState = true;
  const select = (name, value) => {
    const radio = document.querySelector('input[name="' + name + '"][value="' + value + '"]');
    radio.checked = true;
    radio.dispatchEvent(new Event('change'));
  };
  select('dive-mode', mode);
  select('depth-units', units);
  select('input-units', inputUnits);
  const includeHydrogen = isTechnical && params.get('includeHydrogen') === 'true';
  // Check the combined mixture in update(), including its floating-point tolerance.
  // Never substitute a different gas when a shared amount exceeds the remainder.
  for (const gas of ['oxygen', 'helium', 'hydrogen']) {
    const enabled = gas === 'oxygen' || (gas === 'helium' ? isTechnical : includeHydrogen);
    const value = enabled && params.has(gas) ? parseDecimal(params.get(gas)) : shareDefaults[gas];
    const maximum = gas === 'oxygen' && includeHydrogen ? 4 : gas === 'oxygen' && !isTechnical ? 40 : 100;
    const minimum = gas === 'oxygen' && !isTechnical ? 18 : 0;
    inputs[gas].value = Number.isFinite(value) && value >= minimum && value <= maximum
      ? String(convertGas(roundGas(value, 100), 100, scale)) : '';
  }
  altitudeMeters = number('altitude', 0, 11000);
  const sharedEnd = parseDecimal(params.get('end') ?? '');
  endUsesDefault = !Number.isFinite(sharedEnd) || sharedEnd < 0
    || sharedEnd === (imperial ? 100 * metersPerFoot : shareDefaults.end);
  endMeters = endUsesDefault ? (imperial ? 100 * metersPerFoot : 30) : sharedEnd;
  displayDepthSettings();
  densityLimitInput.value = String(number('density', 0));
  waterType = choice('water', ['en13319', 'salt', 'fresh']);
  technicalParameters = Object.fromEntries(parameterNumbers.map((input) => [
    input.name, number(input.name, Number(input.dataset.min ?? -Infinity), Number(input.dataset.max ?? Infinity)),
  ]));
  technicalParameters.gasModel = choice('gasModel', ['ideal', 'coolprop']);
  technicalParameters.oxygenNarcotic = params.get('oxygenNarcotic') === 'true';
  technicalParameters.includeHydrogen = includeHydrogen;
  if (technicalParameters.minPpo2 > technicalParameters.maxPpo2 || technicalParameters.maxPpo2 > technicalParameters.decoPpo2) {
    technicalParameters.minPpo2 = defaultParameters.minPpo2;
    technicalParameters.maxPpo2 = defaultParameters.maxPpo2;
    technicalParameters.decoPpo2 = defaultParameters.decoPpo2;
  }
  updateHydrogenControls();
  restoringState = false;
  update(inputs.oxygen);
}

// Mode-dependent controls
function setGasEnabled(input, enabled) {
  input.disabled = !enabled;
  input.closest('.number-field').querySelectorAll('button').forEach(button => {
    button.disabled = !enabled;
  });
}

function updateGasBounds() {
  inputs.oxygen.dataset.min = technical ? 0 : format(scale * 0.18);
  inputs.oxygen.dataset.max = hydrogenEnabled() ? format(scale * 0.04) : technical ? scale : format(scale * 0.4);
  inputs.nitrogen.dataset.min = technical ? 0 : format(scale * 0.6);
  inputs.nitrogen.dataset.max = technical ? scale : format(scale * 0.82);
}

function hydrogenEnabled() {
  return technical && technicalParameters.includeHydrogen;
}

function updateHydrogenControls() {
  const enabled = hydrogenEnabled();
  hydrogenToggle.checked = enabled;
  updateGasBounds();
  document.querySelectorAll('[data-hydrogen]').forEach((element) => { element.hidden = !enabled; });
  setGasEnabled(inputs.hydrogen, enabled);
  presets.forEach((preset) => { preset.disabled = enabled; });
  page.classList.toggle('hydrogen-mode', enabled);
  if (!enabled) inputs.hydrogen.value = '0';
  if (!restoringState && enabled && numberValue(inputs.oxygen) > Number(inputs.oxygen.dataset.max)) {
    inputs.oxygen.value = inputs.oxygen.dataset.max;
  }
}

function applyHydrogenChange(enableHydrogen) {
  updateHydrogenControls();
  if (enableHydrogen) {
    inputs.oxygen.value = format(0.03 * scale);
    inputs.helium.value = format(0.59 * scale);
    inputs.hydrogen.value = format(0.38 * scale);
  }
  update(inputs.oxygen);
}

hydrogenToggle.addEventListener('change', () => {
  if (!technical) return;
  const enableHydrogen = hydrogenToggle.checked && !hydrogenEnabled();
  technicalParameters.includeHydrogen = hydrogenToggle.checked;
  applyHydrogenChange(enableHydrogen);
});

endInput.addEventListener('input', () => {
  const value = numberValue(endInput);
  endUsesDefault = value === (imperial ? 100 : shareDefaults.end);
  endMeters = value * (imperial ? metersPerFoot : 1);
  render();
});

// Pressure, operating depths and gas properties
function depthPerBar() {
  const meters = {
    en13319: 10,
    salt: 33 * metersPerFoot / 1.01325,
    fresh: 34 * metersPerFoot / 1.01325,
  }[waterType];
  return imperial ? meters / metersPerFoot : meters;
}

function surfacePressure() {
  if (!Number.isFinite(altitudeMeters) || !numberValid(altitudeInput)) return null;
  if (altitudeMeters === 0) return 1;
  return Math.min(1, 1.01325 * Math.pow(1 - 0.0065 * altitudeMeters / 288.15, 5.25588));
}

// Correct floating-point noise around exact tenths before directional rounding.
function roundDepth(depth, up = false) {
  const tenths = depth * 10;
  const tolerance = Math.min(0.25, 4 * Number.EPSILON * Math.max(1, Math.abs(tenths)));
  // NaN signals a calculation outside the supported range. Null means no feasible depth.
  if (!Number.isFinite(tenths) || Math.abs(tenths) > Number.MAX_SAFE_INTEGER) return NaN;
  if (tenths < -tolerance) return null;
  return Math.max(0, up ? Math.ceil(tenths - tolerance) : Math.floor(tenths + tolerance)) / 10;
}

function operatingDepths(fraction, { pressure, parameters, depthIncrement }) {
  if (fraction <= 0 || pressure === null) return null;
  const percent = fraction * 100;
  const depthFactor = depthIncrement / percent;
  const surfaceOxygen = pressure * percent;
  const minimumDepth = (parameters.minPpo2 * 100 - surfaceOxygen) * depthFactor;
  const maximumDepth = (parameters.maxPpo2 * 100 - surfaceOxygen) * depthFactor;
  const decoLimit = (parameters.decoPpo2 * 100 - surfaceOxygen) * depthFactor;
  return {
    minimum: roundDepth(Math.max(0, minimumDepth), true),
    maximum: roundDepth(maximumDepth),
    decoMaximum: roundDepth(decoLimit),
  };
}

function gasTemperatureFactor(parameters) {
  return 273.15 / (273.15 + parameters.gasTemperature);
}

function gasDensityPerBar(oxygen, nitrogen, helium, hydrogen, parameters) {
  // BS 8547 reference densities at 0°C and 1 bar, in g/L.
  // Hydrogen uses an ideal-gas reference density at the same conditions.
  const referenceDensity = oxygen * parameters.oxygenDensity + nitrogen * parameters.nitrogenDensity + helium * parameters.heliumDensity + hydrogen * parameters.hydrogenDensity;
  return referenceDensity * gasTemperatureFactor(parameters);
}

function densityOperatingDepth(densityPerBar, { densityLimit: limit, pressure: surface, depthIncrement }) {
  if (surface === null || !Number.isFinite(limit) || limit < densityPerBar * surface) return null;
  if (!Number.isFinite(densityPerBar) || densityPerBar <= 0) return NaN;
  const depth = depthIncrement * (limit / densityPerBar - surface);
  return roundDepth(depth);
}

function narcosisOperatingDepth(narcoticFraction, settings) {
  const { airNarcoticFraction, endMeters: end, pressure: surface, depthIncrement, imperial } = settings;
  if (surface === null || Number.isNaN(end) || end < 0) return null;
  if (!Number.isFinite(end / (imperial ? metersPerFoot : 1))) return NaN;
  // Reference END to air at sea level using EN13319.
  const narcoticLimit = airNarcoticFraction * (1 + end / 10);
  if (narcoticFraction === 0) return Infinity;
  const depth = depthIncrement * (narcoticLimit / narcoticFraction - surface);
  return roundDepth(depth);
}

function equivalentNarcoticDepth(pressure, narcoticFraction, airNarcoticFraction) {
  return Math.max(0, 10 * (narcoticFraction * pressure / airNarcoticFraction - 1));
}

// Read controls once so the cards, optimizer, charts and explanations use the same settings.
function currentSettings() {
  const parameters = technical ? technicalParameters : defaultParameters;
  const densityLimit = numberValid(densityLimitInput) ? numberValue(densityLimitInput) : NaN;
  const endValid = numberValid(endInput);
  return {
    parameters, technical, imperial, densityLimit, endMeters, endValid,
    pressure: surfacePressure(),
    depthIncrement: depthPerBar(),
    hydrogenMode: hydrogenEnabled(),
    airNarcoticFraction: parameters.oxygenNarcotic ? 1 : 0.79,
    envelopeLimitsValid: Number.isFinite(densityLimit) && endValid && Number.isFinite(endMeters),
  };
}

// Search whole-percent mixtures with an oxygen MOD reserve and the selected END/density limits.
function optimizeMix(depth, capOxygen) {
  const settings = currentSettings();
  const { pressure: surface, parameters, depthIncrement } = settings;
  if (!settings.technical || surface === null || !settings.envelopeLimitsValid) return null;
  const margin = settings.imperial ? 10 : 3;
  const pressure = surface + depth / depthIncrement;
  const reservePressure = surface + (depth + margin) / depthIncrement;
  const maximumOxygen = Math.min(capOxygen ? 21 : 100, Math.floor(100 * parameters.maxPpo2 / reservePressure));
  const minimumOxygen = Math.max(3, Math.ceil(100 * parameters.minPpo2 / pressure));

  let oxygenFeasible = false;

  function candidate(oxygen, helium, hydrogen) {
    const nitrogen = 100 - oxygen - hydrogen - helium;
    const fractions = [oxygen, nitrogen, helium, hydrogen].map(value => value / 100);
    const density = gasDensityPerBar(...fractions, parameters);
    const narcotic = (nitrogen + (parameters.oxygenNarcotic ? oxygen : 0) + hydrogen * parameters.hydrogenPotency) / 100;
    const densityDepth = densityOperatingDepth(density, settings);
    const narcosisDepth = narcosisOperatingDepth(narcotic, settings);
    if (densityDepth === null || narcosisDepth === null) return null;
    return densityDepth >= depth && narcosisDepth >= depth ? fractions : null;
  }

  // Loop order sets priority: highest oxygen, then least hydrogen, then least helium.
  function search(withHydrogen) {
    for (let oxygen = Math.min(maximumOxygen, withHydrogen ? 4 : 100); oxygen >= minimumOxygen; oxygen--) {
      const depths = operatingDepths(oxygen / 100, settings);
      if (depths.minimum > depth || !Number.isFinite(depths.maximum) || depths.maximum < depth + margin) continue;
      oxygenFeasible = true;
      const maxHydrogen = withHydrogen ? 100 - oxygen : 0;
      for (let hydrogen = withHydrogen ? 1 : 0; hydrogen <= maxHydrogen; hydrogen++) {
        for (let helium = 0; helium <= 100 - oxygen - hydrogen; helium++) {
          const mix = candidate(oxygen, helium, hydrogen);
          if (mix) return mix;
        }
      }
    }
    return null;
  }
  const fractions = search(false) ?? search(true);
  return { fractions, oxygenFeasible };
}

function depthText(depth) {
  return depth >= 10000 ? '≈' + depth.toExponential(2).replace('e+', 'e') : depth.toFixed(1);
}

function safeEnvelope(depths, limits, imperial) {
  if (depths === null) return { text: '—', factor: '', factors: [] };
  const depthsByFactor = { 'O₂ MOD': depths.maximum, ...limits };
  const depthLimits = Object.values(depthsByFactor);
  const maximum = Math.min(...depthLimits);
  if (depths.minimum === null || depthLimits.includes(null) || maximum < depths.minimum) {
    return { text: 'No depth range', factor: '', factors: [] };
  }
  const factors = Object.keys(depthsByFactor).filter((name) => depthsByFactor[name] === maximum);
  const factor = factors.join(' + ');
  return {
    text: depthText(depths.minimum) + ' – ' + depthText(maximum) + (imperial ? ' ft' : ' m'),
    maximum,
    factor: (depths.minimum > 0 ? 'min ppO₂ and ' : '') + factor,
    factors: depths.minimum > 0 ? ['min ppO₂', ...factors] : factors,
  };
}

function describeMixture([oxygen, nitrogen, helium, hydrogen], units, hydrogenMode) {
  if (hydrogenMode && hydrogen > 0) {
    return { gasCode: nitrogen === 0 && helium > 0 ? 'Hydreliox' : 'Hydrogen mix', gasGroup: 'hydrogen-group' };
  }
  const oxygenPercent = format(convertGas(oxygen, units, 100));
  if (helium === 0) {
    if (Number(oxygenPercent) >= 20 && Number(oxygenPercent) <= 21) {
      return { gasCode: 'Air', gasGroup: 'air-group' };
    }
    return { gasCode: 'EAN' + oxygenPercent, gasGroup: 'nitrox-group' };
  }
  const mix = oxygenPercent + '/' + format(convertGas(helium, units, 100));
  return nitrogen === 0
    ? { gasCode: 'Heliox ' + mix, gasGroup: 'heliox-group' }
    : { gasCode: 'Trimix ' + mix, gasGroup: 'trimix-group' };
}

function calculateEnvelopes(state) {
  const { depths, narcosisDepth, densityDepth, technical, imperial, envelopeLimitsValid, showDeco } = state;
  const outOfRange = Number.isNaN(depths?.minimum) || Number.isNaN(depths?.maximum)
    || (showDeco && Number.isNaN(depths?.decoMaximum))
    || (technical && (Number.isNaN(narcosisDepth) || Number.isNaN(densityDepth)));
  if (outOfRange || (technical && !envelopeLimitsValid)) {
    return { outOfRange, envelope: { text: outOfRange ? 'Out of range' : '—', factor: '', factors: [] } };
  }

  const recreationalLimit = imperial ? 130 : 40;
  const limits = technical
    ? { 'max END': narcosisDepth, 'gas density': densityDepth }
    : depths?.maximum === recreationalLimit ? {} : { 'recreational depth limit': recreationalLimit };
  const envelope = safeEnvelope(depths, limits, imperial);
  if (!showDeco || depths?.decoMaximum == null) return { envelope };
  const decoEnvelope = safeEnvelope({ minimum: depths.minimum, maximum: depths.decoMaximum }, limits, imperial);
  return decoEnvelope.factor ? { envelope, decoEnvelope } : { envelope };
}

// Keep the original operation order at rounding boundaries, including decimal gas conversion.
function calculateMixture(values, units, valid, settings) {
  const { parameters, technical, hydrogenMode, pressure } = settings;
  const [oxygen, nitrogen, , hydrogen] = values;
  const fractions = values.map(value => value / units);
  const oxygenFraction = convertGas(oxygen, units, 1);
  const narcoticFraction = (nitrogen + (parameters.oxygenNarcotic ? oxygen : 0)) / units
    + hydrogen / units * parameters.hydrogenPotency;
  const mixtureDensity = valid ? gasDensityPerBar(...fractions, parameters) : null;
  const state = {
    ...settings, ...describeMixture(values, units, hydrogenMode),
    endMeters: settings.endValid ? settings.endMeters : NaN,
    valid, values, fractions, oxygenFraction, narcoticFraction, mixtureDensity,
    hasHydrogen: hydrogenMode && hydrogen > 0,
    showDeco: technical && valid && oxygen / units * 100 > parameters.decoThreshold,
    depths: valid ? operatingDepths(oxygenFraction, settings) : null,
    narcosisDepth: valid && pressure !== null ? narcosisOperatingDepth(narcoticFraction, settings) : null,
    densityDepth: valid ? densityOperatingDepth(mixtureDensity, settings) : null,
  };
  if (technical && parameters.gasModel === 'coolprop') {
    state.realGas = true;
    state.realGasResult = valid && pressure !== null && Number.isFinite(settings.densityLimit)
      ? realGasDensityProvider?.(state) ?? null : null;
    const result = state.realGasResult;
    state.densityDepth = result
      ? result.limit_pressure_pa === null ? null : roundDepth(Math.max(0, state.depthIncrement * (result.limit_pressure_pa / 100000 - pressure)))
      : valid && pressure !== null && Number.isFinite(settings.densityLimit) ? NaN : null;
    state.envelopeLimitsValid &&= Boolean(result);
  }
  return { ...state, ...calculateEnvelopes(state) };
}

// Dashboard rendering
function showDepth(output, depth, deco = false) {
  const button = output.closest('.result').querySelector('.result-chart-button');
  const fullDepth = Number.isFinite(depth) && depth >= 10000 ? depth.toFixed(1) + (imperial ? ' ft' : ' m') : '';
  if (!deco) button.removeAttribute('title');
  if (fullDepth && (!deco || !decoDepth.hidden)) {
    button.title = deco ? [button.title, fullDepth + ' deco'].filter(Boolean).join(' / ') : fullDepth;
  }
  output.textContent = Number.isNaN(depth) ? 'Out of range'
    : depth === Infinity ? 'No limit' : depth === null ? '—' : depthText(depth);
  output.classList.toggle('compact-depth', Boolean(fullDepth) || Number.isNaN(depth));
  if (Number.isFinite(depth)) {
    const unit = document.createElement('span');
    unit.textContent = imperial ? ' ft' : ' m';
    output.append(unit);
    if (deco) {
      const label = document.createElement('span');
      label.className = 'deco-label';
      label.textContent = 'deco';
      output.append(label);
    }
  }
}

function updateSettingsSummary() {
  const summary = document.querySelector('.mobile-settings-summary');
  const altitude = numberValid(altitudeInput) ? compactSetting(altitudeInput) + (imperial ? ' ft' : ' m') : '—';
  summary.textContent = '(altitude ' + altitude + ')';
  summary.hidden = false;
}

function compactSetting(input) {
  const value = numberValue(input);
  if (input.value.length <= 7) return input.value;
  const label = chartNumber(value, value >= 1000 ? 1 : 3);
  return Number(label) === value ? label : '≈' + label;
}

function renderSettings() {
  const homeSettings = new URLSearchParams();
  if (technical) homeSettings.set('mode', 'technical');
  if (imperial) homeSettings.set('units', 'imperial');
  homeLink.href = '/' + (homeSettings.size ? '#' + homeSettings : '');
  const recreationalWater = document.querySelector('.recreational-water');
  recreationalWater.hidden = technical;
  recreationalWater.querySelectorAll('input').forEach((input) => {
    input.checked = input.value === waterType;
  });
  updateSettingsSummary();
  clearTimeout(hydrogenWarningTimer);
  gasInputs.forEach((input) => {
    input.classList.toggle('long-gas-value', input.value.length > 4 || input.value.includes('e'));
    input.classList.toggle('extra-long-gas-value', input.value.length > 8);
    input.style.setProperty('--gas-value-length', Math.max(1, input.value.length));
  });
}

function renderMixtureLabel({ values, valid, gasCode, gasGroup }) {
  envelopeGasCode.textContent = valid ? gasCode : '';
  envelopeGasCode.className = 'gas-code ' + gasGroup;
  envelopeGasCode.classList.toggle('long-gas-value', gasCode.length > 14 || gasCode.includes('e-'));
  envelopeGasCode.hidden = !valid;
  tank.style.visibility = valid ? '' : 'hidden';

  presets.forEach((preset) => {
    const matches = valid && !hydrogenEnabled()
      && Math.abs(values[0] / scale * 100 - Number(preset.dataset.oxygen)) < 1e-7
      && Math.abs(values[2] / scale * 100 - Number(preset.dataset.helium)) < 1e-7;
    preset.setAttribute('aria-pressed', String(matches));
  });
}

function renderLimits(state) {
  const { pressure, parameters, depths, showDeco, narcosisDepth, densityDepth, densityLimit, endValid } = state;
  surfacePressureOutput.classList.toggle('error', pressure === null);
  const altitudeUnit = imperial ? 'ft' : 'm';
  const displayLimit = (value) => Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 });
  surfacePressureOutput.textContent = pressure === null
    ? 'Enter an altitude from ' + displayLimit(altitudeInput.dataset.min) + ' to ' + displayLimit(altitudeInput.dataset.max) + ' ' + altitudeUnit + '.'
    : 'Surface: ' + pressure.toFixed(2) + ' bar';
  minimumPpo2Label.textContent = 'ppO₂ ≥ ' + format(parameters.minPpo2) + ' bar';
  maximumPpo2Label.querySelector('.ppo2-limit').textContent = '≤ ' + format(parameters.maxPpo2) + ' bar';
  decoPpo2Label.querySelector('.ppo2-limit').textContent = '≤ ' + format(parameters.decoPpo2) + ' bar';
  decoDepth.hidden = !showDeco;
  minimum.closest('.result').hidden = !state.technical && !(depths?.minimum > 0);
  showDepth(minimum, depths?.minimum ?? null);
  showDepth(maximum, depths?.maximum ?? null);
  showDepth(decoMaximum, depths?.decoMaximum ?? null, true);
  showDepth(narcosisMaximum, narcosisDepth);
  endLimitLabel.textContent = 'END ≤ ' + (endValid ? compactSetting(endInput) + (imperial ? ' ft' : ' m') : '—');
  showDepth(densityMaximum, densityDepth);
  densityLimitLabel.textContent = Number.isNaN(densityDepth) ? compactSetting(densityLimitInput) + ' g/L'
    : 'Density ≤ ' + (Number.isFinite(densityLimit) ? compactSetting(densityLimitInput) + ' g/L' : '—');
}

function renderEnvelope({ envelope, decoEnvelope }) {
  safeEnvelopeOutput.textContent = envelope.text;
  const limitingFactors = new Set(envelope.factors);
  let limitingText = envelope.factor ? 'Limited by: ' + envelope.factor : '';
  if (decoEnvelope) {
    decoEnvelope.factors.forEach(factor => limitingFactors.add(factor));
    if (decoEnvelope.factor !== envelope.factor) {
      limitingText += (limitingText ? ' · ' : '') + 'Deco limited by: ' + decoEnvelope.factor;
    }
    const label = document.createElement('span');
    label.className = 'deco-depth';
    label.textContent = ' (' + depthText(decoEnvelope.maximum) + (imperial ? ' ft' : ' m') + ')';
    safeEnvelopeOutput.append(label);
  }
  const factorOutputs = { 'min ppO₂': minimum, 'O₂ MOD': maximum, 'max END': narcosisMaximum, 'gas density': densityMaximum };
  Object.entries(factorOutputs).forEach(([factor, output]) => {
    output.closest('.result').classList.toggle('limiting-result', technical && limitingFactors.has(factor));
  });
  envelopeLimit.hidden = !limitingText;
  envelopeLimit.textContent = limitingText;
}

function mixtureError([oxygen, nitrogen]) {
  const suffix = scale === 100 ? '% oxygen.' : ' oxygen fraction.';
  const { min, max } = inputs.oxygen.dataset;
  if (hydrogenEnabled()) {
    if (oxygen > Number(max)) return hydrogenOxygenWarning;
    if (!numberValid(inputs.oxygen)) return 'Hydrogen mode requires 0–' + max + suffix;
  }
  if (!technical && (oxygen < Number(min) || oxygen > Number(max)
    || nitrogen < Number(inputs.nitrogen.dataset.min) || nitrogen > Number(inputs.nitrogen.dataset.max))) {
    return 'Recreational mode requires ' + min + '–' + max + suffix;
  }
  return 'Gas amounts must be between 0 and ' + scale + ' and total ' + scale + '.';
}

function renderTank() {
  const labels = [];
  const callouts = [];
  let layerStart = 0;
  ['nitrogen', 'helium', 'hydrogen', 'oxygen'].forEach((gas) => {
    const percent = convertGas(numberValue(inputs[gas]), scale, 100);
    const label = document.querySelector('#tank-' + gas);
    document.querySelector('.gas.' + gas).style.flexBasis = percent + '%';
    label.textContent = format(percent) + '%';
    label.classList.toggle('long-gas-value', label.textContent.length > 10);
    const useCallout = percent > 0 && (gas === 'oxygen' ? percent <= 11 : percent < 9);
    label.hidden = percent === 0 || useCallout;
    if (useCallout) {
      callouts.push({ gas, percent, position: Math.max(4, Math.min(94, layerStart + percent / 2)) });
    }
    layerStart += percent;
    if (gas !== 'hydrogen' || hydrogenEnabled()) labels.push(label.textContent + ' ' + gas);
  });
  // Space adjacent small-gas labels so their badges never overlap.
  for (let index = 1; index < callouts.length; index++) {
    const gap = callouts[index].gas === 'oxygen' ? 9.6 : 8;
    callouts[index].position = Math.max(callouts[index].position, callouts[index - 1].position + gap);
  }
  const shift = Math.max(0, (callouts.at(-1)?.position ?? 0) - 94);
  tankCallouts.replaceChildren();
  callouts.forEach(({ gas, percent, position }) => {
    const badge = document.createElement('span');
    badge.className = 'tank-callout ' + gas;
    badge.textContent = percent < 0.01 ? '<0.01%' : Number(percent.toFixed(2)) + '%';
    badge.title = format(percent) + '% ' + gas;
    badge.style.top = (position - shift) + '%';
    tankCallouts.append(badge);
  });
  tank.setAttribute('aria-label', 'Tank containing ' + labels.join(', '));
}

function render() {
  const values = gasInputs.map(numberValue);
  const valid = gasInputs.every(numberValid)
    && Math.abs(values.reduce((sum, value) => sum + value, 0) - scale) < 1e-7;
  const state = calculateMixture(values, scale, valid, currentSettings());
  calculationState = valid && state.pressure !== null ? state : null;

  renderSettings();
  renderMixtureLabel(state);
  renderLimits(state);
  renderEnvelope(state);
  if (valid) renderTank();
  saveSharedState(state);
  message.classList.toggle('error', !valid || values[0] === 0);
  message.textContent = !valid ? mixtureError(values)
    : values[0] > 0 ? '' : 'No breathing depth exists without oxygen.';
  document.dispatchEvent(new CustomEvent('scubagas:calculated', { detail: calculationState }));
}

// Gas balancing and input handling
function update(input) {
  if (input.disabled) return;
  const value = numberValue(input);
  const remaining = 100 - convertGas(numberValue(inputs.oxygen), scale, 100)
    - convertGas(numberValue(inputs.helium), scale, 100) - convertGas(numberValue(inputs.hydrogen), scale, 100);
  inputs.nitrogen.value = Number.isFinite(remaining) && remaining >= -1e-10
    && value >= Number(input.dataset.min) && value <= Number(input.dataset.max)
    ? String(convertGas(roundGas(Math.max(0, remaining), 100), 100, scale))
    : '';
  render();
}

function flashHydrogenOxygenWarning() {
  clearTimeout(hydrogenWarningTimer);
  message.textContent = hydrogenOxygenWarning;
  message.classList.add('error');
  hydrogenWarningTimer = setTimeout(render, 2500);
}

function availableGas(input) {
  if (input === inputs.oxygen) return scale - numberValue(hydrogenEnabled() ? inputs.hydrogen : inputs.helium);
  if (input === inputs.helium) return scale - numberValue(inputs.oxygen);
  return scale - numberValue(inputs.oxygen) - numberValue(inputs.nitrogen);
}

function updateHydrogenMixture(event) {
  const input = event.target;
  if (!hydrogenEnabled() || input.disabled) {
    const value = numberValue(input);
    if (Number.isFinite(value) && value !== roundGas(value)) input.value = String(roundGas(value));
    update(input);
    return;
  }

  const requested = numberValue(input);
  if (!Number.isFinite(requested)) {
    const otherTotal = gasInputs
      .filter((gas) => gas !== input)
      .reduce((sum, gas) => sum + numberValue(gas), 0);
    input.value = format(Math.max(0, scale - otherTotal));
    input.select();
    update(input);
    return;
  }

  const exceedsOxygenLimit = input === inputs.oxygen && requested > Number(input.dataset.max);
  const remaining = availableGas(input);
  const maximum = input === inputs.oxygen ? Math.min(Number(input.dataset.max), remaining) : remaining;
  const balance = input === inputs.helium ? inputs.hydrogen : inputs.helium;
  const value = roundGas(Math.max(0, Math.min(maximum, requested)));
  if (value !== requested) input.value = format(value);
  const available = roundGas(Math.max(0, remaining - value));
  // Oxygen and helium consume nitrogen first. Hydrogen exchanges directly with helium.
  balance.value = input === inputs.hydrogen
    ? format(available)
    : format(roundGas(Math.min(numberValue(balance), available)));
  update(input);
  if (exceedsOxygenLimit) flashHydrogenOxygenWarning();
}

[inputs.oxygen, inputs.helium, inputs.hydrogen].forEach((input) => input.addEventListener('input', updateHydrogenMixture));
inputs.oxygen.addEventListener('change', () => {
  const input = inputs.oxygen;
  if ((technical && !hydrogenEnabled()) || !Number.isFinite(numberValue(input))) return;
  const value = Math.max(Number(input.dataset.min), Math.min(Number(input.dataset.max), numberValue(input)));
  if (value !== numberValue(input)) {
    input.value = String(value);
    update(input);
  }
});
densityLimitInput.addEventListener('input', render);

function controlIncrement(input) {
  return gasInputs.includes(input) ? scale / 100 : Number(input.dataset.increment);
}

function stepNumber(input, direction) {
  if (input.disabled) return;
  const value = numberValue(input);
  const next = (Number.isFinite(value) ? value : 0) + direction * controlIncrement(input);
  const min = Number(input.dataset.min ?? -Infinity);
  const max = Number(input.dataset.max ?? Infinity);
  input.value = format(Math.max(min, Math.min(max, next)));
  input.dispatchEvent(new Event('input'));
  if (input === inputs.oxygen && hydrogenEnabled() && direction > 0 && Number(format(next)) > max) {
    flashHydrogenOxygenWarning();
  }
}

// Mobile number and mixture sliders
const mobileLayout = matchMedia('(max-width: 1050px)');
const sliderDialog = document.querySelector('#number-slider-dialog');
const sliderForm = document.querySelector('#number-slider-form');
const slider = document.querySelector('#number-slider');
const sliderValue = document.querySelector('#number-slider-value');
const sliderUnit = document.querySelector('#number-slider-unit');
let sliderTarget;
let sliderUpperLimit;

function sliderMaximum(input) {
  const maximum = Number(input.dataset.max ?? Infinity);
  if (!gasInputs.includes(input)) return maximum;
  const available = roundGas(availableGas(input));
  return Number.isFinite(available) ? Math.min(maximum, Math.max(Number(input.dataset.min), available)) : maximum;
}

const mixtureSliderDialog = document.querySelector('#mixture-slider-dialog');
const mixtureSliderRows = Array.from(mixtureSliderDialog.querySelectorAll('[data-mixture-gas]'));
let mixtureSnapshot;

function refreshMixtureSliders() {
  mixtureSliderRows.forEach((row) => {
    const gas = row.dataset.mixtureGas;
    const input = inputs[gas];
    const value = numberValue(input);
    const range = row.querySelector('input[type="range"]');
    const percent = Number.isFinite(value) ? Math.max(0, value / scale * 100) : 0;
    row.querySelector('output').textContent = Number.isFinite(value) ? format(value) + (scale === 100 ? '%' : '') : '—';
    const segment = mixtureSliderDialog.querySelector('[data-mixture-preview="' + gas + '"]');
    segment.style.flexBasis = format(percent) + '%';
    segment.textContent = percent >= 12 ? format(percent) + '%' : '';
    if (range) {
      range.min = input.dataset.min;
      range.max = format(sliderMaximum(input));
      range.step = controlIncrement(input);
      range.value = Number.isFinite(value) ? format(value) : range.min;
      range.disabled = input.disabled;
    }
  });
}

document.querySelector('.mixture-bar-button').addEventListener('click', () => {
  if (!mobileLayout.matches || mixtureSliderDialog.open) return;
  mixtureSnapshot = Object.fromEntries(Object.entries(inputs).map(([gas, input]) => [gas, input.value]));
  mixtureSliderDialog.returnValue = '';
  refreshMixtureSliders();
  mixtureSliderDialog.showModal();
});
mixtureSliderRows.forEach((row) => {
  const range = row.querySelector('input[type="range"]');
  if (!range) return;
  range.addEventListener('input', () => {
    const input = inputs[row.dataset.mixtureGas];
    if (input.disabled) return;
    input.value = range.value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    refreshMixtureSliders();
  });
});
mixtureSliderDialog.addEventListener('close', () => {
  if (mixtureSliderDialog.returnValue !== 'apply' && mixtureSnapshot) {
    Object.entries(mixtureSnapshot).forEach(([gas, value]) => { inputs[gas].value = value; });
    render();
  }
  mixtureSnapshot = null;
});
mobileLayout.addEventListener('change', (event) => {
  if (!event.matches && mixtureSliderDialog.open) mixtureSliderDialog.close('cancel');
});

function validSliderValue(value) {
  return Number.isFinite(value) && value >= Number(slider.min) && value <= sliderUpperLimit;
}

function sliderDisplayValue(value) {
  return sliderTarget === densityLimitInput && Number.isInteger(value) ? value.toFixed(1) : String(value);
}

function updateSliderRange(value) {
  const increment = controlIncrement(sliderTarget);
  const defaultMaximum = sliderTarget === densityLimitInput ? 10 : imperial ? 330 : 100;
  const maximum = Number.isFinite(sliderUpperLimit)
    ? sliderUpperLimit
    : Math.max(defaultMaximum, Math.ceil(value / increment) * increment);
  slider.max = format(maximum);
  slider.step = increment;
  slider.value = format(value);
  document.querySelector('#number-slider-min').textContent = sliderDisplayValue(Number(slider.min));
  document.querySelector('#number-slider-max').textContent = sliderDisplayValue(Number(slider.max));
}

function openNumberSlider(input) {
  if (!mobileLayout.matches || input.disabled || sliderDialog.open) return;
  sliderTarget = input;
  sliderUpperLimit = sliderMaximum(input);
  const min = Number(input.dataset.min);
  const current = numberValue(input);
  const value = Number.isFinite(current) ? Math.max(min, Math.min(sliderUpperLimit, current)) : min;
  document.querySelector('#number-slider-title').textContent = input.labels[0].innerText;
  const note = document.querySelector('#number-slider-note');
  note.textContent = input === inputs.oxygen ? 'Changing oxygen adjusts nitrogen.'
    : input === inputs.helium ? 'Changing helium adjusts nitrogen.'
    : input === inputs.hydrogen ? 'Changing hydrogen adjusts helium.' : '';
  note.hidden = !note.textContent;
  sliderUnit.textContent = input.closest('.number-field').querySelector('span:not([hidden])')?.textContent ?? '';
  slider.min = format(min);
  sliderValue.value = sliderDisplayValue(value);
  sliderValue.setCustomValidity('');
  updateSliderRange(value);
  sliderDialog.showModal();
}

// Keep desktop inputs and steppers available. On narrow screens, tapping the field opens the slider.
document.querySelectorAll('.number-field:has(.number-stepper)').forEach((field) => {
  const input = field.querySelector('input');
  field.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => stepNumber(input, button.dataset.step === 'up' ? 1 : -1));
  });
  field.addEventListener('pointerdown', (event) => {
    if (mobileLayout.matches && !input.disabled) event.preventDefault();
  });
  field.addEventListener('click', (event) => {
    if (mobileLayout.matches) openNumberSlider(input);
    else if (!input.disabled && input.closest('.inputs') && !event.target.closest('button, input')) input.focus();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      stepNumber(input, event.key === 'ArrowUp' ? 1 : -1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (mobileLayout.matches) openNumberSlider(input);
      else input.blur();
    }
  });
});
slider.addEventListener('input', () => {
  sliderValue.value = sliderDisplayValue(Number(slider.value));
  sliderValue.setCustomValidity('');
});
sliderValue.addEventListener('input', () => {
  sliderValue.setCustomValidity('');
  const value = numberValue(sliderValue);
  if (validSliderValue(value)) updateSliderRange(value);
});
sliderForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = numberValue(sliderValue);
  const valid = validSliderValue(value);
  const exceedsHydrogenOxygenLimit = sliderTarget === inputs.oxygen && hydrogenEnabled()
    && value > Number(inputs.oxygen.dataset.max);
  sliderValue.setCustomValidity(valid ? '' : exceedsHydrogenOxygenLimit ? hydrogenOxygenWarning : 'Enter a number within the allowed range.');
  if (!sliderForm.reportValidity()) return;
  const displayValue = sliderDisplayValue(gasInputs.includes(sliderTarget) ? roundGas(value) : value);
  const changed = Number(displayValue) !== numberValue(sliderTarget);
  const reformatDensity = sliderTarget === densityLimitInput && sliderTarget.value !== displayValue;
  if (!sliderTarget.disabled && (changed || reformatDensity)) {
    sliderTarget.value = displayValue;
    sliderTarget.dispatchEvent(new Event('input', { bubbles: true }));
  }
  sliderDialog.close();
});
mobileLayout.addEventListener('change', (event) => {
  if (!event.matches && sliderDialog.open) sliderDialog.close();
});

altitudeInput.addEventListener('input', () => {
  altitudeMeters = numberValue(altitudeInput) * (imperial ? metersPerFoot : 1);
  render();
});
document.querySelectorAll('input[name="recreational-water"]').forEach((input) => {
  input.addEventListener('change', () => {
    waterType = input.value;
    render();
  });
});
document.querySelector('#settings-defaults').addEventListener('click', () => {
  altitudeMeters = shareDefaults.altitude;
  altitudeInput.value = String(altitudeMeters);
  if (technical) {
    densityLimitInput.value = String(shareDefaults.density);
    endUsesDefault = true;
    endMeters = imperial ? 100 * metersPerFoot : shareDefaults.end;
    endInput.value = String(imperial ? 100 : shareDefaults.end);
    if (hydrogenEnabled()) {
      technicalParameters.includeHydrogen = false;
      applyHydrogenChange(false);
      return;
    }
  } else {
    waterType = shareDefaults.water;
  }
  render();
});

altitudeInput.addEventListener('change', () => {
  const value = numberValue(altitudeInput);
  if (!Number.isFinite(value)) return;
  const bounded = Math.max(Number(altitudeInput.dataset.min), Math.min(Number(altitudeInput.dataset.max), value));
  if (bounded !== value) {
    altitudeInput.value = format(bounded);
    altitudeInput.dispatchEvent(new Event('input'));
  }
});

document.querySelectorAll('input[name="input-units"]').forEach((input) => {
  input.addEventListener('change', () => {
    const newScale = input.value === 'percent' ? 100 : 1;
    gasInputs.forEach((gas) => {
      gas.dataset.max = newScale;
      if (Number.isFinite(numberValue(gas))) {
        gas.value = String(convertGas(numberValue(gas), scale, newScale));
      }
    });
    scale = newScale;
    updateGasBounds();
    document.querySelectorAll('.percent-suffix').forEach((suffix) => { suffix.hidden = scale !== 100; });
    document.querySelectorAll('.fraction-suffix').forEach((suffix) => { suffix.hidden = scale !== 1; });
    render();
  });
});

function displayDepthSettings() {
  const factor = imperial ? metersPerFoot : 1;
  // Keep the stored metres untouched. Only shorten long values in the settings fields.
  const display = (value) => {
    if (!Number.isFinite(value)) return '';
    const text = format(value);
    return text.length <= 10 ? text : String(Number(value.toPrecision(9)));
  };
  altitudeInput.value = display(altitudeMeters / factor);
  endInput.value = display(endMeters / factor);
}

document.querySelectorAll('input[name="depth-units"]').forEach((input) => {
  input.addEventListener('change', () => {
    imperial = input.value === 'imperial';
    const altitudeFactor = imperial ? metersPerFoot : 1;
    const defaultEnd = imperial ? 100 : shareDefaults.end;
    if (endUsesDefault) endMeters = defaultEnd * altitudeFactor;
    const unit = imperial ? 'ft' : 'm';
    altitudeInput.dataset.increment = imperial ? '300' : '100';
    altitudeUnitOutput.textContent = unit;
    endUnitOutput.textContent = unit;
    altitudeInput.dataset.min = '0';
    altitudeInput.dataset.max = format(11000 / altitudeFactor);
    displayDepthSettings();
    render();
  });
});

presets.forEach((preset) => {
  preset.addEventListener('click', () => {
    const oxygen = Number(preset.dataset.oxygen);
    const helium = Number(preset.dataset.helium);
    if (hydrogenEnabled() || (!technical && preset.closest('[data-technical]'))) return;
    inputs.oxygen.value = format(oxygen / 100 * scale);
    inputs.helium.value = format(helium / 100 * scale);
    inputs.nitrogen.value = format((100 - oxygen - helium) / 100 * scale);
    render();
  });
});

document.querySelectorAll('input[name="dive-mode"]').forEach((input) => {
  input.addEventListener('change', () => {
    technical = input.value === 'technical';
    page.classList.toggle('technical-mode', technical);
    if (!technical) technicalParameters.includeHydrogen = false;
    updateHydrogenControls();
    setGasEnabled(inputs.helium, technical);
    document.querySelectorAll('[data-technical]').forEach((group) => {
      group.hidden = !technical;
    });
    if (!technical) {
      inputs.helium.value = '0';
      const oxygen = numberValue(inputs.oxygen);
      if (Number.isFinite(oxygen)) {
        inputs.oxygen.value = format(oxygen < Number(inputs.oxygen.dataset.min)
          ? convertGas(shareDefaults.oxygen, 100, scale)
          : Math.min(Number(inputs.oxygen.dataset.max), oxygen));
      }
    }
    update(inputs.oxygen);
  });
});

const optimizeDialog = document.querySelector('#optimize-dialog');
const optimizeModelDialog = document.querySelector('#optimize-model-dialog');
const optimizeDepth = document.querySelector('#optimize-depth');
const optimizeResult = document.querySelector('#optimize-result');
document.querySelectorAll('[data-optimize-mix]').forEach(button => button.addEventListener('click', () => {
  if (!technical) return;
  if (technicalParameters.gasModel === 'coolprop') {
    optimizeModelDialog.showModal();
    return;
  }
  optimizeResult.textContent = '';
  optimizeDepth.value = '';
  document.querySelector('#optimize-unit').textContent = imperial ? 'ft' : 'm';
  document.querySelector('#optimize-method').textContent = 'At least ' + (imperial ? '10 ft' : '3 m') + ' of oxygen MOD reserve. Maximize oxygen (minimum 3%), minimize helium, and consider hydrogen only if no conventional mixture satisfies the selected limits.';
  optimizeDialog.showModal();
}));
optimizeDepth.addEventListener('input', () => { optimizeResult.textContent = ''; });
document.querySelector('#optimize-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!technical) return;
  optimizeResult.textContent = '';
  if (technicalParameters.gasModel === 'coolprop') {
    optimizeDialog.close();
    optimizeModelDialog.showModal();
    return;
  }
  const depth = Number(optimizeDepth.value);
  if (!optimizeDepth.value || !Number.isFinite(depth) || depth < 0) return;
  const result = optimizeMix(depth, document.querySelector('#optimize-oxygen-cap').checked);
  if (!result) {
    optimizeResult.textContent = 'Check altitude, maximum END and density settings first.';
    return;
  }
  const { fractions, oxygenFeasible } = result;
  if (!fractions) {
    optimizeResult.textContent = oxygenFeasible
      ? 'No mixture satisfies the selected limits for max gas density and max END.'
      : 'No mixture satisfies the selected oxygen limits and MOD reserve.';
    return;
  }
  technicalParameters.includeHydrogen = fractions[3] > 0;
  updateHydrogenControls();
  gasInputs.forEach((input, index) => {
    input.value = format(roundGas(fractions[index] * scale));
  });
  render();
  optimizeDialog.close();
  if (mobileSettingsDialog.open) mobileSettingsDialog.close();
});

if (location.hash) restoreSharedState();
else render();
globalThis.addEventListener('hashchange', restoreSharedState);

// Information dialogs and Markdown rendering
const informationDialog = document.querySelector('#information');
const informationTitle = document.querySelector('#information-title');
const informationContent = document.querySelector('#information-content');
let informationRequest = 0;

// Format numeric substitutions compactly, retaining nonzero values in scientific notation.
function calculationNumber(value, preservePrecision = false) {
  if (Number.isInteger(value) && Math.abs(value) < 1e21) return String(value);
  const rounded = value.toFixed(2);
  if (preservePrecision && Number(rounded) !== value && Math.abs(value) >= 1e-6 && Math.abs(value) < 1e21) {
    return String(Number(value.toPrecision(10)));
  }
  if (Number(rounded) !== 0 && Math.abs(value) < 1e21) return rounded;
  const [mantissa, exponent] = value.toExponential(2).split('e');
  return exponent === undefined ? mantissa : String.raw`\left(${mantissa}\times 10^{${Number(exponent)}}\right)`;
}

// Supply values from the same calculation state used by the result cards.
function informationValues(state) {
  if (!state) return { valid: false };

  const { parameters, pressure, depthIncrement, depths, fractions } = state;
  const unit = state.imperial ? 'ft' : 'm';
  const n = calculationNumber;
  const precise = (value) => n(value, true);
  const densityNumber = (value) => value > 0 && value < 0.0005 ? precise(value) : value.toFixed(3);
  const depthResult = (depth) => {
    if (depth === Infinity) return 'No limit';
    if (Number.isNaN(depth)) return 'Out of range';
    if (depth == null) return '—';
    return depth.toFixed(1) + ' ' + unit;
  };
  const narcoticLimit = state.airNarcoticFraction * (1 + state.endMeters / 10);
  const oxygenFraction = Number.isInteger(state.oxygenFraction)
    ? state.oxygenFraction.toFixed(2)
    : precise(state.oxygenFraction);

  return {
    valid: true,
    gas: state.gasCode,
    unit,
    surfacePressure: pressure.toFixed(2),
    modSurfacePressure: pressure.toFixed(2),
    modDepthPerBar: n(depthIncrement),
    modOxygenFraction: oxygenFraction,
    modMaxPpo2: n(parameters.maxPpo2),
    modDecoPpo2: n(parameters.decoPpo2),
    depthPerBar: n(depthIncrement),
    oxygenFraction,
    nitrogenFraction: precise(fractions[1]),
    heliumFraction: precise(fractions[2]),
    hydrogenFraction: precise(fractions[3]),
    minPpo2: n(parameters.minPpo2),
    maxPpo2: n(parameters.maxPpo2),
    decoPpo2: n(parameters.decoPpo2),
    minDepth: depthResult(depths?.minimum),
    minDepthFinite: Number.isFinite(depths?.minimum),
    mod: depthResult(depths?.maximum),
    modFinite: Number.isFinite(depths?.maximum),
    decoMod: depthResult(depths?.decoMaximum),
    decoModFinite: Number.isFinite(depths?.decoMaximum),
    oxygenPresent: state.oxygenFraction > 0,
    showDeco: state.showDeco,
    technical: state.technical,
    hydrogenMode: state.hydrogenMode,
    oxygenWeight: parameters.oxygenNarcotic ? 1 : 0,
    hydrogenWeight: precise(parameters.hydrogenPotency),
    narcoticFraction: precise(state.narcoticFraction),
    airNarcoticFraction: n(state.airNarcoticFraction),
    narcoticGasPresent: state.narcoticFraction > 0,
    endMeters: n(state.endMeters),
    endValid: Number.isFinite(state.endMeters) && state.endMeters >= 0,
    narcoticLimit: precise(narcoticLimit),
    narcosisDepth: depthResult(state.narcosisDepth),
    narcosisDepthFinite: Number.isFinite(state.narcosisDepth),
    gasTemperature: precise(parameters.gasTemperature),
    realGas: Boolean(state.realGas),
    realGasAvailable: Boolean(state.realGasResult),
    realGasLimitPressure: state.realGasResult?.limit_pressure_pa == null ? '—' : (state.realGasResult.limit_pressure_pa / 100000).toFixed(3),
    realGasCommands: state.realGasResult?.calculation_commands ?? '',
    absoluteGasTemperature: precise(273.15 + parameters.gasTemperature),
    referenceMixtureDensity: densityNumber(gasDensityPerBar(...fractions, { ...parameters, gasTemperature: 0 })),
    oxygenDensity: precise(parameters.oxygenDensity),
    nitrogenDensity: precise(parameters.nitrogenDensity),
    heliumDensity: precise(parameters.heliumDensity),
    hydrogenDensity: precise(parameters.hydrogenDensity),
    mixtureDensity: densityNumber(state.mixtureDensity),
    densityLimit: n(state.densityLimit),
    densityValid: Number.isFinite(state.densityLimit),
    mixtureDensityValid: Number.isFinite(state.mixtureDensity) && state.mixtureDensity > 0,
    densityDepth: depthResult(state.densityDepth),
    densityDepthFinite: Number.isFinite(state.densityDepth),
  };
}

// Markdown comments control optional sections; placeholders insert calculation values.
function renderInformationTemplate(body, values) {
  const conditions = [];
  const lines = body.split(/\r?\n/).filter((line) => {
    const directive = line.trim().match(/^<!-- (if (\w+)|else|endif) -->$/);
    if (!directive) return conditions.every(Boolean);

    if (directive[2]) conditions.push(Boolean(values[directive[2]]));
    else if (directive[1] === 'else') conditions[conditions.length - 1] = !conditions[conditions.length - 1];
    else conditions.pop();
    return false;
  });
  return lines.join('\n').replace(/\{\{(\w+)\}\}/g, (placeholder, key) =>
    Object.hasOwn(values, key) ? String(values[key]) : placeholder).trim();
}

function appendInformationBlock(block, content) {
  const codeBlock = block.match(/^```(?:python)?\r?\n([\s\S]*?)\r?\n```$/);
  if (codeBlock) {
    const pre = document.createElement('pre');
    const code = document.createElement('code');
    code.textContent = codeBlock[1];
    pre.append(code);
    content.append(pre);
    return;
  }
  const note = block.match(/^<small>([\s\S]+)<\/small>$/);
  if (note) {
    const small = document.createElement('small');
    small.textContent = note[1];
    content.append(small);
    return;
  }
  if (block.startsWith('### ')) {
    const heading = document.createElement('h3');
    heading.textContent = block.slice(4);
    content.append(heading);
    return;
  }
  if (block.startsWith('| ')) {
    const table = document.createElement('table');
    const rows = block.split(/\r?\n/).map((line) => line.trim().slice(1, -1).split('|').map((cell) => cell.trim()));
    const header = table.createTHead().insertRow();
    rows[0].forEach((value) => {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = value;
      header.append(cell);
    });
    const body = table.createTBody();
    rows.slice(2).forEach((values) => {
      const row = body.insertRow();
      values.forEach((value) => {
        row.insertCell().textContent = value;
      });
    });
    content.append(table);
    return;
  }
  if (block.startsWith('- ')) {
    const list = document.createElement('ul');
    block.split(/\r?\n/).forEach((line) => {
      const item = document.createElement('li');
      const reference = line.match(/^- \[([^\]]+)\]\((https?:\/\/[^\s]+)\)$/);
      if (reference) {
        const link = document.createElement('a');
        link.href = reference[2];
        link.textContent = reference[1];
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        item.append(link);
      } else {
        item.textContent = line.slice(2);
      }
      list.append(item);
    });
    content.append(list);
    return;
  }
  const paragraph = document.createElement('p');
  block.split(/\*\*([^*]+)\*\*/).forEach((part, index) => {
    if (index % 2 === 0) {
      paragraph.append(part);
    } else {
      const strong = document.createElement('strong');
      strong.textContent = part;
      paragraph.append(strong);
    }
  });
  content.append(paragraph);
}

async function loadInformation(topic, state, content, dialog) {
  const request = ++informationRequest;
  content.textContent = 'Loading information…';

  try {
    const response = await fetch('information.md', { cache: 'no-store' });
    if (!response.ok) throw new Error('Information unavailable');
    const text = await response.text();
    const section = text.split(/^## /m).find((part) => part.split(/\r?\n/, 1)[0] === topic);
    if (!section) throw new Error('Topic unavailable');
    if (request !== informationRequest || !dialog.open) return;

    const body = section.slice(topic.length).trim();
    content.replaceChildren();
    renderInformationTemplate(body, informationValues(state))
      .split(/\r?\n\s*\r?\n/).forEach((block) => appendInformationBlock(block, content));
    renderMathInElement(content, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
      ],
      throwOnError: false,
    });
    document.dispatchEvent(new CustomEvent('scubagas:information-loaded', {
      detail: { topic, body, content, dialog, reload: () => loadInformation(topic, state, content, dialog) },
    }));
  } catch {
    if (request === informationRequest && dialog.open) {
      content.textContent = 'Information could not be loaded. Check information.md and try again.';
    }
  }
}

function openInformation(button) {
  const topic = button.dataset.info;
  informationTitle.textContent = topic;
  informationDialog.classList.toggle('compact-calculation', ['Minimum operating depth', 'Maximum operating depth (MOD)', 'Narcosis', 'Gas density'].includes(topic));
  informationDialog.showModal();
  informationDialog.scrollTop = 0;
  loadInformation(topic, calculationState, informationContent, informationDialog);
}

document.querySelectorAll('.info-button:not([data-depth-chart])').forEach((button) => {
  button.addEventListener('click', () => {
    const chart = button.closest('.result')?.querySelector('.result-chart-button');
    if (chart) openDepthChart(chart);
    else openInformation(button);
  });
});

document.querySelectorAll('[data-open-dialog]').forEach(button => {
  const dialog = document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click', () => dialog.showModal());
});

document.querySelectorAll('dialog .close-button').forEach(button => {
  const dialog = button.closest('dialog');
  button.addEventListener('click', () => dialog.close(button.value || undefined));
});

const donationAddress = document.querySelector('#donation-address');
const donationCopyLabel = donationAddress.querySelector('.donation-copy-label');
let donationCopyTimer;
donationAddress.addEventListener('click', async () => {
  clearTimeout(donationCopyTimer);
  try {
    await navigator.clipboard.writeText(donationAddress.firstElementChild.textContent.trim());
    donationCopyLabel.textContent = 'Copied!';
  } catch {
    donationCopyLabel.textContent = 'Copy failed. Select the address to copy manually.';
  }
  donationCopyTimer = setTimeout(() => { donationCopyLabel.textContent = 'Copy address'; }, 3000);
});

// Move the existing controls into mobile panels and restore their original positions on desktop.
const mobilePanels = [
  { element: document.querySelector('.settings-column'), destination: mobileSettingsDialog },
  { element: document.querySelector('.site-footer'), destination: document.querySelector('#mobile-site-dialog') },
  { element: document.querySelector('.safe-envelope'), destination: document.querySelector('#mobile-envelope') },
];
mobilePanels.forEach((panel) => {
  panel.anchor = document.createComment('Desktop layout position');
  panel.element.before(panel.anchor);
});
function arrangeMobileLayout() {
  mobilePanels.forEach(({ element, destination, anchor }) => {
    if (mobileLayout.matches) {
      destination.append(element);
    } else {
      if (destination instanceof HTMLDialogElement && destination.open) destination.close();
      anchor.after(element);
    }
  });
  if (mobileLayout.matches) {
    safeEnvelopeOutput.closest('.safe-envelope').setAttribute('aria-live', 'polite');
  } else {
    safeEnvelopeOutput.closest('.safe-envelope').removeAttribute('aria-live');
  }
}
mobileLayout.addEventListener('change', arrangeMobileLayout);
arrangeMobileLayout();

// Center short desktop information dialogs above the footer, letting taller dialogs use the full viewport.
const desktopFooter = document.querySelector('.site-footer');
const desktopInformationDialogs = page.querySelectorAll('[data-page-dialog]');
function updateDesktopDialogArea() {
  if (mobileLayout.matches) return;
  const viewportHeight = document.documentElement.clientHeight;
  const unusedHeight = Math.max(0, Math.min(viewportHeight - 32, viewportHeight - desktopFooter.getBoundingClientRect().bottom));
  page.style.setProperty('--desktop-dialog-bottom', unusedHeight + 'px');
  desktopInformationDialogs.forEach((dialog) => {
    if (dialog.open) dialog.style.setProperty('--desktop-dialog-height', dialog.getBoundingClientRect().height + 'px');
  });
}
const desktopAreaObserver = new ResizeObserver(updateDesktopDialogArea);
[page, desktopFooter, page.querySelector('header'), page.querySelector('.presets'), page.querySelector('.workspace')]
  .forEach((element) => desktopAreaObserver.observe(element));
desktopInformationDialogs.forEach((dialog) => desktopAreaObserver.observe(dialog));
globalThis.addEventListener('resize', updateDesktopDialogArea);
globalThis.addEventListener('scroll', updateDesktopDialogArea, { passive: true });
mobileLayout.addEventListener('change', updateDesktopDialogArea);
updateDesktopDialogArea();

const mobileEnvelope = document.querySelector('#mobile-envelope');
new ResizeObserver(() => {
  page.style.setProperty('--mobile-envelope-height', mobileEnvelope.offsetHeight + 'px');
}).observe(mobileEnvelope);

// The result charts use the same pressure and gas properties as the result cards.
const depthChartDialog = document.querySelector('#depth-chart-dialog');
const depthChartPlot = document.querySelector('#depth-chart-plot');
const depthChartSlider = document.querySelector('#depth-chart-slider');
const depthChartLegend = document.querySelector('#depth-chart-legend');
const chartValue = document.querySelector('#depth-chart-value');
const chartDepth = document.querySelector('#depth-chart-depth');
const chartNote = document.querySelector('#depth-chart-note');
const chartTitle = document.querySelector('#depth-chart-title');
const chartTitles = {
  oxygen: 'Oxygen partial pressure',
  narcosis: 'Equivalent narcotic depth',
  density: 'Gas density',
  envelope: 'Overall envelope',
  dalton: 'Dalton’s law',
};
const depthChartBounds = { left: 32, right: 339, top: 24, bottom: 216 };
let activeDepthChart = null;

function chartDepthTicks(maximum) {
  const scale = 10 ** Math.floor(Math.log10(maximum / 4));
  const step = [1, 2, 2.5, 5, 10].find((multiple) => multiple * scale >= maximum / 4) * scale;
  const ticks = Array.from({ length: Math.ceil(maximum / step) }, (_, index) => index * step);
  if (maximum - ticks.at(-1) < step / 2) ticks.pop();
  return [...ticks, maximum];
}

function chartNumber(value, decimals = 2) {
  if (Math.abs(value) >= 1e5 || (value !== 0 && Math.abs(value) < 0.001)) return value.toExponential(1);
  return Number(value.toFixed(decimals)).toString();
}

function chartModel(kind, state) {
  const unit = state.imperial ? 'ft' : 'm';
  const unitFactor = state.imperial ? metersPerFoot : 1;
  const pressureAt = (depth) => state.pressure + depth / state.depthIncrement;
  if (kind === 'oxygen') {
    return {
      kind, label: 'ppO₂', unit: 'bar', maximum: 2,
      oxygenFraction: state.oxygenFraction,
      valueAt: (depth) => state.oxygenFraction * pressureAt(depth),
      peakPressure: 2 / state.oxygenFraction,
      minimum: 0.18, caution: 1.4, danger: 1.6,
    };
  }
  if (kind === 'narcosis') {
    const caution = state.imperial ? 100 : 30;
    const maximumMeters = 70;
    return {
      kind, label: 'END', unit, maximum: maximumMeters / unitFactor,
      valueAt: (depth) => equivalentNarcoticDepth(pressureAt(depth), state.narcoticFraction, state.airNarcoticFraction) / unitFactor,
      peakPressure: (1 + maximumMeters / 10) * state.airNarcoticFraction / state.narcoticFraction,
      caution, danger: 50 / unitFactor,
      note: state.hasHydrogen ? 'Estimated END using the selected hydrogen narcotic potency.' : '',
    };
  }
  if (state.realGasResult) {
    const result = state.realGasResult;
    return {
      kind, label: 'Density', unit: 'g/L', maximum: Math.max(8, result.surface_density_kg_m3 * 1.25),
      valueAt: (depth) => interpolateDensity(result.rows, pressureAt(depth) * 100000),
      peakPressure: result.chart_pressure_pa / 100000,
      caution: 5.2, danger: 6.2,
      note: 'CoolProp HEOS density curve. Values interpolated between calculated pressure samples.',
    };
  }
  const maximum = Math.max(8, state.mixtureDensity * state.pressure * 1.25);
  return {
    kind, label: 'Density', unit: 'g/L', maximum,
    valueAt: (depth) => state.mixtureDensity * pressureAt(depth),
    peakPressure: maximum / state.mixtureDensity,
    caution: 5.2, danger: 6.2,
  };
}

function interpolateDensity(rows, pressure) {
  if (pressure < rows[0].pressure_pa || pressure > rows.at(-1).pressure_pa) return NaN;
  let low = 0;
  let high = rows.length - 1;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (rows[middle].pressure_pa <= pressure) low = middle;
    else high = middle;
  }
  const left = rows[low];
  const right = rows[high];
  const fraction = (pressure - left.pressure_pa) / (right.pressure_pa - left.pressure_pa);
  return left.density_kg_m3 + fraction * (right.density_kg_m3 - left.density_kg_m3);
}

function chartBackground(model, y) {
  const { left, right, top, bottom } = depthChartBounds;
  const { minimum, caution, danger, maximum } = model;
  const width = right - left;
  if (model.kind === 'narcosis') {
    return `<defs><linearGradient id="end-gradient" x1="0" y1="1" x2="0" y2="0">
      <stop offset="${caution / maximum}" stop-color="#fff"/>
      <stop offset="${(caution + danger) / (2 * maximum)}" stop-color="var(--chart-caution-fill)"/>
      <stop offset="${danger / maximum}" stop-color="var(--chart-caution-fill)"/>
      <stop offset="1" stop-color="#ef9494"/>
    </linearGradient></defs>
    <rect x="${left}" y="${top}" width="${width}" height="${bottom - top}" fill="url(#end-gradient)"/>
    <g class="zone-danger"><text x="${left + 5}" y="${y(maximum * 55 / 70)}" text-anchor="start" dy=".35em">↑ Narcosis</text></g>`;
  }
  function band(from, to, type, label) {
    const centered = model.kind === 'oxygen' && !(type === 'deco' && model.oxygenFraction > 0.35);
    const x = centered ? (left + right) / 2 : left + (model.kind === 'density' ? 5 : 8);
    const anchor = centered ? 'middle' : 'start';
    return `<g class="zone-${type}">
      <rect x="${left}" y="${y(to)}" width="${width}" height="${y(from) - y(to)}"/>
      <text x="${x}" y="${y((from + to) / 2)}" text-anchor="${anchor}" dy=".35em">${label}</text>
    </g>`;
  }
  if (model.kind === 'oxygen') {
    return band(0, minimum, 'danger', 'Hypoxia')
      + band(caution, danger, 'deco', 'Deco only')
      + band(danger, maximum, 'danger', 'Hyperoxia');
  }
  return band(caution, danger, 'caution', '↑ Work of breathing')
    + band(danger, maximum, 'danger', '↑ CO₂ retention');
}

const chartGuide = `<line id="depth-chart-guide" class="depth-chart-crosshair" y1="${depthChartBounds.top}" y2="${depthChartBounds.bottom}"/>`;

function curveMarker(index, color) {
  return `<circle id="multi-curve-marker-${index}" r="4" fill="${color}" stroke="#fff" stroke-width="1.4"/>`;
}

function depthGridLine(position) {
  const { top, bottom } = depthChartBounds;
  return `<line class="depth-chart-grid" x1="${position}" x2="${position}" y1="${top}" y2="${bottom}"/>`;
}

function depthTick(position, depth) {
  return `<text class="depth-chart-tick" x="${position}" y="${depthChartBounds.bottom + 17}" text-anchor="middle">${chartNumber(depth, 1)}</text>`;
}

function depthAxisLabel(unit) {
  const { left, right } = depthChartBounds;
  return `<text class="depth-chart-axis-label" x="${(left + right) / 2}" y="246" text-anchor="middle">Depth (${unit})</text>`;
}

function chartAxes(valueTicks, y, depthTicks, x, label, unit) {
  const { left, right, top, bottom } = depthChartBounds;
  return [
    ...valueTicks.map(value => `<line class="depth-chart-grid" x1="${left}" x2="${right}" y1="${y(value)}" y2="${y(value)}"/>
      <text class="depth-chart-tick" x="${left - 5}" y="${y(value) + 4}" text-anchor="end">${chartNumber(value, 1)}</text>`),
    ...depthTicks.map(depth => depthGridLine(x(depth)) + depthTick(x(depth), depth)),
    `<path class="depth-chart-axis" fill="none" d="M${left} ${top}V${bottom}H${right}"/>`,
    `<text class="depth-chart-axis-label" x="${left}" y="13">${label}</text>`,
    depthAxisLabel(unit),
  ].join('');
}

function curvePoints(curve, x, y, maximum, segments) {
  return Array.from({ length: segments + 1 }, (_, index) => {
    const depth = maximum * index / segments;
    return `${x(depth).toFixed(2)},${y(curve.valueAt(depth)).toFixed(2)}`;
  }).join(' ');
}

function activateChart(chart, selectedDepth, label, note = '') {
  document.querySelector('#depth-chart-value-label').textContent = label;
  chartNote.textContent = note;
  chartNote.hidden = !note;
  activeDepthChart = chart;
  depthChartSlider.max = String(chart.maximum);
  depthChartSlider.value = String(Number.isFinite(selectedDepth) ? Math.min(selectedDepth, chart.maximum) : 0);
  updateDepthChartSelection();
  return true;
}

function drawDepthChart(model, state, selectedDepth) {
  const { left, right, top, bottom } = depthChartBounds;
  const depthUnit = state.imperial ? 'ft' : 'm';
  const unitFactor = state.imperial ? metersPerFoot : 1;
  const { minimum, caution, danger, maximum } = model;
  const peakDepth = state.depthIncrement * (model.peakPressure - state.pressure);
  const maxDepth = Number.isFinite(peakDepth) ? peakDepth : (state.technical ? 100 : 40) / unitFactor;
  if (maxDepth <= 0 || !Number.isFinite(model.valueAt(maxDepth))) return false;
  const depthTicks = chartDepthTicks(maxDepth);
  const valueTicks = model.kind === 'narcosis'
    ? [...Array.from({ length: Math.ceil(maximum / (state.imperial ? 50 : 10)) }, (_, index) => index * (state.imperial ? 50 : 10)), maximum]
    : Array.from({ length: 5 }, (_, index) => maximum * index / 4);
  const x = (depth) => left + depth / maxDepth * (right - left);
  const y = (value) => bottom - value / maximum * (bottom - top);
  const points = curvePoints(model, x, y, maxDepth, 80);
  depthChartPlot.setAttribute('aria-label', model.label + ' (' + model.unit + ') versus depth (' + depthUnit + ')');
  depthChartPlot.innerHTML = [
    '<title>' + model.label + ' versus depth</title>',
    chartBackground(model, y),
    chartAxes(valueTicks, y, depthTicks, x, model.label + ' (' + model.unit + ')', depthUnit),
    '<polyline class="depth-chart-curve" points="' + points + '"/>',
    chartGuide,
    '<circle id="depth-chart-marker" r="5" fill="#277b9c" stroke="#fff" stroke-width="2"/>',
  ].join('');
  for (const zone of depthChartPlot.querySelectorAll('g')) {
    const label = zone.querySelector('text');
    label.setAttribute('class', zone.getAttribute('class') + ' zone-label');
    label.classList.toggle('oxygen-zone-label', model.kind === 'oxygen');
    depthChartPlot.append(label);
  }
  const references = {
    oxygen: 'Hypoxia < ' + minimum + ' · Deco only ' + caution + '–' + danger + ' · Hyperoxia > ' + danger + ' bar',
    narcosis: 'Shading increases with END from ' + caution + ' ' + model.unit + '.',
    density: 'Density references ' + caution + ' and ' + danger + ' g/L. Risk increases gradually.',
  };
  depthChartLegend.textContent = references[model.kind];
  depthChartLegend.hidden = !references[model.kind];
  return activateChart({ model, depthUnit, maximum: maxDepth, x, y }, selectedDepth, model.label, model.note);
}

// Overlay the physical curves using fixed, separate scales. The displayed depth range
// comes from the same rounded limits used by the calculator.
function drawEnvelopeChart(state) {
  if (state.technical && !state.envelopeLimitsValid) return false;
  const { left, right, top, bottom } = depthChartBounds;
  const depthUnit = state.imperial ? 'ft' : 'm';
  const unitFactor = state.imperial ? metersPerFoot : 1;
  const curves = [{
    ...chartModel('oxygen', state), color: '#277b9c',
    limits: [state.parameters.minPpo2, state.parameters.maxPpo2, ...(state.showDeco ? [state.parameters.decoPpo2] : [])],
    limitText: 'min ' + format(state.parameters.minPpo2) + ' · max ' + format(state.parameters.maxPpo2) + (state.showDeco ? ' · deco ' + format(state.parameters.decoPpo2) : ''),
  }];
  const upperLimits = [state.depths?.maximum];
  const recreationalLimit = state.imperial ? 130 : 40;
  if (state.technical) {
    curves.push(
      { ...chartModel('narcosis', state), color: '#7955a6', limits: [state.endMeters / unitFactor], limitText: '≤ ' + chartNumber(state.endMeters / unitFactor, 1) + ' ' + depthUnit },
      { ...chartModel('density', state), color: '#b04e43', maximum: 8, limits: [state.densityLimit], limitText: '≤ ' + format(state.densityLimit) + ' g/L' },
    );
    upperLimits.push(state.narcosisDepth, state.densityDepth);
  } else {
    upperLimits.push(recreationalLimit);
  }
  const minDepth = state.depths?.minimum;
  const workingMaximum = state.envelope?.maximum;
  const decoMaximum = state.decoEnvelope?.maximum;
  const finiteLimits = upperLimits.filter(Number.isFinite);
  const firstUpperLimit = finiteLimits.length ? Math.min(...finiteLimits) : 0;
  const lastUpperLimit = finiteLimits.length ? Math.max(...finiteLimits) : 0;
  const focusDepth = Math.max(10 / unitFactor, minDepth ?? 0, firstUpperLimit, decoMaximum ?? 0);
  const requestedDepth = Math.max(focusDepth * 1.25, Math.min(focusDepth * 2, lastUpperLimit * 1.1));
  const maxDepth = state.realGasResult
    ? Math.min(requestedDepth, (state.realGasResult.rows.at(-1).pressure_pa / 100000 - state.pressure) * state.depthIncrement)
    : requestedDepth;
  const x = (depth) => left + depth / maxDepth * (right - left);
  const height = bottom - top;
  const hasWorkingRange = Number.isFinite(workingMaximum) && Number.isFinite(minDepth) && workingMaximum <= maxDepth;
  const hasDecoRange = Number.isFinite(decoMaximum) && Number.isFinite(minDepth) && decoMaximum <= maxDepth;
  const depthTicks = chartDepthTicks(maxDepth);
  for (const curve of curves) {
    curve.y = (value) => bottom - Math.min(3, value / curve.maximum) * height;
  }
  const oxygenCurve = curves[0];
  const densityCurve = curves.find((curve) => curve.kind === 'density');
  const oxygenTicks = Array.from({ length: 5 }, (_, index) => oxygenCurve.maximum * index / 4);
  const densityAxis = densityCurve ? [
    `<path class="depth-chart-axis" fill="none" d="M${right} ${top}V${bottom}"/>`,
    ...oxygenTicks.map((value) => {
      const density = value / oxygenCurve.maximum * densityCurve.maximum;
      return `<text class="depth-chart-tick" x="${right + 5}" y="${densityCurve.y(density) + 4}" text-anchor="start">${chartNumber(density, 1)}</text>`;
    }),
    `<text class="depth-chart-axis-label" x="${right}" y="13" text-anchor="end">Density (g/L)</text>`,
  ].join('') : '';
  const shade = (start, end, color) => `<rect x="${x(start)}" y="${top}" width="${Math.max(0, x(end) - x(start))}" height="${height}" fill="${color}" fill-opacity="0.36"/>`;
  const boundary = (depth, color) => `<line x1="${x(depth)}" x2="${x(depth)}" y1="${top}" y2="${bottom}" stroke="${color}" stroke-width="1.5"/>`;
  const workingShade = hasWorkingRange ? shade(minDepth, workingMaximum, '#a7d6cf') : '';
  const decoShade = hasDecoRange && (!hasWorkingRange || decoMaximum > workingMaximum)
    ? shade(hasWorkingRange ? workingMaximum : minDepth, decoMaximum, '#acdca8') : '';

  depthChartPlot.setAttribute('aria-label', curves.map((curve) => curve.label + ' (' + curve.unit + ')').join(', ') + ' overlaid versus depth (' + depthUnit + '), with separate fixed scales and the calculated envelope shaded');
  depthChartPlot.innerHTML = [
    '<title>Combined operating envelope</title>',
    `<defs><clipPath id="envelope-chart-clip"><rect x="${left}" y="${top}" width="${right - left}" height="${height}"/></clipPath></defs>`,
    `<rect x="${left}" y="${top}" width="${right - left}" height="${height}" fill="#f7fafb"/>`,
    workingShade, decoShade,
    chartAxes(oxygenTicks, oxygenCurve.y, depthTicks, x, 'ppO₂ (bar)', depthUnit),
    densityAxis,
    ...curves.flatMap((curve) => curve.limits.filter((limit) => limit >= 0 && limit <= curve.maximum).map((limit) => `<line x1="${left}" x2="${right}" y1="${curve.y(limit)}" y2="${curve.y(limit)}" stroke="${curve.color}" stroke-width="1.5" stroke-dasharray="4 3"/>`)),
    hasWorkingRange ? boundary(minDepth, '#173b46') + boundary(workingMaximum, '#173b46') : '',
    hasDecoRange && (!hasWorkingRange || decoMaximum > workingMaximum) ? boundary(decoMaximum, '#216346') : '',
    !state.technical && recreationalLimit <= maxDepth ? `<line x1="${x(recreationalLimit)}" x2="${x(recreationalLimit)}" y1="${top}" y2="${bottom}" stroke="#7955a6" stroke-width="1.5" stroke-dasharray="4 3"/>` : '',
    `<g clip-path="url(#envelope-chart-clip)">${curves.map((curve, index) => {
      const points = curvePoints(curve, x, curve.y, maxDepth, 160);
      return `<polyline fill="none" stroke="${curve.color}" stroke-width="2.3" stroke-linejoin="round" points="${points}"/>${curveMarker(index, curve.color)}`;
    }).join('')}</g>`,
    chartGuide,
  ].join('');

  renderCurveLegend(curves);
  const selected = hasWorkingRange ? workingMaximum : hasDecoRange ? decoMaximum : 0;
  return activateChart({
    kind: 'envelope', depthUnit, maximum: maxDepth, x, curves, minDepth, workingMaximum, decoMaximum,
  }, selected, 'Selected limits', state.realGasResult ? 'CoolProp density curve.' : '');
}

function renderCurveLegend(curves) {
  depthChartLegend.replaceChildren();
  curves.forEach((curve) => {
    const item = document.createElement('span');
    const swatch = document.createElement('i');
    swatch.style.setProperty('--curve-color', curve.color);
    curve.legendValue = document.createElement('strong');
    item.append(swatch);
    item.append(curve.label, curve.legendValue);
    if (curve.limitText) {
      const limit = document.createElement('small');
      limit.textContent = curve.limitText;
      item.append(limit);
    }
    depthChartLegend.append(item);
  });
  depthChartLegend.hidden = false;
}

function updateCurveSelection({ curves, y }, depth, position) {
  let highest = depthChartBounds.bottom;
  curves.forEach((curve, index) => {
    const value = curve.valueAt(depth);
    const marker = document.querySelector('#multi-curve-marker-' + index);
    marker.setAttribute('cx', position);
    const height = (curve.y ?? y)(value);
    const visible = value <= (curve.maximum ?? Infinity);
    marker.setAttribute('cy', height);
    marker.style.display = visible ? '' : 'none';
    if (visible) highest = Math.min(highest, height);
    curve.legendValue.textContent = chartNumber(value, curve.kind === 'narcosis' ? 1 : 2) + ' ' + curve.unit;
    if (curve.kind) colorChartReadout(curve.legendValue, curve, value);
  });
  return highest;
}

function updateEnvelopeStatus({ minDepth, workingMaximum, decoMaximum }, depth) {
  const withinRange = (maximum) => Number.isFinite(minDepth) && Number.isFinite(maximum) && depth >= minDepth && depth <= maximum;
  const working = withinRange(workingMaximum);
  const deco = !working && withinRange(decoMaximum);
  chartValue.textContent = working ? 'Within envelope' : deco ? 'Deco only' : 'Outside envelope';
  chartValue.classList.remove('chart-warning', 'chart-danger');
  chartValue.classList.toggle('chart-within', working);
  chartValue.classList.toggle('chart-deco', deco);
  chartValue.classList.toggle('chart-outside', !working && !deco);
}

const chartGasStyles = [
  { label: 'Oxygen', color: '#248759' },
  { label: 'Nitrogen', color: '#277b9c' },
  { label: 'Helium', color: '#a96d14' },
  { label: 'Hydrogen', color: '#805bad' },
];

function chartGases(state) {
  const count = state.hydrogenMode ? 4 : state.technical ? 3 : 2;
  return chartGasStyles.slice(0, count).map((gas, index) => ({ ...gas, fraction: state.fractions[index] }));
}

// Dalton’s law: the partial pressures of the fixed mixture add up to ambient pressure.
function drawGasPressureChart(state) {
  const { left, right, top, bottom } = depthChartBounds;
  const depthUnit = state.imperial ? 'ft' : 'm';
  const unitFactor = state.imperial ? metersPerFoot : 1;
  const pressureAt = (depth) => state.pressure + depth / state.depthIncrement;
  const maxDepth = Math.max(state.technical ? 100 / unitFactor : state.imperial ? 130 : 40, state.envelope?.maximum ?? 0, state.decoEnvelope?.maximum ?? 0);
  const maxPressure = Math.ceil(pressureAt(maxDepth));
  const x = (depth) => left + depth / maxDepth * (right - left);
  const y = (pressure) => bottom - pressure / maxPressure * (bottom - top);
  const curves = chartGases(state).map(({ label, color, fraction }) => ({
    label, color, unit: 'bar', valueAt: depth => fraction * pressureAt(depth),
  }));
  depthChartPlot.setAttribute('aria-label', 'Gas partial pressures and ambient pressure in bar versus depth (' + depthUnit + ')');
  depthChartPlot.innerHTML = [
    '<title>Dalton’s law</title>',
    chartAxes(chartDepthTicks(maxPressure), y, chartDepthTicks(maxDepth), x, 'Partial pressure (bar)', depthUnit),
    ...curves.map((curve, index) => `<line x1="${left}" y1="${y(curve.valueAt(0))}" x2="${right}" y2="${y(curve.valueAt(maxDepth))}" stroke="${curve.color}" stroke-width="2.5"/>${curveMarker(index, curve.color)}`),
    `<line x1="${left}" y1="${y(pressureAt(0))}" x2="${right}" y2="${y(pressureAt(maxDepth))}" stroke="#52717c" stroke-width="1.5" stroke-dasharray="5 3"/>`,
    chartGuide,
    '<circle id="dalton-ambient-marker" r="4" fill="#52717c" stroke="#fff" stroke-width="1.4"/>',
  ].join('');
  renderCurveLegend(curves);
  return activateChart({
    kind: 'dalton', depthUnit, maximum: maxDepth, x, y, curves, pressureAt,
  }, 10 / unitFactor, 'Ambient pressure');
}

function colorChartReadout(valueOutput, model, value) {
  const measured = Number(value.toPrecision(12));
  const danger = measured < (model.minimum ?? 0) || measured > Number(model.danger.toPrecision(12));
  const elevated = !danger && measured > model.caution;
  valueOutput.classList.remove('chart-within', 'chart-outside', 'chart-deco');
  valueOutput.classList.toggle('chart-warning', elevated);
  valueOutput.classList.toggle('chart-danger', danger);
}

function updateDepthChartSelection() {
  if (!activeDepthChart) return;
  const { kind, model, x, y, pressureAt, depthUnit } = activeDepthChart;
  const depth = Number(depthChartSlider.value);
  const position = x(depth);
  const guide = document.querySelector('#depth-chart-guide');
  guide.setAttribute('x1', position);
  guide.setAttribute('x2', position);
  chartDepth.textContent = chartNumber(depth, 1) + ' ' + depthUnit;
  depthChartSlider.setAttribute('aria-valuetext', chartDepth.textContent);

  if (kind === 'envelope') {
    const highest = updateCurveSelection(activeDepthChart, depth, position);
    guide.setAttribute('y1', highest);
    updateEnvelopeStatus(activeDepthChart, depth);
    return;
  }

  const dalton = kind === 'dalton';
  const value = dalton ? pressureAt(depth) : model.valueAt(depth);
  const marker = document.querySelector(dalton ? '#dalton-ambient-marker' : '#depth-chart-marker');
  marker.setAttribute('cx', position);
  marker.setAttribute('cy', y(value));
  guide.setAttribute('y1', y(value));
  if (dalton) {
    updateCurveSelection(activeDepthChart, depth, position);
    chartValue.textContent = chartNumber(value) + ' bar';
    chartValue.classList.remove('chart-within', 'chart-outside', 'chart-deco', 'chart-warning', 'chart-danger');
  } else {
    chartValue.textContent = chartNumber(value, model.kind === 'narcosis' ? 1 : 2) + ' ' + model.unit;
    colorChartReadout(chartValue, model, value);
  }
}

function showChartComposition(state) {
  const boxes = document.querySelector('#depth-chart-gas-values');
  boxes.replaceChildren();
  chartGases(state).forEach(({ label: name, fraction }) => {
    const gas = name.toLowerCase();
    const percentage = format(fraction * 100);
    const box = document.createElement('div');
    box.style.setProperty('--gas-color', 'var(--' + gas + ')');
    const label = document.createElement('span');
    label.textContent = name;
    const value = document.createElement('strong');
    value.textContent = percentage;
    const suffix = document.createElement('small');
    suffix.textContent = '%';
    value.append(suffix);
    box.append(label, value);
    boxes.append(box);
  });
}

const depthChartInformation = document.querySelector('#depth-chart-information');
let displayedChartButton = null;

function arrangeDepthChartDialog() {
  if (!displayedChartButton || !depthChartDialog.open) return;
  const kind = displayedChartButton.dataset.depthChart;
  const graphTitle = chartTitles[kind];
  const topic = kind === 'dalton' ? graphTitle : displayedChartButton.closest('.result')?.querySelector('.info-button')?.dataset.info;
  const combined = Boolean(topic);
  const chartColumn = depthChartDialog.querySelector('.depth-chart-column');
  if (mobileLayout.matches) chartColumn.after(depthChartInformation);
  else chartColumn.before(depthChartInformation);
  depthChartDialog.classList.toggle('combined-depth-chart', combined);
  depthChartDialog.classList.toggle('compact-calculation', combined);
  chartTitle.textContent = combined && !mobileLayout.matches ? topic : graphTitle;
  depthChartInformation.hidden = !combined;
  if (combined) {
    depthChartInformation.scrollTop = 0;
    loadInformation(topic, calculationState, depthChartInformation, depthChartDialog);
  }
}

mobileLayout.addEventListener('change', arrangeDepthChartDialog);

function openDepthChart(button) {
  if (depthChartDialog.open) return;
  const kind = button.dataset.depthChart;
  const state = kind !== 'dalton' && calculationState?.outOfRange ? null : calculationState;
  displayedChartButton = button;
  chartTitle.textContent = chartTitles[kind];
  depthChartDialog.classList.toggle('envelope-chart', kind === 'envelope');
  depthChartDialog.classList.toggle('dalton-chart', kind === 'dalton');
  activeDepthChart = null;
  let drawn = false;
  if (state) {
    showChartComposition(state);
    const selected = {
      minimum: state.depths?.minimum, maximum: state.depths?.maximum,
      'narcosis-maximum': state.narcosisDepth, 'density-maximum': state.densityDepth,
    }[button.dataset.chartResult];
    drawn = state.realGas && !state.realGasResult && ['density', 'envelope'].includes(kind) ? false
      : kind === 'dalton' ? drawGasPressureChart(state)
      : kind === 'envelope' ? drawEnvelopeChart(state) : drawDepthChart(chartModel(kind, state), state, selected);
  }
  document.querySelector('#depth-chart-content').hidden = !drawn;
  document.querySelector('#depth-chart-empty').hidden = drawn;
  if (drawn && button.title) {
    chartNote.textContent = ('Calculated depth: ' + button.title + '. ' + chartNote.textContent).trim();
    chartNote.hidden = false;
  }
  depthChartDialog.showModal();
  depthChartDialog.scrollTop = 0;
  arrangeDepthChartDialog();
}

document.querySelectorAll('[data-depth-chart]').forEach((button) => {
  button.addEventListener('click', () => openDepthChart(button));
});
depthChartSlider.addEventListener('input', updateDepthChartSelection);
function selectChartDepth(event) {
  if (!activeDepthChart) return;
  const matrix = depthChartPlot.getScreenCTM();
  if (!matrix) return;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  const fraction = Math.max(0, Math.min(1, (point.x - depthChartBounds.left) / (depthChartBounds.right - depthChartBounds.left)));
  depthChartSlider.value = String(fraction * activeDepthChart.maximum);
  updateDepthChartSelection();
}
depthChartPlot.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  if (event.pointerType === 'mouse') event.preventDefault();
  depthChartPlot.setPointerCapture(event.pointerId);
  selectChartDepth(event);
});
depthChartPlot.addEventListener('pointermove', (event) => {
  if (depthChartPlot.hasPointerCapture(event.pointerId)) selectChartDepth(event);
});
