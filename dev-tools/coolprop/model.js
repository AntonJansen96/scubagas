(() => {
  const token = document.querySelector('meta[name="scubagas-dev-token"]')?.content;
  if (!token || location.origin !== 'http://127.0.0.1:8000') return;

  const selector = document.createElement('div');
  selector.className = 'coolprop-selector';
  selector.innerHTML = `
    <span class="coolprop-model-heading"><span id="coolprop-model-label">Gas model</span><button type="button" class="info-button" data-info="Gas model" aria-label="Information about Gas model" aria-haspopup="dialog" aria-controls="information">i</button></span>
    <fieldset class="units" aria-labelledby="coolprop-model-label">
      <label><input type="radio" name="coolprop-model" value="ideal" checked><span>Ideal gas</span></label>
      <label><input type="radio" name="coolprop-model" value="coolprop"><span>Real gas</span></label>
    </fieldset>
  `;
  parametersForm.querySelector('#parameter-gas-temperature').closest('.parameter-group').append(selector);
  const infoButton = selector.querySelector('.info-button');
  infoButton.addEventListener('click', () => openInformation(infoButton));

  const preview = document.createElement('section');
  preview.id = 'coolprop-preview';
  preview.setAttribute('role', 'status');
  preview.hidden = true;
  const envelope = document.querySelector('.safe-envelope');
  const placePreview = () => envelope.before(preview);
  placePreview();
  mobileLayout.addEventListener('change', placePreview);

  let appliedModel = 'ideal';
  let requestKey = null;
  let controller;
  let timer;
  let cachedResult = null;
  let errorMessage = '';

  function clearRequest() {
    clearTimeout(timer);
    controller?.abort();
    requestKey = null;
    cachedResult = null;
    errorMessage = '';
  }

  function requestDensityModel(state) {
    const [oxygen, nitrogen, helium, hydrogen] = state.fractions;
    const request = {
      temperature_k: state.parameters.gasTemperature + 273.15,
      mole_fractions: { oxygen, nitrogen, helium, hydrogen },
      surface_pressure_pa: state.pressure * 100000,
      density_limit_kg_m3: state.densityLimit,
    };
    const key = JSON.stringify(request);
    if (key === requestKey) return cachedResult;
    clearRequest();
    requestKey = key;
    const requestController = new AbortController();
    controller = requestController;
    timer = setTimeout(async () => {
      try {
        const response = await fetch('/__dev/coolprop-density', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Scubagas-Dev-Token': token },
          body: JSON.stringify(request),
          signal: requestController.signal,
        });
        const result = await response.json();
        if (requestController !== controller || requestController.signal.aborted) return;
        if (!response.ok) throw new Error(result.error || 'CoolProp request failed.');
        cachedResult = result;
      } catch (error) {
        if (requestController !== controller || requestController.signal.aborted) return;
        errorMessage = error.message;
      }
      render();
    }, 120);
    return null;
  }

  function updateNote(state) {
    selector.hidden = !technical;
    preview.hidden = !technical || appliedModel !== 'coolprop';
    if (preview.hidden || !state || !Number.isFinite(state.densityLimit)) {
      clearRequest();
      preview.textContent = 'Experimental CoolProp model · Enter valid gas and density settings.';
      return;
    }
    const result = state.realGasResult;
    if (result) {
      const link = document.createElement('a');
      link.href = 'https://coolprop.org/';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = `CoolProp ${result.coolprop_version} ${result.backend}`;
      preview.replaceChildren('Real gas density calculated using ', link, ` (T = ${state.parameters.gasTemperature} °C)`);
    } else if (errorMessage) {
      preview.textContent = `Experimental CoolProp model · ${errorMessage}`;
    } else {
      preview.textContent = 'Experimental · Calculating gas density with CoolProp…';
      densityMaximum.textContent = 'Calculating…';
      safeEnvelopeOutput.textContent = 'Calculating…';
    }
  }

  document.querySelector('#open-parameters').addEventListener('click', () => {
    parametersForm.elements['coolprop-model'].value = appliedModel;
  });
  parametersForm.addEventListener('submit', () => {
    if (parametersDialog.open || !technical) return;
    appliedModel = parametersForm.elements['coolprop-model'].value;
    clearRequest();
    localDensityProvider = appliedModel === 'coolprop' ? requestDensityModel : null;
    render();
  });
  document.addEventListener('scubagas:calculated', event => updateNote(event.detail));
  updateNote(calculationState);
})();
