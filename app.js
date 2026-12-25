const inputs = {
  oxygen: document.querySelector('#oxygen'),
  nitrogen: document.querySelector('#nitrogen'),
  helium: document.querySelector('#helium'),
};
const message = document.querySelector('#message');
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
const endAtModOutput = document.querySelector('#end-at-mod');
const densityLimitInput = document.querySelector('#max-gas-density');
const densityMaximum = document.querySelector('#density-maximum');
const densityAtModOutput = document.querySelector('#density-at-mod');
const safeEnvelopeOutput = document.querySelector('#safe-envelope');
const envelopeGasCode = document.querySelector('#envelope-gas-code');
const parametersDialog = document.querySelector('#parameters-dialog');
const parametersForm = document.querySelector('#parameters-form');
const parameterNumbers = Array.from(parametersForm.querySelectorAll('input[type="number"]'));
const oxygenNarcoticInput = parametersForm.elements.oxygenNarcotic;
const minimumPpo2Label = document.querySelector('#minimum-ppo2-label');
const maximumPpo2Label = document.querySelector('#maximum-ppo2-label');
const decoPpo2Label = document.querySelector('#deco-ppo2-label');

function readParameters() {
  return {
    ...Object.fromEntries(parameterNumbers.map((input) => [input.name, input.valueAsNumber])),
    oxygenNarcotic: oxygenNarcoticInput.checked,
  };
}

const defaultParameters = readParameters();
let technicalParameters = { ...defaultParameters };

function clearParameterErrors() {
  parameterNumbers.forEach((input) => input.setCustomValidity(''));
}

document.querySelector('#open-parameters').addEventListener('click', () => {
  parameterNumbers.forEach((input) => { input.value = technicalParameters[input.name]; });
  oxygenNarcoticInput.checked = technicalParameters.oxygenNarcotic;
  clearParameterErrors();
  parametersDialog.showModal();
});
document.querySelector('#close-parameters').addEventListener('click', () => parametersDialog.close());
parametersForm.addEventListener('input', clearParameterErrors);
parametersForm.addEventListener('reset', clearParameterErrors);
parametersForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const next = readParameters();
  if (next.minPpo2 > next.maxPpo2) {
    parametersForm.elements.minPpo2.setCustomValidity('Minimum ppO₂ must not exceed working ppO₂.');
  }
  if (next.maxPpo2 > next.decoPpo2) {
    parametersForm.elements.decoPpo2.setCustomValidity('Deco ppO₂ must be at least working ppO₂.');
  }
  if (!parametersForm.reportValidity()) return;
  technicalParameters = next;
  parametersDialog.close();
  render();
});

let scale = 100;
let imperial = false;
let altitudeMeters = altitudeInput.valueAsNumber;
let endMeters = endInput.valueAsNumber;
const metersPerFoot = 0.3048;
let waterType = document.querySelector('input[name="water"]:checked').value;
let technical = false;
const presets = document.querySelectorAll('.preset');

const format = (value) => Number(value.toFixed(8)).toString();

endInput.addEventListener('input', () => {
  endMeters = endInput.valueAsNumber * (imperial ? metersPerFoot : 1);
  render();
});

function depthPerBar() {
  const meters = {
    en13319: 10,
    salt: 33 * metersPerFoot / 1.01325,
    fresh: 34 * metersPerFoot / 1.01325,
  }[waterType];
  return imperial ? meters / metersPerFoot : meters;
}

function surfacePressure() {
  if (!Number.isFinite(altitudeMeters) || !altitudeInput.validity.valid) return null;
  if (altitudeMeters === 0) return 1;
  return Math.min(1, 1.01325 * Math.pow(1 - 0.0065 * altitudeMeters / 288.15, 5.25588));
}

function operatingDepths(fraction, pressure, parameters) {
  if (fraction <= 0 || pressure === null) return null;
  const percent = fraction * 100;
  const depthIncrement = depthPerBar();
  const depthFactor = depthIncrement / percent;
  const surfaceOxygen = pressure * percent;
  const minimumDepth = (parameters.minPpo2 * 100 - surfaceOxygen) * depthFactor;
  const maximumDepth = (parameters.maxPpo2 * 100 - surfaceOxygen) * depthFactor;
  const decoLimit = (parameters.decoPpo2 * 100 - surfaceOxygen) * depthFactor;
  // Correct floating-point noise around exact tenths before directional rounding.
  const roundDepth = (depth, up = false) => {
    const tenths = depth * 10;
    const tolerance = 4 * Number.EPSILON * Math.max(1, Math.abs(tenths));
    if (!Number.isFinite(tenths) || tenths < -tolerance) return null;
    return Math.max(0, up ? Math.ceil(tenths - tolerance) : Math.floor(tenths + tolerance)) / 10;
  };
  return {
    minimum: roundDepth(Math.max(0, minimumDepth), true),
    maximum: roundDepth(maximumDepth),
    decoMaximum: roundDepth(decoLimit),
  };
}

function gasDensityPerBar(oxygen, nitrogen, helium, parameters) {
  // BS 8547 reference densities at 0°C and 1 bar, in g/L.
  return oxygen * parameters.oxygenDensity + nitrogen * parameters.nitrogenDensity + helium * parameters.heliumDensity;
}

function densityOperatingDepth(densityPerBar, limit, surface) {
  if (surface === null || !Number.isFinite(limit) || limit < densityPerBar * surface) return null;
  const depth = depthPerBar() * (limit / densityPerBar - surface);
  const roundedDepth = Math.floor(depth * 10) / 10;
  return Number.isFinite(roundedDepth) ? roundedDepth : null;
}

function narcosisOperatingDepth(narcoticFraction, airNarcoticFraction, end, surface) {
  if (surface === null || !Number.isFinite(end) || end < 0) return null;
  // Reference END to air at sea level using EN13319.
  const narcoticLimit = airNarcoticFraction * (1 + end / 10);
  if (narcoticFraction === 0) return Infinity;
  const depth = depthPerBar() * (narcoticLimit / narcoticFraction - surface);
  if (!Number.isFinite(depth) || depth < 0) return null;
  return Math.floor(depth * 10) / 10;
}

function safeEnvelope(depths, narcosisDepth, densityDepth) {
  if (depths === null) return '—';
  if (depths.minimum === null || depths.maximum === null || narcosisDepth === null || densityDepth === null) return 'No depth range';
  const maximumDepth = Math.min(depths.maximum, narcosisDepth, densityDepth);
  if (maximumDepth < depths.minimum) return 'No depth range';
  return depths.minimum.toFixed(1) + ' – ' + maximumDepth.toFixed(1) + (imperial ? ' ft' : ' m');
}

function showDepth(output, depth, deco = false) {
  output.textContent = depth === null ? '—' : depth.toFixed(1);
  if (depth !== null) {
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

function render() {
  const parameters = technical ? technicalParameters : defaultParameters;
  const values = Object.values(inputs).map((input) => input.valueAsNumber);
  const valid = values.every((value) => Number.isFinite(value) && value >= 0 && value <= scale)
    && Math.abs(values.reduce((sum, value) => sum + value, 0) - scale) < 1e-7;
  const oxygenPercent = format(values[0] / scale * 100);
  const heliumPercent = format(values[2] / scale * 100);
  const gasCode = values[2] === 0
    ? 'EAN' + oxygenPercent
    : (values[1] === 0 ? 'Heliox ' : 'Trimix ') + oxygenPercent + '/' + heliumPercent;
  const gasGroup = values[2] === 0
    ? (oxygenPercent === '21' ? 'air-group' : 'nitrox-group')
    : (values[1] === 0 ? 'heliox-group' : 'trimix-group');
  envelopeGasCode.textContent = valid ? gasCode : '';
  envelopeGasCode.className = 'gas-code ' + gasGroup;
  envelopeGasCode.hidden = !valid;
  tank.style.visibility = valid ? '' : 'hidden';

  presets.forEach((preset) => {
    const matches = valid
      && Math.abs(values[0] / scale * 100 - Number(preset.dataset.oxygen)) < 1e-7
      && Math.abs(values[2] / scale * 100 - Number(preset.dataset.helium)) < 1e-7;
    preset.setAttribute('aria-pressed', String(matches));
  });

  const pressure = surfacePressure();
  surfacePressureOutput.classList.toggle('error', pressure === null);
  const altitudeUnit = imperial ? 'ft' : 'm';
  const displayLimit = (value) => Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 });
  surfacePressureOutput.textContent = pressure === null
    ? 'Enter an altitude from ' + displayLimit(altitudeInput.min) + ' to ' + displayLimit(altitudeInput.max) + ' ' + altitudeUnit + '.'
    : 'Surface: ' + pressure.toFixed(2) + ' bar';
  minimumPpo2Label.textContent = 'ppO₂ ≥ ' + format(parameters.minPpo2) + ' bar';
  maximumPpo2Label.textContent = 'ppO₂ ≤ ' + format(parameters.maxPpo2) + ' bar';
  decoPpo2Label.textContent = 'ppO₂ ≤ ' + format(parameters.decoPpo2) + ' bar';
  const depths = valid ? operatingDepths(values[0] / scale, pressure, parameters) : null;
  showDepth(minimum, depths?.minimum ?? null);
  showDepth(maximum, depths?.maximum ?? null);
  showDepth(decoMaximum, depths?.decoMaximum ?? null, true);
  const narcoticFraction = (values[1] + (parameters.oxygenNarcotic ? values[0] : 0)) / scale;
  const airNarcoticFraction = parameters.oxygenNarcotic ? 1 : 0.79;
  const narcosisDepth = valid && endInput.validity.valid
    ? narcosisOperatingDepth(narcoticFraction, airNarcoticFraction, endMeters, pressure)
    : null;
  if (narcosisDepth === Infinity) {
    narcosisMaximum.textContent = 'No limit';
  } else {
    showDepth(narcosisMaximum, narcosisDepth);
  }
  const pressureAtMod = depths?.maximum == null ? null : pressure + depths.maximum / depthPerBar();
  const endAtModMeters = pressureAtMod === null ? null : Math.max(0, 10 * (narcoticFraction * pressureAtMod / airNarcoticFraction - 1));
  const endStatus = Number.isFinite(endAtModMeters) && endInput.validity.valid && Number.isFinite(endMeters)
    ? (endAtModMeters <= endMeters ? ' ✅' : ' ⚠️')
    : '';
  const endAtMod = Number.isFinite(endAtModMeters) ? (endAtModMeters / (imperial ? metersPerFoot : 1)).toFixed(1) : '—';
  endAtModOutput.textContent = endAtMod + (imperial ? ' ft' : ' m') + ' END at MOD' + endStatus;
  const mixtureDensity = valid ? gasDensityPerBar(...values.map((value) => value / scale), parameters) : null;
  const densityLimit = densityLimitInput.validity.valid ? densityLimitInput.valueAsNumber : NaN;
  const densityDepth = mixtureDensity === null ? null : densityOperatingDepth(mixtureDensity, densityLimit, pressure);
  showDepth(densityMaximum, densityDepth);
  const densityAtMod = pressureAtMod === null ? null : mixtureDensity * pressureAtMod;
  const densityStatus = Number.isFinite(densityAtMod) && Number.isFinite(densityLimit)
    ? (densityAtMod <= densityLimit ? ' ✅' : ' ⚠️')
    : '';
  densityAtModOutput.textContent = (Number.isFinite(densityAtMod) ? densityAtMod.toFixed(2) : '—') + ' g/L at MOD' + densityStatus;
  const envelopeLimitsValid = Number.isFinite(densityLimit) && endInput.validity.valid && Number.isFinite(endMeters);
  safeEnvelopeOutput.textContent = envelopeLimitsValid
    ? safeEnvelope(depths, narcosisDepth, densityDepth)
    : '—';
  decoDepth.hidden = !technical || !valid || values[0] / scale * 100 <= parameters.decoThreshold;
  if (!decoDepth.hidden && envelopeLimitsValid && depths?.decoMaximum != null && depths.minimum !== null && narcosisDepth !== null && densityDepth !== null) {
    const decoEnvelopeMaximum = Math.min(depths.decoMaximum, narcosisDepth, densityDepth);
    if (decoEnvelopeMaximum >= depths.minimum) {
      const decoEnvelope = document.createElement('span');
      decoEnvelope.className = 'deco-depth';
      decoEnvelope.textContent = ' (' + decoEnvelopeMaximum.toFixed(1) + (imperial ? ' ft' : ' m') + ')';
      safeEnvelopeOutput.append(decoEnvelope);
    }
  }
  message.classList.toggle('error', !valid || values[0] === 0);

  if (!valid) {
    message.textContent = 'Gas amounts must be between 0 and ' + scale + ' and total ' + scale + '.';
    return;
  }

  const labels = [];
  const callouts = [];
  let layerStart = 0;
  ['nitrogen', 'helium', 'oxygen'].forEach((gas) => {
    const percent = inputs[gas].valueAsNumber / scale * 100;
    const label = document.querySelector('#tank-' + gas);
    document.querySelector('.gas.' + gas).style.flexBasis = percent + '%';
    label.textContent = format(percent) + '%';
    const useCallout = percent > 0 && (gas === 'oxygen' ? percent <= 11 : percent < 9);
    label.hidden = percent === 0 || useCallout;
    if (useCallout) {
      callouts.push({ gas, percent, position: Math.max(4, Math.min(94, layerStart + percent / 2)) });
    }
    layerStart += percent;
    labels.push(label.textContent + ' ' + gas);
  });
  // Space adjacent small-gas labels so their badges never overlap.
  for (let index = 1; index < callouts.length; index++) {
    callouts[index].position = Math.max(callouts[index].position, callouts[index - 1].position + 8);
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

  message.textContent = values[0] > 0
    ? 'Changing oxygen adjusts nitrogen. Changing nitrogen adjusts oxygen.'
    : 'No breathing depth exists without oxygen.';
  if (!technical && scale === 1 && values[0] > 0) {
    message.textContent += ' Fractions equal partial pressures in bar at 1 bar ambient pressure.';
  }
}

function update(event) {
  const input = event.target;
  const complement = input === inputs.nitrogen ? inputs.oxygen : inputs.nitrogen;
  const fixed = input === inputs.helium ? inputs.oxygen : inputs.helium;
  const value = input.valueAsNumber;
  const remaining = scale - value - fixed.valueAsNumber;
  complement.value = Number.isFinite(remaining) && remaining >= -1e-10
    && value >= 0 && value <= scale
    ? format(Math.max(0, remaining))
    : '';
  render();
}

Object.values(inputs).forEach((input) => input.addEventListener('input', update));
densityLimitInput.addEventListener('input', render);
document.querySelectorAll('.number-stepper button').forEach((button) => {
  button.addEventListener('click', () => {
    const input = button.closest('.number-field').querySelector('input');
    if (input.disabled) return;
    if (input.dataset.increment) {
      const direction = button.dataset.step === 'up' ? 1 : -1;
      const value = Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : 0;
      const next = value + direction * Number(input.dataset.increment);
      const min = input.min === '' ? -Infinity : Number(input.min);
      const max = input.max === '' ? Infinity : Number(input.max);
      input.value = format(Math.max(min, Math.min(max, next)));
    } else if (button.dataset.step === 'up') {
      input.stepUp();
    } else {
      input.stepDown();
    }
    input.dispatchEvent(new Event('input'));
  });
});
altitudeInput.addEventListener('input', () => {
  altitudeMeters = altitudeInput.valueAsNumber * (imperial ? metersPerFoot : 1);
  render();
});

document.querySelectorAll('input[name="input-units"]').forEach((input) => {
  input.addEventListener('change', () => {
    const newScale = input.value === 'percent' ? 100 : 1;
    Object.values(inputs).forEach((gas) => {
      gas.max = newScale;
      gas.step = newScale === 100 ? 1 : 0.01;
      if (Number.isFinite(gas.valueAsNumber)) {
        gas.value = format(gas.valueAsNumber / scale * newScale);
      }
    });
    scale = newScale;
    document.querySelectorAll('.percent-suffix').forEach((suffix) => { suffix.hidden = scale !== 100; });
    document.querySelectorAll('.fraction-suffix').forEach((suffix) => { suffix.hidden = scale !== 1; });
    render();
  });
});

document.querySelectorAll('input[name="depth-units"]').forEach((input) => {
  input.addEventListener('change', () => {
    imperial = input.value === 'imperial';
    const altitudeFactor = imperial ? metersPerFoot : 1;
    const unit = imperial ? 'ft' : 'm';
    altitudeInput.dataset.increment = imperial ? '300' : '100';
    altitudeUnitOutput.textContent = unit;
    endUnitOutput.textContent = unit;
    endInput.value = Number.isFinite(endMeters)
      ? format(imperial ? Math.round(endMeters / metersPerFoot) : endMeters)
      : '';
    altitudeInput.min = format(-500 / altitudeFactor);
    altitudeInput.max = format(11000 / altitudeFactor);
    altitudeInput.value = Number.isFinite(altitudeMeters) ? format(altitudeMeters / altitudeFactor) : '';
    render();
  });
});

document.querySelectorAll('input[name="water"]').forEach((input) => {
  input.addEventListener('change', () => {
    waterType = input.value;
    render();
  });
});

presets.forEach((preset) => {
  preset.addEventListener('click', () => {
    const oxygen = Number(preset.dataset.oxygen);
    const helium = Number(preset.dataset.helium);
    if (!technical && preset.closest('[data-technical]')) return;
    inputs.oxygen.value = format(oxygen / 100 * scale);
    inputs.helium.value = format(helium / 100 * scale);
    inputs.nitrogen.value = format((100 - oxygen - helium) / 100 * scale);
    render();
  });
});

document.querySelectorAll('input[name="dive-mode"]').forEach((input) => {
  input.addEventListener('change', () => {
    technical = input.value === 'technical';
    inputs.helium.disabled = !technical;
    document.querySelectorAll('#helium-field .number-stepper button').forEach((button) => {
      button.disabled = !technical;
    });
    document.querySelectorAll('[data-technical]').forEach((group) => {
      group.hidden = !technical;
    });
    if (!technical) {
      inputs.helium.value = '0';
      update({ target: inputs.oxygen });
    } else {
      render();
    }
  });
});

render();

const informationPanel = document.querySelector('#information');
const informationTitle = document.querySelector('#information-title');
const informationContent = document.querySelector('#information-content');
const closeInformationButton = informationPanel.querySelector('.close-button');
let activeInfoButton = null;
let informationRequest = 0;
let hideTimer;

function positionInformation() {
  if (!activeInfoButton) return;
  const anchor = activeInfoButton.getBoundingClientRect();
  if (!activeInfoButton.getClientRects().length || anchor.bottom < 0 || anchor.top > window.innerHeight) {
    closeInformation();
    return;
  }
  const gap = 6;
  const margin = 12;
  const viewportHeight = window.innerHeight;
  const viewportWidth = document.documentElement.clientWidth;
  const availableHeight = viewportHeight - 2 * margin;
  informationPanel.style.maxHeight = Math.max(0, availableHeight) + 'px';
  const width = informationPanel.offsetWidth;
  const height = informationPanel.offsetHeight;
  const below = window.innerHeight - anchor.bottom - gap - margin;
  const above = anchor.top - gap - margin;
  const right = viewportWidth - anchor.right - gap - margin;
  const left = anchor.left - gap - margin;
  let x = anchor.left;
  let y;

  if (height <= below) {
    y = anchor.bottom + gap;
  } else if (height <= above) {
    y = anchor.top - gap - height;
  } else if (width <= Math.max(right, left)) {
    x = right >= left ? anchor.right + gap : anchor.left - gap - width;
    y = anchor.top;
  } else {
    const opensBelow = below >= above;
    informationPanel.style.maxHeight = Math.min(availableHeight, Math.max(100, below, above)) + 'px';
    y = opensBelow ? anchor.bottom + gap : anchor.top - gap - informationPanel.offsetHeight;
  }

  informationPanel.style.left = Math.max(margin, Math.min(x, viewportWidth - width - margin)) + 'px';
  informationPanel.style.top = Math.max(margin, Math.min(y, viewportHeight - informationPanel.offsetHeight - margin)) + 'px';
}

function closeInformation(restoreFocus = false) {
  clearTimeout(hideTimer);
  if (!activeInfoButton) return;
  if (restoreFocus) activeInfoButton.focus();
  activeInfoButton.setAttribute('aria-expanded', 'false');
  activeInfoButton = null;
  informationPanel.hidden = true;
  informationRequest++;
}

function scheduleCloseInformation() {
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    if (!activeInfoButton) return;
    if (activeInfoButton.matches(':hover, :focus-visible') || informationPanel.matches(':hover')
        || informationPanel.contains(document.activeElement)) return;
    closeInformation();
  }, 250);
}

async function openInformation(button) {
  clearTimeout(hideTimer);
  if (activeInfoButton === button) return;
  if (activeInfoButton) activeInfoButton.setAttribute('aria-expanded', 'false');
  activeInfoButton = button;
  button.setAttribute('aria-expanded', 'true');
  const topic = button.dataset.info;
  const request = ++informationRequest;
  informationTitle.textContent = topic;
  informationContent.textContent = 'Loading information…';
  informationPanel.hidden = false;
  positionInformation();

  try {
    const response = await fetch('information.txt', { cache: 'no-store' });
    if (!response.ok) throw new Error('Information unavailable');
    const text = await response.text();
    const section = text.split(/^## /m).find((part) => part.split(/\r?\n/, 1)[0] === topic);
    if (!section) throw new Error('Topic unavailable');
    if (request !== informationRequest) return;

    const body = section.slice(topic.length).trim();
    informationContent.replaceChildren();
    body.split(/\r?\n\s*\r?\n/).forEach((block) => {
      const paragraph = document.createElement('p');
      const reference = block.match(/^\[([^\]]+)\]\((https?:\/\/[^\s]+)\)$/);
      if (reference) {
        const link = document.createElement('a');
        link.href = reference[2];
        link.textContent = reference[1];
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        paragraph.append(link);
      } else {
        paragraph.textContent = block;
      }
      informationContent.append(paragraph);
    });
    renderMathInElement(informationContent, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
      ],
      throwOnError: false,
    });
    positionInformation();
  } catch (error) {
    if (request === informationRequest) {
      informationContent.textContent = 'Information could not be loaded. Check information.txt and try again.';
      positionInformation();
    }
  }
}

document.querySelectorAll('.info-button').forEach((button) => {
  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') openInformation(button);
  });
  button.addEventListener('pointerleave', scheduleCloseInformation);
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) openInformation(button);
  });
  button.addEventListener('blur', scheduleCloseInformation);
  button.addEventListener('click', (event) => {
    openInformation(button);
    if (event.detail === 0) closeInformationButton.focus();
  });
});

informationPanel.addEventListener('pointerenter', () => clearTimeout(hideTimer));
informationPanel.addEventListener('pointerleave', scheduleCloseInformation);
informationPanel.addEventListener('focusin', () => clearTimeout(hideTimer));
informationPanel.addEventListener('focusout', scheduleCloseInformation);
closeInformationButton.addEventListener('click', () => closeInformation(true));
document.addEventListener('pointerdown', (event) => {
  if (activeInfoButton && !informationPanel.contains(event.target) && !event.target.closest('.info-button')) {
    closeInformation();
  }
});
document.addEventListener('keydown', (event) => {
  if (activeInfoButton && event.key === 'Escape') closeInformation(informationPanel.contains(document.activeElement));
});
window.addEventListener('resize', positionInformation);
window.addEventListener('scroll', positionInformation);

document.querySelectorAll('[data-footer-dialog]').forEach((button) => {
  const dialog = document.getElementById(button.dataset.footerDialog);
  button.addEventListener('click', () => {
    closeInformation();
    dialog.showModal();
  });
  dialog.querySelector('.close-button').addEventListener('click', () => dialog.close());
});
