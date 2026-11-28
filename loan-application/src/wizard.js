// wizard.js — the "controller". Connects UI, validation, and storage.

import * as ui from './ui.js';
import { validateField, validateAll } from './validation.js';
import { saveState, loadState, clearState, isStorageAvailable, onExternalChange } from './storage.js';
import { debounce } from './utils.js';

let currentStep = 1;

// ---------- Saving ----------

function persist() {
  const result = saveState({ step: currentStep, data: ui.getFormData() });

  if (result.ok) {
    ui.showStorageWarning('');
  } else if (result.reason === 'quota') {
    ui.showStorageWarning(
      'Your browser storage is full, so progress can’t be saved. Keep this tab open until you submit.'
    );
  } else {
    ui.showStorageWarning('Progress can’t be saved in this browser (storage is turned off or blocked).');
  }
}

// Typing saves after a 300ms pause instead of on every keystroke.
const debouncedPersist = debounce(persist, 300);

// ---------- Navigation ----------

function goToStep(step) {
  currentStep = step;
  if (step === 2) ui.renderReview(ui.getFormData());
  ui.showStep(step);
  debouncedPersist.flush();
}

function handleNext() {
  const { isValid, errors } = validateAll(ui.getFormData());
  ui.clearAllErrors();

  if (!isValid) {
    Object.entries(errors).forEach(([name, message]) => ui.setFieldError(name, message));
    ui.focusFirstError(errors);
    return; // Stay on step 1
  }
  goToStep(2);
}

function handleSubmit(event) {
  event.preventDefault(); // Never let the browser do a real page submit

  const { isValid, errors } = validateAll(ui.getFormData());
  if (!isValid) {
    // Safety net — e.g. another tab changed data. Send them back to fix it.
    goToStep(1);
    Object.entries(errors).forEach(([name, message]) => ui.setFieldError(name, message));
    ui.focusFirstError(errors);
    return;
  }

  alert('Thank you! Your loan application was submitted successfully.');

  clearState();
  ui.getForm().reset();
  ui.clearAllErrors();
  currentStep = 1;
  ui.showStep(1);
}

// ---------- Event delegation: ONE listener per event type, on the <form> ----------

function registerEvents() {
  const form = ui.getForm();

  // Typing in any text input
  form.addEventListener('input', (event) => {
    const { name, value } = event.target;
    if (!name) return;
    debouncedPersist();

    // If this field is already showing an error, clear it as soon as it's fixed.
    if (event.target.closest('.field--invalid')) {
      ui.setFieldError(name, validateField(name, value));
    }
  });

  // Selects and radios fire 'change' — save right away
  form.addEventListener('change', (event) => {
    const { name } = event.target;
    if (!name) return;
    debouncedPersist.flush();
    ui.setFieldError(name, validateField(name, ui.getFormData()[name]));
  });

  // 'blur' doesn't bubble, but 'focusout' does — so it works with delegation
  form.addEventListener('focusout', (event) => {
    const { name, type } = event.target;
    if (!name || type === 'radio') return; // radios validate on change
    ui.setFieldError(name, validateField(name, event.target.value));
  });

  // Next / Previous buttons, identified by data-action
  form.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    if (button.dataset.action === 'next') handleNext();
    if (button.dataset.action === 'prev') goToStep(1);
  });

  form.addEventListener('submit', handleSubmit);

  // Don't lose the last keystrokes if the tab closes mid-debounce
  window.addEventListener('beforeunload', () => debouncedPersist.flush());
}

// ---------- Cross-tab sync ----------

function registerCrossTabSync() {
  onExternalChange((state) => {
    if (!state) {
      // Another tab submitted (and cleared) the application
      ui.getForm().reset();
      ui.clearAllErrors();
      currentStep = 1;
      ui.showStep(1);
      return;
    }
    ui.fillForm(state.data);
    currentStep = state.step ?? 1;
    if (currentStep === 2) ui.renderReview(state.data);
    ui.showStep(currentStep);
  });
}

// ---------- Startup ----------

export function initWizard() {
  if (!isStorageAvailable()) {
    ui.showStorageWarning('Progress can’t be saved in this browser (storage is turned off or blocked).');
  }

  const saved = loadState();
  if (saved?.data) ui.fillForm(saved.data);

  // Only resume on the review step if the saved data is still valid.
  const canResume = saved?.step === 2 && validateAll(saved.data).isValid;
  currentStep = canResume ? 2 : 1;
  if (currentStep === 2) ui.renderReview(saved.data);
  ui.showStep(currentStep);

  registerEvents();
  registerCrossTabSync();
}