const inputs = {
  oxygen: document.querySelector('#oxygen'),
  nitrogen: document.querySelector('#nitrogen'),
  helium: document.querySelector('#helium'),
};
const message = document.querySelector('#message');
const minimum = document.querySelector('#minimum');
const maximum = document.querySelector('#maximum');
const tank = document.querySelector('.tank');
const altitudeInput = document.querySelector('#altitude');
const surfacePressureOutput = document.querySelector('#surface-pressure');

let scale = 100;
let imperial = false;
let freshWater = false;

const format = (value) => Number(value.toFixed(8)).toString();

function depthPerAtmosphere() {
  const feet = freshWater ? 34 : 33;
  return imperial ? feet : feet * 0.3048;
}

function surfacePressure() {
  const altitude = altitudeInput.valueAsNumber;
  if (!Number.isFinite(altitude) || !altitudeInput.validity.valid) return null;
  return Math.pow(1 - 0.0065 * altitude / 288.15, 5.25588);
}

function operatingDepths(fraction, pressure) {
  if (fraction <= 0 || pressure === null) return null;
  const factor = depthPerAtmosphere() * 10;
  return {
    minimum: Math.max(0, Math.ceil((0.16 / fraction - pressure) * factor - 1e-9) / 10),
    maximum: Math.max(0, Math.floor((1.4 / fraction - pressure) * factor + 1e-9) / 10),
  };
}

function showDepth(output, depth) {
  output.textContent = depth === null ? '—' : format(depth);
  if (depth !== null) {
    const unit = document.createElement('span');
    unit.textContent = imperial ? ' ft' : ' m';
    output.append(unit);
  }
}

function render() {
  const values = Object.values(inputs).map((input) => input.valueAsNumber);
  const valid = values.every((value) => Number.isFinite(value) && value >= 0 && value <= scale)
    && Math.abs(values.reduce((sum, value) => sum + value, 0) - scale) < 1e-7;
  tank.style.visibility = valid ? '' : 'hidden';

  const pressure = surfacePressure();
  surfacePressureOutput.classList.toggle('error', pressure === null);
  surfacePressureOutput.textContent = pressure === null
    ? 'Enter an altitude from −500 to 11,000 m.'
    : 'Surface pressure: ' + Number(pressure.toFixed(3)) + ' ATA';
  const depths = valid ? operatingDepths(values[0] / scale, pressure) : null;
  showDepth(minimum, depths?.minimum ?? null);
  showDepth(maximum, depths?.maximum ?? null);
  message.classList.toggle('error', !valid || values[0] === 0);

  if (!valid) {
    message.textContent = 'Gas amounts must be between 0 and ' + scale + ' and total ' + scale + '.';
    return;
  }

  const labels = [];
  Object.entries(inputs).forEach(([gas, input]) => {
    const percent = input.valueAsNumber / scale * 100;
    const label = document.querySelector('#tank-' + gas);
    document.querySelector('.gas.' + gas).style.flexBasis = percent + '%';
    label.textContent = format(percent) + '%';
    label.hidden = percent < 9;
    labels.push(label.textContent + ' ' + gas);
  });
  tank.setAttribute('aria-label', 'Tank containing ' + labels.join(', '));

  message.textContent = values[0] > 0
    ? 'Changing oxygen or helium adjusts nitrogen. Changing nitrogen adjusts oxygen.'
    : 'No breathing depth exists without oxygen.';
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
altitudeInput.addEventListener('input', render);

document.querySelectorAll('input[name="input-units"]').forEach((input) => {
  input.addEventListener('change', () => {
    const newScale = input.value === 'percent' ? 100 : 1;
    Object.values(inputs).forEach((gas) => {
      gas.max = newScale;
      if (Number.isFinite(gas.valueAsNumber)) {
        gas.value = format(gas.valueAsNumber / scale * newScale);
      }
    });
    scale = newScale;
    render();
  });
});

document.querySelectorAll('input[name="depth-units"]').forEach((input) => {
  input.addEventListener('change', () => {
    imperial = input.value === 'imperial';
    render();
  });
});

document.querySelectorAll('input[name="water"]').forEach((input) => {
  input.addEventListener('change', () => {
    freshWater = input.value === 'fresh';
    render();
  });
});

render();

const informationDialog = document.querySelector('#information');
const informationTitle = document.querySelector('#information-title');
const informationContent = document.querySelector('#information-content');
let informationRequest = 0;

document.querySelectorAll('.info-button').forEach((button) => {
  button.addEventListener('click', async () => {
    const topic = button.dataset.info;
    const request = ++informationRequest;
    informationTitle.textContent = topic;
    informationContent.textContent = 'Loading information…';
    informationDialog.showModal();

    try {
      const response = await fetch('information.txt', { cache: 'no-store' });
      if (!response.ok) throw new Error('Information unavailable');
      const text = await response.text();
      const section = text.split(/^## /m).find((part) => part.split(/\r?\n/, 1)[0] === topic);
      if (!section) throw new Error('Topic unavailable');
      if (request !== informationRequest || !informationDialog.open) return;

      const body = section.slice(topic.length).trim();
      informationContent.replaceChildren();
      body.split(/\r?\n\s*\r?\n/).forEach((block) => {
        const paragraph = document.createElement('p');
        if (/^https?:\/\/[^\s]+$/.test(block)) {
          const link = document.createElement('a');
          link.href = block;
          link.textContent = block;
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
    } catch (error) {
      if (request === informationRequest && informationDialog.open) {
        informationContent.textContent = 'Information could not be loaded. Check information.txt and try again.';
      }
    }
  });
});
