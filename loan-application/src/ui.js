// ui.js — reading from and writing to the DOM. No storage, no rules.

import { formatCurrency, escapeHtml } from './utils.js';

export const TOTAL_STEPS = 2;

const form = document.querySelector('#loan-form');
const steps = form.querySelectorAll('.step');
const progressText = document.querySelector('#progress-text');
const progressBar = document.querySelector('#progress-bar');
const reviewList = document.querySelector('#review');
const storageWarning = document.querySelector('#storage-warning');

export function getForm() {
  return form;
}

/** Collect every field into a plain object: { fullName: '...', ... } */
export function getFormData() {
  return Object.fromEntries(new FormData(form));
}

/** Put saved values back into the inputs. */
export function fillForm(data = {}) {
  for (const [name, value] of Object.entries(data)) {
    const field = form.elements[name];
    if (!field) continue;

    if (field instanceof RadioNodeList) {
      // Radio group: check the matching option.
      for (const radio of field) radio.checked = radio.value === value;
    } else {
      field.value = value;
    }
  }
}

/** Show one step, hide the others, and update the progress indicator. */
export function showStep(stepNumber) {
  steps.forEach((section) => {
    section.hidden = Number(section.dataset.step) !== stepNumber;
  });
  progressText.textContent = `Step ${stepNumber} of ${TOTAL_STEPS}`;
  progressBar.style.width = `${(stepNumber / TOTAL_STEPS) * 100}%`;
}

/** Show or clear the error message for a single field. */
export function setFieldError(name, message) {
  const errorEl = document.querySelector(`#${name}-error`);
  const field = form.elements[name];
  if (errorEl) errorEl.textContent = message;

  const inputs = field instanceof RadioNodeList ? [...field] : [field];
  inputs.forEach((input) => {
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (errorEl) input.setAttribute('aria-describedby', errorEl.id);
  });
  // The wrapper (.field div, or the fieldset for radios) gets a red outline style.
  inputs[0].closest('.field').classList.toggle('field--invalid', Boolean(message));
}

export function clearAllErrors() {
  form.querySelectorAll('.error').forEach((el) => (el.textContent = ''));
  form.querySelectorAll('.field--invalid').forEach((el) => el.classList.remove('field--invalid'));
  form.querySelectorAll('[aria-invalid]').forEach((el) => el.setAttribute('aria-invalid', 'false'));
}

/** Move keyboard focus to the first field that has an error. */
export function focusFirstError(errors) {
  const firstName = Object.keys(errors)[0];
  if (!firstName) return;
  const field = form.elements[firstName];
  (field instanceof RadioNodeList ? field[0] : field).focus();
}

/** Build the read-only summary on step 2. */
export function renderReview(data) {
  const rows = [
    ['Full name', data.fullName],
    ['Email', data.email],
    ['Phone', data.phone],
    ['Address', `${data.street}, ${data.city}, ${(data.state || '').toUpperCase()} ${data.zip}`],
    ['Loan amount', formatCurrency(data.loanAmount)],
    ['Loan purpose', data.loanPurpose],
    ['Preferred term', data.loanTerm ? `${data.loanTerm} years` : ''],
  ];

  reviewList.innerHTML = rows
    .map(([label, value]) => `<dt>${label}</dt><dd>${escapeHtml(value)}</dd>`)
    .join('');
}

/** Show (or hide, with an empty message) the storage warning banner. */
export function showStorageWarning(message) {
  storageWarning.textContent = message;
  storageWarning.hidden = !message;
}