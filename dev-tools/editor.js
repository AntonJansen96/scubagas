(() => {
  const token = document.querySelector('meta[name="scubagas-dev-token"]')?.content;
  if (!token || location.origin !== 'http://127.0.0.1:8000') return;

  const sessions = new Map();
  for (const dialog of document.querySelectorAll('#information, #depth-chart-dialog')) {
    const close = dialog.querySelector('.close-button');
    const actions = document.createElement('div');
    actions.className = 'dev-information-actions';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'close-button dev-information-edit';
    edit.textContent = '✎';
    edit.title = 'Edit Markdown (local development)';
    edit.setAttribute('aria-label', edit.title);
    edit.disabled = true;
    close.before(actions);
    actions.append(edit, close);
    const session = { edit, details: null, textarea: null, saving: false };
    sessions.set(dialog, session);

    const canClose = () => !session.saving && (!session.textarea || session.textarea.value === session.details.body || confirm('Discard unsaved Markdown changes?'));
    close.addEventListener('click', event => {
      if (!canClose()) { event.preventDefault(); event.stopImmediatePropagation(); }
    }, true);
    dialog.addEventListener('cancel', event => { if (!canClose()) event.preventDefault(); });
    dialog.addEventListener('close', () => {
      session.textarea = null;
      session.details = null;
      edit.disabled = true;
    });
    edit.addEventListener('click', () => openEditor(session));
  }

  function openEditor(session, draft) {
    const { content, body, reload } = session.details;
    const editor = document.createElement('div');
    editor.className = 'dev-information-editor';
    const textarea = document.createElement('textarea');
    textarea.setAttribute('aria-label', 'Information Markdown');
    textarea.spellcheck = false;
    textarea.value = draft ?? body;
    session.textarea = textarea;
    session.edit.disabled = true;
    const actions = document.createElement('div');
    actions.className = 'parameter-actions';
    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'parameter-apply';
    save.textContent = 'Save';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Cancel';
    const status = document.createElement('div');
    status.setAttribute('role', 'status');
    actions.append(save, cancel);
    editor.append(textarea, actions, status);
    content.replaceChildren(editor);
    textarea.focus();

    cancel.addEventListener('click', () => {
      session.textarea = null;
      reload();
    });
    save.addEventListener('click', async () => {
      if (session.saving) return;
      session.saving = true;
      save.disabled = cancel.disabled = textarea.readOnly = true;
      status.textContent = 'Saving…';
      try {
        const response = await fetch('/__dev/information', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Scubagas-Dev-Token': token },
          body: JSON.stringify({ topic: session.details.topic, original: body, body: textarea.value }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Save failed.');
        session.textarea = null;
        await reload();
      } catch (error) {
        status.textContent = error.message;
      } finally {
        session.saving = false;
        save.disabled = cancel.disabled = textarea.readOnly = false;
      }
    });
  }

  document.addEventListener('scubagas:information-loaded', event => {
    const details = event.detail;
    const session = sessions.get(details.dialog);
    if (!session) return;
    const draft = session.details?.topic === details.topic ? session.textarea?.value : undefined;
    // Keep the original snapshot when a viewport resize reloads an active editor.
    if (draft !== undefined) details.body = session.details.body;
    session.details = details;
    session.edit.disabled = false;
    if (draft !== undefined) openEditor(session, draft);
  });
})();
