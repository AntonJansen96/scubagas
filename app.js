const oxygenInput = document.querySelector('#oxygen');
const nitrogenInput = document.querySelector('#nitrogen');
const message = document.querySelector('#message');
const minimum = document.querySelector('#minimum');
const maximum = document.querySelector('#maximum');
const tank = document.querySelector('.tank');
const nitrogen = document.querySelector('.gas.nitrogen');
const oxygen = document.querySelector('.gas.oxygen');
const tankOxygen = document.querySelector('#tank-oxygen');
const tankNitrogen = document.querySelector('#tank-nitrogen');

let scale = 100;
let oxygenFraction = 0.21;

const format = (value) => Number(value.toFixed(8)).toString();

function operatingDepths(fraction) {
  if (fraction <= 0) return null;
  return {
    minimum: Math.max(0, Math.ceil((0.16 / fraction - 1) * 100 - 1e-9) / 10),
    maximum: Math.max(0, Math.floor((1.4 / fraction - 1) * 100 + 1e-9) / 10),
  };
}

function showDepth(output, depth) {
  output.textContent = depth === null ? '—' : format(depth);
  if (depth !== null) {
    const unit = document.createElement('span');
    unit.textContent = ' m';
    output.append(unit);
  }
}

function render() {
  const oxygenPercent = oxygenFraction * 100;
  const nitrogenPercent = (1 - oxygenFraction) * 100;
  oxygen.style.flexBasis = oxygenPercent + '%';
  nitrogen.style.flexBasis = nitrogenPercent + '%';
  tankOxygen.textContent = format(oxygenPercent) + '%';
  tankNitrogen.textContent = format(nitrogenPercent) + '%';
  tankOxygen.hidden = oxygenPercent < 9;
  tankNitrogen.hidden = nitrogenPercent < 9;
  tank.setAttribute('aria-label', 'Tank containing ' + tankOxygen.textContent + ' oxygen and ' + tankNitrogen.textContent + ' nitrogen');

  const depths = operatingDepths(oxygenFraction);
  showDepth(minimum, depths?.minimum ?? null);
  showDepth(maximum, depths?.maximum ?? null);
  message.classList.toggle('error', !depths);
  message.textContent = depths ? 'Changing either gas adjusts the other.' : 'No breathing depth exists without oxygen.';
}

function update(event) {
  const input = event.target;
  const value = input.valueAsNumber;
  const complement = input === oxygenInput ? nitrogenInput : oxygenInput;
  if (!Number.isFinite(value) || value < 0 || value > scale) {
    complement.value = '';
    message.classList.add('error');
    message.textContent = 'Enter a value between 0 and ' + scale + '.';
    showDepth(minimum, null);
    showDepth(maximum, null);
    tank.style.visibility = 'hidden';
    return;
  }
  oxygenFraction = input === oxygenInput ? value / scale : (scale - value) / scale;
  complement.value = format(scale - value);
  tank.style.visibility = '';
  render();
}

oxygenInput.addEventListener('input', update);
nitrogenInput.addEventListener('input', update);

document.querySelectorAll('input[name="units"]').forEach((input) => {
  input.addEventListener('change', () => {
    scale = input.value === 'percent' ? 100 : 1;
    oxygenInput.max = scale;
    nitrogenInput.max = scale;
    oxygenInput.value = format(oxygenFraction * scale);
    nitrogenInput.value = format((1 - oxygenFraction) * scale);
    tank.style.visibility = '';
    render();
  });
});

render();
