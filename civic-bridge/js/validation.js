/**
 * CivicBridge Form & Field Validation Utilities
 * Provides pure validation functions and Bootstrap 5 DOM validation helpers.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CivicValidation = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_CHARS_REGEX = /^[+\d\s().-]+$/;
  const PERSON_NAME_REGEX = /^[A-Za-z\u00C0-\u024F\s'.-]+$/;

  function ok() {
    return { valid: true, message: '' };
  }

  function fail(message) {
    return { valid: false, message: message };
  }

  function validatePersonName(value) {
    const trimmed = String(value || '').trim();
    if (!trimmed) {
      return fail('Full name is required.');
    }
    if (trimmed.length < 3 || trimmed.length > 60) {
      return fail('Name must be between 3 and 60 characters.');
    }
    if (!PERSON_NAME_REGEX.test(trimmed)) {
      return fail('Name may only contain letters, spaces, hyphens, periods, or apostrophes.');
    }
    const letterCount = (trimmed.match(/[A-Za-z\u00C0-\u024F]/g) || []).length;
    if (letterCount < 2) {
      return fail('Please enter at least 2 letters for your name.');
    }
    return ok();
  }

  function validateEntityName(value, options) {
    const opts = options || {};
    const min = opts.min != null ? opts.min : 2;
    const max = opts.max != null ? opts.max : 80;
    const label = opts.label || 'Name';
    const trimmed = String(value || '').trim();

    if (!trimmed) {
      return fail(label + ' is required.');
    }
    if (trimmed.length < min || trimmed.length > max) {
      return fail(label + ' must be between ' + min + ' and ' + max + ' characters.');
    }
    return ok();
  }

  function validateEmail(value) {
    const trimmed = String(value || '').trim();
    if (!trimmed) {
      return fail('Email address is required.');
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      return fail('Please enter a valid email address (e.g., name@example.org).');
    }
    return ok();
  }

  function validatePhone(value, options) {
    const opts = options || {};
    const required = Boolean(opts.required);
    const trimmed = String(value || '').trim();

    if (!trimmed) {
      return required ? fail('Phone number is required.') : ok();
    }
    if (!PHONE_CHARS_REGEX.test(trimmed)) {
      return fail('Phone number contains invalid characters.');
    }
    const digitsOnly = trimmed.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      return fail('Phone number must contain 10 to 15 digits.');
    }
    return ok();
  }

  function validateTextLength(value, options) {
    const opts = options || {};
    const min = opts.min != null ? opts.min : 1;
    const max = opts.max != null ? opts.max : 500;
    const label = opts.label || 'This field';
    const trimmed = String(value || '').trim();

    if (!trimmed) {
      return fail(label + ' is required.');
    }
    if (trimmed.length < min) {
      return fail(
        label +
          ' must be at least ' +
          min +
          ' characters (currently ' +
          trimmed.length +
          ').'
      );
    }
    if (trimmed.length > max) {
      return fail(label + ' must be at most ' + max + ' characters.');
    }
    return ok();
  }

  function validateRequiredSelect(value, label) {
    const trimmed = String(value || '').trim();
    if (!trimmed) {
      return fail('Please select a ' + (label || 'value') + '.');
    }
    return ok();
  }

  function validateUrl(value, options) {
    const opts = options || {};
    const required = Boolean(opts.required);
    const trimmed = String(value || '').trim();

    if (!trimmed) {
      return required ? fail('Website URL is required.') : ok();
    }

    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return fail('URL must start with http:// or https://.');
      }
      if (!parsed.hostname || (parsed.hostname.indexOf('.') === -1 && parsed.hostname !== 'localhost')) {
        return fail('Please enter a valid domain name in the URL.');
      }
      return ok();
    } catch (e) {
      return fail('Please enter a valid URL starting with http:// or https://.');
    }
  }

  function validateCheckbox(checked, message) {
    if (!checked) {
      return fail(message || 'Please check this box to continue.');
    }
    return ok();
  }

  // --- DOM Helpers ---

  function applyFieldVisualState(element, errorElement, result) {
    if (!element) {
      return result.valid;
    }
    if (result.valid) {
      element.classList.remove('is-invalid');
      // Only mark optional empty fields clean without green checkmark clutter
      const isOptionalEmpty =
        !element.required && element.type !== 'checkbox' && String(element.value || '').trim() === '';
      if (isOptionalEmpty) {
        element.classList.remove('is-valid');
      } else {
        element.classList.add('is-valid');
      }
      element.setAttribute('aria-invalid', 'false');
    } else {
      element.classList.remove('is-valid');
      element.classList.add('is-invalid');
      element.setAttribute('aria-invalid', 'true');
      if (errorElement) {
        errorElement.textContent = result.message;
      }
    }
    return result.valid;
  }

  function validateFieldRule(rule) {
    const el = rule.element;
    if (!el) {
      return ok();
    }
    const rawValue = el.type === 'checkbox' ? el.checked : el.value;
    const result = rule.validator(rawValue);
    applyFieldVisualState(el, rule.errorElement, result);
    return result;
  }

  function validateFormRules(rules, summaryElement) {
    const errors = [];
    let firstInvalidEl = null;

    rules.forEach(function (rule) {
      const result = validateFieldRule(rule);
      if (!result.valid) {
        errors.push({ label: rule.label || 'Field', message: result.message });
        if (!firstInvalidEl && rule.element) {
          firstInvalidEl = rule.element;
        }
      }
    });

    if (summaryElement) {
      if (errors.length > 0) {
        summaryElement.classList.remove('d-none');
        summaryElement.innerHTML = '';

        const heading = document.createElement('div');
        heading.className = 'fw-semibold mb-1';
        heading.textContent =
          'Please fix ' +
          errors.length +
          ' validation ' +
          (errors.length === 1 ? 'issue' : 'issues') +
          ' before submitting:';
        summaryElement.appendChild(heading);

        const list = document.createElement('ul');
        list.className = 'mb-0 ps-3 small';
        errors.forEach(function (err) {
          const li = document.createElement('li');
          li.textContent = err.label + ': ' + err.message;
          list.appendChild(li);
        });
        summaryElement.appendChild(list);
      } else {
        summaryElement.classList.add('d-none');
        summaryElement.innerHTML = '';
      }
    }

    if (firstInvalidEl) {
      firstInvalidEl.focus();
    }

    return errors.length === 0;
  }

  function attachLiveValidation(rules, summaryElement) {
    rules.forEach(function (rule) {
      const el = rule.element;
      if (!el) return;

      const eventName = el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input';

      el.addEventListener('blur', function () {
        el.dataset.touched = 'true';
        validateFieldRule(rule);
      });

      el.addEventListener(eventName, function () {
        if (
          el.dataset.touched === 'true' ||
          el.classList.contains('is-invalid') ||
          el.classList.contains('is-valid')
        ) {
          validateFieldRule(rule);
        }
        if (summaryElement && !summaryElement.classList.contains('d-none')) {
          const allValidNow = rules.every(function (r) {
            const val = r.element.type === 'checkbox' ? r.element.checked : r.element.value;
            return r.validator(val).valid;
          });
          if (allValidNow) {
            summaryElement.classList.add('d-none');
            summaryElement.innerHTML = '';
          }
        }
      });
    });
  }

  function clearFormValidation(formEl, summaryElement) {
    if (formEl) {
      const controls = formEl.querySelectorAll('.form-control, .form-select, .form-check-input');
      controls.forEach(function (ctrl) {
        ctrl.classList.remove('is-valid', 'is-invalid');
        ctrl.removeAttribute('aria-invalid');
        delete ctrl.dataset.touched;
      });
    }
    if (summaryElement) {
      summaryElement.classList.add('d-none');
      summaryElement.innerHTML = '';
    }
  }

  function bindCharCounter(inputEl, counterEl, maxLength) {
    if (!inputEl || !counterEl) return function () {};

    function update() {
      const len = inputEl.value.length;
      counterEl.textContent = len + ' / ' + maxLength;
      if (len >= Math.floor(maxLength * 0.85)) {
        counterEl.classList.add('limit-near');
      } else {
        counterEl.classList.remove('limit-near');
      }
    }

    inputEl.addEventListener('input', update);
    update();
    return update;
  }

  return {
    validatePersonName: validatePersonName,
    validateEntityName: validateEntityName,
    validateEmail: validateEmail,
    validatePhone: validatePhone,
    validateTextLength: validateTextLength,
    validateRequiredSelect: validateRequiredSelect,
    validateUrl: validateUrl,
    validateCheckbox: validateCheckbox,
    validateFieldRule: validateFieldRule,
    validateFormRules: validateFormRules,
    attachLiveValidation: attachLiveValidation,
    clearFormValidation: clearFormValidation,
    bindCharCounter: bindCharCounter
  };
});
