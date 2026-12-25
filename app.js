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
const altitudeLabel = document.querySelector('#altitude-label');
const surfacePressureOutput = document.querySelector('#surface-pressure');

let scale = 100;
let imperial = false;
let altitudeMeters = altitudeInput.valueAsNumber;
const metersPerFoot = 0.3048;
let freshWater = false;
let technical = false;
const presets = document.querySelectorAll('.preset');

const format = (value) => Number(value.toFixed(8)).toString();

function depthPerAtmosphere() {
  const feet = freshWater ? 34 : 33;
  return imperial ? feet : feet * metersPerFoot;
}

function surfacePressure() {
  if (!Number.isFinite(altitudeMeters) || !altitudeInput.validity.valid) return null;
  return Math.pow(1 - 0.0065 * altitudeMeters / 288.15, 5.25588);
}

function operatingDepths(fraction, pressure) {
  if (fraction <= 0 || pressure === null) return null;
  const percent = fraction * 100;
  const depthIncrement = depthPerAtmosphere();
  const depthFactor = depthIncrement / percent;
  const surfaceOxygen = pressure * percent;
  const minimumDepth = (16 - surfaceOxygen) * depthFactor;
  const maximumDepth = (140 - surfaceOxygen) * depthFactor;
  const decoLimit = (160 - surfaceOxygen) * depthFactor;
  let decoTenths = Math.max(0, Math.ceil(decoLimit * 10) - 1);
  // Recheck the displayed depth when floating-point arithmetic lands on the strict limit.
  if (fraction * (pressure + decoTenths / 10 / depthIncrement) >= 1.6) {
    decoTenths = Math.max(0, decoTenths - 1);
  }
  return {
    minimum: Math.ceil(Math.max(0, minimumDepth) * 10) / 10,
    maximum: Math.floor(Math.max(0, maximumDepth) * 10) / 10,
    decoMaximum: decoTenths / 10,
  };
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
  const values = Object.values(inputs).map((input) => input.valueAsNumber);
  const valid = values.every((value) => Number.isFinite(value) && value >= 0 && value <= scale)
    && Math.abs(values.reduce((sum, value) => sum + value, 0) - scale) < 1e-7;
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
    : 'Surface pressure: ' + pressure.toFixed(2) + ' ATA';
  const depths = valid ? operatingDepths(values[0] / scale, pressure) : null;
  showDepth(minimum, depths?.minimum ?? null);
  showDepth(maximum, depths?.maximum ?? null);
  showDepth(decoMaximum, depths?.decoMaximum ?? null, true);
  decoDepth.hidden = !technical || !valid || values[0] / scale <= 0.4;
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
    message.textContent += ' Fractions equal partial pressures at 1 ATA.';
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
document.querySelectorAll('.gas-stepper button').forEach((button) => {
  button.addEventListener('click', () => {
    const input = button.closest('.number-field').querySelector('input');
    if (input.disabled) return;
    if (button.dataset.step === 'up') {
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
    altitudeLabel.textContent = 'Altitude (' + unit + ')';
    altitudeInput.min = format(-500 / altitudeFactor);
    altitudeInput.max = format(11000 / altitudeFactor);
    altitudeInput.value = Number.isFinite(altitudeMeters) ? format(altitudeMeters / altitudeFactor) : '';
    render();
  });
});

document.querySelectorAll('input[name="water"]').forEach((input) => {
  input.addEventListener('change', () => {
    freshWater = input.value === 'fresh';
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
    document.querySelectorAll('#helium-field .gas-stepper button').forEach((button) => {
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
const closeInformationButton = document.querySelector('.close-button');
let activeInfoButton = null;
let informationRequest = 0;
let hideTimer;

function positionInformation() {
  if (!activeInfoButton) return;
  const anchor = activeInfoButton.getBoundingClientRect();
  if (anchor.bottom < 0 || anchor.top > window.innerHeight) {
    closeInformation();
    return;
  }
  const gap = 6;
  const margin = 12;
  const below = window.innerHeight - anchor.bottom - gap - margin;
  const above = anchor.top - gap - margin;
  const opensBelow = below >= 260 || below >= above;
  informationPanel.style.maxHeight = Math.max(100, opensBelow ? below : above) + 'px';
  const width = informationPanel.offsetWidth;
  informationPanel.style.left = Math.max(margin, Math.min(anchor.left, window.innerWidth - width - margin)) + 'px';
  informationPanel.style.top = (opensBelow ? anchor.bottom + gap : Math.max(margin, anchor.top - gap - informationPanel.offsetHeight)) + 'px';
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
