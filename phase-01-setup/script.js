document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const form = document.getElementById('settingsForm');
  const nameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('email');
  const themeSelect = document.getElementById('themeSelect');
  const saveButton = document.getElementById('saveButton');
  const statusMessage = document.getElementById('statusMessage');

  // Load persistent settings on load
  initSettings();

  // Event Listeners for Live Validation
  nameInput.addEventListener('input', () => validateField(nameInput, validateName));
  nameInput.addEventListener('blur', () => validateField(nameInput, validateName));
  
  emailInput.addEventListener('input', () => validateField(emailInput, validateEmail));
  emailInput.addEventListener('blur', () => validateField(emailInput, validateEmail));

  // Event Listener for Theme Changes
  themeSelect.addEventListener('change', (e) => {
    applyTheme(e.target.value);
  });

  // Form Submit Event
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Clear previous generic status messages
    hideStatusMessage();

    // Perform validation on all inputs
    const isNameValid = validateField(nameInput, validateName);
    const isEmailValid = validateField(emailInput, validateEmail);

    if (!isNameValid || !isEmailValid) {
      // Focus on the first invalid element for accessibility
      if (!isNameValid) {
        nameInput.focus();
      } else {
        emailInput.focus();
      }
      showStatusMessage('Please correct the highlighted errors before saving.', 'error');
      return;
    }

    // Success state simulation
    saveSettings();
  });

  /* --- Validation Functions --- */

  /**
   * Validates a field and updates its DOM/ARIA state
   * @param {HTMLInputElement} input - The input element
   * @param {Function} validationFn - The validation function to run
   * @returns {boolean} Whether the input is valid
   */
  function validateField(input, validationFn) {
    const value = input.value;
    const { isValid, message } = validationFn(value);
    
    const formGroup = input.closest('.form-group');
    const errorContainer = document.getElementById(input.getAttribute('aria-describedby'));

    if (!isValid) {
      formGroup.classList.add('has-error');
      input.setAttribute('aria-invalid', 'true');
      if (errorContainer) {
        errorContainer.textContent = message;
      }
      return false;
    } else {
      formGroup.classList.remove('has-error');
      input.setAttribute('aria-invalid', 'false');
      if (errorContainer) {
        errorContainer.textContent = '';
      }
      return true;
    }
  }

  /**
   * Name field validation criteria
   * @param {string} value 
   */
  function validateName(value) {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      return { isValid: false, message: 'Full Name is required.' };
    }
    if (trimmed.length < 2) {
      return { isValid: false, message: 'Name must be at least 2 characters.' };
    }
    return { isValid: true, message: '' };
  }

  /**
   * Email field validation criteria
   * @param {string} value 
   */
  function validateEmail(value) {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      return { isValid: false, message: 'Email Address is required.' };
    }
    // standard robust email regex
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(trimmed)) {
      return { isValid: false, message: 'Please enter a valid email address (e.g. name@domain.com).' };
    }
    return { isValid: true, message: '' };
  }

  /* --- UI and Save Logic --- */

  /**
   * Simulates network saving activity with feedback transitions
   */
  function saveSettings() {
    // Disable inputs and button, show loading spinner
    setFormLoading(true);

    setTimeout(() => {
      // Save details to localStorage
      localStorage.setItem('settings_fullName', nameInput.value.trim());
      localStorage.setItem('settings_email', emailInput.value.trim());
      localStorage.setItem('settings_theme', themeSelect.value);

      // Re-enable form
      setFormLoading(false);

      // Display success confirmation message
      showStatusMessage('Settings saved successfully!', 'success');
      
      // Auto-hide success message after 5 seconds
      setTimeout(hideStatusMessage, 5000);
    }, 1200); // Simulated delay for professional touch
  }

  /**
   * Sets loading attributes on UI elements
   * @param {boolean} isLoading 
   */
  function setFormLoading(isLoading) {
    if (isLoading) {
      saveButton.classList.add('btn-loading');
      saveButton.disabled = true;
      nameInput.disabled = true;
      emailInput.disabled = true;
      themeSelect.disabled = true;
    } else {
      saveButton.classList.remove('btn-loading');
      saveButton.disabled = false;
      nameInput.disabled = false;
      emailInput.disabled = false;
      themeSelect.disabled = false;
    }
  }

  /**
   * Displays status messages with appropriate accessibility roles
   * @param {string} message 
   * @param {'success'|'error'} type 
   */
  function showStatusMessage(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type}`;
    statusMessage.style.display = 'flex';
  }

  function hideStatusMessage() {
    statusMessage.style.display = 'none';
    statusMessage.textContent = '';
    statusMessage.className = 'status-message';
  }

  /* --- Theme & Initialization Logic --- */

  /**
   * Toggles theme class on the body element
   * @param {'light'|'dark'} theme 
   */
  function applyTheme(theme) {
    if (theme === 'dark') {
      document.body.classList.remove('light-theme');
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
      document.body.classList.add('light-theme');
    }
  }

  /**
   * Loads initial saved configurations or falls back to system preferences
   */
  function initSettings() {
    // 1. Theme Configuration
    const savedTheme = localStorage.getItem('settings_theme');
    if (savedTheme) {
      themeSelect.value = savedTheme;
      applyTheme(savedTheme);
    } else {
      // Detect system color scheme preference
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initialTheme = prefersDark ? 'dark' : 'light';
      themeSelect.value = initialTheme;
      applyTheme(initialTheme);
    }

    // 2. Profile Details Configuration
    const savedName = localStorage.getItem('settings_fullName');
    const savedEmail = localStorage.getItem('settings_email');

    if (savedName) {
      nameInput.value = savedName;
    }
    if (savedEmail) {
      emailInput.value = savedEmail;
    }
  }
});
