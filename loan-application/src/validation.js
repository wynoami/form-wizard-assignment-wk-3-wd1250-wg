// validation.js — pure functions, no DOM. Easy to read, easy to test.

export const LOAN_PURPOSES = ['Home Purchase', 'Refinance', 'Home Renovation'];
export const LOAN_TERMS = ['15', '20', '30'];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;
const STATE_PATTERN = /^[A-Za-z]{2}$/;

// One rule per field. Each returns an error message string, or '' if valid.
const rules = {
  fullName: (v) =>
    !v ? 'Full name is required.' : v.length < 2 ? 'Please enter your full name.' : '',

  email: (v) =>
    !v ? 'Email is required.' : !EMAIL_PATTERN.test(v) ? 'Enter a valid email, like name@example.com.' : '',

  phone: (v) => {
    if (!v) return 'Phone number is required.';
    const digits = v.replace(/\D/g, '');
    return digits.length === 10 ? '' : 'Enter a 10-digit phone number.';
  },

  street: (v) => (!v ? 'Street address is required.' : ''),
  city: (v) => (!v ? 'City is required.' : ''),
  state: (v) =>
    !v ? 'State is required.' : !STATE_PATTERN.test(v) ? 'Use the 2-letter state code, like OK.' : '',
  zip: (v) =>
    !v ? 'ZIP code is required.' : !ZIP_PATTERN.test(v) ? 'Enter a 5-digit ZIP code.' : '',

  loanAmount: (v) => {
    if (!v) return 'Loan amount is required.';
    const cleaned = v.replace(/[$,\s]/g, '');
    if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return 'Loan amount must be a number.';
    return Number(cleaned) > 0 ? '' : 'Loan amount must be greater than 0.';
  },

  loanPurpose: (v) =>
    !v ? 'Please choose a loan purpose.' : !LOAN_PURPOSES.includes(v) ? 'Choose a valid loan purpose.' : '',

  loanTerm: (v) =>
    !v ? 'Please choose a loan term.' : !LOAN_TERMS.includes(v) ? 'Term must be 15, 20, or 30 years.' : '',
};

export const FIELD_NAMES = Object.keys(rules);

/** Validate one field. Returns '' when valid. */
export function validateField(name, value = '') {
  const rule = rules[name];
  return rule ? rule(String(value).trim()) : '';
}

/** Validate everything. Returns { isValid, errors: { fieldName: message } }. */
export function validateAll(data) {
  const errors = {};
  for (const name of FIELD_NAMES) {
    const message = validateField(name, data[name]);
    if (message) errors[name] = message;
  }
  return { isValid: Object.keys(errors).length === 0, errors };
}