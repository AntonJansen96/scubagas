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
  let optimizationId = 0;
  const pendingOptimizations = new Map();

  function clearRequest() {
    clearTimeout(timer);
    requestId++;
    requestKey = null;
    cachedResult = null;
    errorMessage = '';
  }

  function getWorker() {
    if (worker) return worker;
    const currentWorker = new Worker(new URL('coolprop/worker.js?v=3', document.baseURI), { type: 'module' });
    currentWorker.onmessage = ({ data }) => {
      if (worker !== currentWorker) return;
      if (data.type === 'optimize') {
        const pending = pendingOptimizations.get(data.id);
        if (!pending) return;
        pendingOptimizations.delete(data.id);
        if (data.error) pending.reject(new Error(data.error));
        else pending.resolve(data.result);
        return;
      }
      if (data.id !== requestId) return;
      cachedResult = data.result ?? null;
      errorMessage = data.error ?? '';
      render();
    };
    currentWorker.onerror = () => {
      if (worker !== currentWorker) return;
      currentWorker.terminate();
      worker = null;
      for (const pending of pendingOptimizations.values()) pending.reject(new Error('Could not load CoolProp.'));
      pendingOptimizations.clear();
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

  function requestOptimization(request) {
    return new Promise((resolve, reject) => {
      const id = ++optimizationId;
      try {
        const currentWorker = getWorker();
        pendingOptimizations.set(id, { resolve, reject });
        currentWorker.postMessage({ type: 'optimize', id, request });
      } catch (error) {
        pendingOptimizations.delete(id);
        reject(error);
      }
    }).then(result => ({
      ...result,
      acceptDensityModel() {
        if (!result.density_model) return;
        const [oxygen, nitrogen, helium, hydrogen] = result.fractions;
        clearRequest();
        requestKey = JSON.stringify({
          temperature_k: request.temperature_k,
          mole_fractions: { oxygen, nitrogen, helium, hydrogen },
          surface_pressure_pa: request.surface_pressure_pa,
          density_limit_kg_m3: request.density_limit_kg_m3,
        });
        cachedResult = result.density_model;
      },
    }));
  }

  function updateNote(state) {
    preview.hidden = appliedParameters.gasModel !== 'coolprop';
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
    if (parametersDialog.open) return;
    if (errorMessage) {
      clearRequest();
      render();
    }
  });
  realGasDensityProvider = requestDensityModel;
  realGasOptimizationProvider = requestOptimization;
  document.addEventListener('scubagas:calculated', event => updateNote(event.detail));
  render();
  if (document.readyState === 'complete') schedulePreload();
  else window.addEventListener('load', schedulePreload, { once: true });
})();
