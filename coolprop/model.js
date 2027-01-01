(() => {
  const preview = document.createElement('section');
  preview.id = 'coolprop-preview';
  preview.setAttribute('role', 'status');
  preview.hidden = true;
  const envelope = document.querySelector('.safe-envelope');
  const placePreview = () => envelope.before(preview);
  placePreview();
  mobileLayout.addEventListener('change', placePreview);

  let requestKey = null;
  let worker;
  let workerRequestId = null;
  let requestId = 0;
  let timer;
  let cachedResult = null;
  let errorMessage = '';

  function clearRequest() {
    clearTimeout(timer);
    requestId++;
    requestKey = null;
    cachedResult = null;
    errorMessage = '';
  }

  function getWorker() {
    if (worker) return worker;
    const currentWorker = new Worker(new URL('coolprop/worker.js?v=2', document.baseURI), { type: 'module' });
    currentWorker.onmessage = ({ data }) => {
      if (worker !== currentWorker || data.id !== requestId) return;
      cachedResult = data.result ?? null;
      errorMessage = data.error ?? '';
      render();
    };
    currentWorker.onerror = () => {
      if (worker !== currentWorker) return;
      currentWorker.terminate();
      worker = null;
      if (workerRequestId !== requestId) return;
      errorMessage = 'Could not load CoolProp. Reapply the gas model to retry.';
      render();
    };
    workerRequestId = null;
    worker = currentWorker;
    return worker;
  }

  function preloadCoolProp() {
    if (worker) return;
    try {
      getWorker().postMessage({ type: 'preload' });
    } catch {
      // Background initialization is optional; the real gas request can retry.
    }
  }

  function schedulePreload() {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(preloadCoolProp, { timeout: 1000 });
    } else {
      setTimeout(preloadCoolProp, 0);
    }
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
    const id = requestId;
    timer = setTimeout(() => {
      try {
        const currentWorker = getWorker();
        workerRequestId = id;
        currentWorker.postMessage({ id, request });
      } catch (error) {
        errorMessage = error.message;
        render();
      }
    }, 120);
    return null;
  }

  function updateNote(state) {
    preview.hidden = !technical || technicalParameters.gasModel !== 'coolprop';
    if (preview.hidden || !state || !Number.isFinite(state.densityLimit)) {
      clearRequest();
      preview.textContent = 'CoolProp model · Enter valid gas and density settings.';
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
      preview.textContent = `CoolProp model · ${errorMessage}`;
    } else {
      preview.textContent = 'Calculating gas density with CoolProp…';
      densityMaximum.textContent = 'Calculating…';
      safeEnvelopeOutput.textContent = 'Calculating…';
    }
  }

  parametersForm.addEventListener('submit', () => {
    if (parametersDialog.open || !technical) return;
    if (errorMessage) {
      clearRequest();
      render();
    }
  });
  realGasDensityProvider = requestDensityModel;
  document.addEventListener('scubagas:calculated', event => updateNote(event.detail));
  render();
  if (document.readyState === 'complete') schedulePreload();
  else window.addEventListener('load', schedulePreload, { once: true });
})();
