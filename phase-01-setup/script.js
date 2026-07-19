document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // DOM Elements Selection
  // ==========================================================================
  const form = document.getElementById('settings-form');
  const navTabs = document.querySelectorAll('.nav-tab');
  const panels = document.querySelectorAll('.settings-panel');
  
  // Profile elements
  const avatarInput = document.getElementById('avatar-input');
  const avatarPreview = document.getElementById('avatar-preview');
  const avatarDropZone = document.getElementById('avatar-drop-zone');
  const avatarError = document.getElementById('avatar-error');
  const displayNameInput = document.getElementById('display-name');
  const emailInput = document.getElementById('email');
  const bioInput = document.getElementById('bio');
  const bioCounter = document.getElementById('bio-counter');
  
  // Security elements
  const currentPasswordInput = document.getElementById('current-password');
  const newPasswordInput = document.getElementById('new-password');
  const confirmPasswordInput = document.getElementById('confirm-password');
  const strengthMeterFill = document.getElementById('strength-meter-fill');
  const strengthDesc = document.getElementById('strength-desc');
  const passwordToggles = document.querySelectorAll('.password-toggle');
  
  // Notifications elements
  const notifySecurityInput = document.getElementById('notify-security');
  const notifyPushInput = document.getElementById('notify-push');
  const notifyDigestInput = document.getElementById('notify-digest');
  
  // Preferences elements
  const languageSelect = document.getElementById('language-select');
  const themeRadios = document.querySelectorAll('input[name="themeSelection"]');
  
  // Form controls
  const resetBtn = document.getElementById('reset-btn');
  const submitBtn = document.getElementById('submit-btn');
  const btnSpinner = document.getElementById('btn-spinner');
  const btnText = document.getElementById('btn-text');
  const toastContainer = document.getElementById('toast-container');

  // Default avatar placeholder (SVG Base64)
  const DEFAULT_AVATAR = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%236366f1'/><text x='50%' y='55%' font-family='Plus Jakarta Sans' font-size='24' fill='white' text-anchor='middle' dominant-baseline='middle'>JD</text></svg>";

  // State to track cached avatar base64
  let avatarBase64 = DEFAULT_AVATAR;

  // ==========================================================================
  // Sidebar Navigation & Tab Switching Logic
  // ==========================================================================
  navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetPanelId = tab.getAttribute('data-tab');
      
      // Deactivate all tabs and panels
      navTabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      
      // Activate selected tab and panel
      tab.classList.add('active');
      const activePanel = document.getElementById(targetPanelId);
      if (activePanel) {
        activePanel.classList.add('active');
      }
    });
  });

  // Function to switch tab by ID (used for navigation errors)
  function switchTab(panelId) {
    const targetTab = Array.from(navTabs).find(t => t.getAttribute('data-tab') === panelId);
    if (targetTab) {
      targetTab.click();
    }
  }

  // ==========================================================================
  // Password Visibility Toggle Logic
  // ==========================================================================
  passwordToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const input = toggle.parentElement.querySelector('input');
      const eyeOpen = toggle.querySelector('.eye-open');
      const eyeClosed = toggle.querySelector('.eye-closed');
      
      if (input.type === 'password') {
        input.type = 'text';
        eyeOpen.classList.add('hidden');
        eyeClosed.classList.remove('hidden');
      } else {
        input.type = 'password';
        eyeOpen.classList.remove('hidden');
        eyeClosed.classList.add('hidden');
      }
    });
  });

  // ==========================================================================
  // Live Avatar Drag and Drop / Upload Logic
  // ==========================================================================
  
  // Highlight drop area
  ['dragenter', 'dragover'].forEach(eventName => {
    avatarDropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      avatarDropZone.classList.add('drag-over');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    avatarDropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      avatarDropZone.classList.remove('drag-over');
    }, false);
  });

  // Handle dropped files
  avatarDropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length) {
      handleAvatarFile(files[0]);
    }
  });

  // Handle file input selection
  avatarInput.addEventListener('change', (e) => {
    if (e.target.files.length) {
      handleAvatarFile(e.target.files[0]);
    }
  });

  function handleAvatarFile(file) {
    avatarError.textContent = '';
    
    // Check file type
    if (!file.type.match('image.*')) {
      avatarError.textContent = 'Please upload a valid image file (JPG, PNG, WEBP).';
      showToast('Invalid File Type', 'Only image files are allowed for your avatar.', 'error');
      return;
    }
    
    // Check file size (2MB max)
    if (file.size > 2 * 1024 * 1024) {
      avatarError.textContent = 'Image size must be smaller than 2MB.';
      showToast('File Too Large', 'Maximum file size is 2MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      avatarPreview.src = e.target.result;
      avatarBase64 = e.target.result;
      showToast('Avatar Loaded', 'Your profile picture has been updated.', 'success');
    };
    reader.onerror = () => {
      avatarError.textContent = 'Failed to read avatar image file.';
    };
    reader.readAsDataURL(file);
  }

  // ==========================================================================
  // Form Field Validation Utility Helpers
  // ==========================================================================

  function setFieldError(input, message) {
    const formGroup = input.closest('.form-group');
    if (!formGroup) return;
    
    formGroup.classList.remove('field-success');
    formGroup.classList.add('field-error');
    
    // Set error message
    const errorSpan = formGroup.querySelector('.validation-message.error');
    if (errorSpan) {
      errorSpan.textContent = message;
    }
  }

  function setFieldSuccess(input) {
    const formGroup = input.closest('.form-group');
    if (!formGroup) return;
    
    formGroup.classList.remove('field-error');
    formGroup.classList.add('field-success');
    
    const errorSpan = formGroup.querySelector('.validation-message.error');
    if (errorSpan) {
      errorSpan.textContent = '';
    }
  }

  function resetFieldState(input) {
    const formGroup = input.closest('.form-group');
    if (!formGroup) return;
    
    formGroup.classList.remove('field-error');
    formGroup.classList.remove('field-success');
    
    const errorSpan = formGroup.querySelector('.validation-message.error');
    if (errorSpan) {
      errorSpan.textContent = '';
    }
  }

  // ==========================================================================
  // Custom Validation Logic for Individual Fields
  // ==========================================================================

  // Validate Display Name
  function validateDisplayName(isBlur = false) {
    const value = displayNameInput.value.trim();
    
    if (value === '') {
      if (isBlur || form.classList.contains('submitted')) {
        setFieldError(displayNameInput, 'Full Name is required.');
      } else {
        resetFieldState(displayNameInput);
      }
      return false;
    }
    
    if (value.length < 3) {
      setFieldError(displayNameInput, 'Full Name must be at least 3 characters.');
      return false;
    }

    // Alphabets and spaces only
    const nameRegex = /^[A-Za-z\s]+$/;
    if (!nameRegex.test(value)) {
      setFieldError(displayNameInput, 'Full Name can only contain letters and spaces.');
      return false;
    }
    
    setFieldSuccess(displayNameInput);
    return true;
  }

  // Validate Email Address
  function validateEmail(isBlur = false) {
    const value = emailInput.value.trim();
    
    if (value === '') {
      if (isBlur || form.classList.contains('submitted')) {
        setFieldError(emailInput, 'Email Address is required.');
      } else {
        resetFieldState(emailInput);
      }
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      setFieldError(emailInput, 'Please enter a valid email address (e.g. user@domain.com).');
      return false;
    }
    
    setFieldSuccess(emailInput);
    return true;
  }

  // Bio Counter & Limit checking
  bioInput.addEventListener('input', () => {
    const length = bioInput.value.length;
    bioCounter.textContent = `${length} / 160`;
    
    if (length >= 160) {
      bioCounter.style.color = 'var(--error)';
    } else if (length >= 130) {
      bioCounter.style.color = 'var(--warning)';
    } else {
      bioCounter.style.color = 'var(--text-muted)';
    }
  });

  // ==========================================================================
  // Password Strength & Security Validation Logic
  // ==========================================================================

  // Check new password strength
  function checkPasswordStrength() {
    const val = newPasswordInput.value;
    
    // Clear styles if empty
    if (val === '') {
      strengthMeterFill.className = 'bar-fill';
      strengthDesc.textContent = 'None';
      strengthDesc.className = 'strength-desc';
      resetFieldState(newPasswordInput);
      return 0;
    }
    
    let score = 0;
    
    // Requirements
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[a-z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    
    // Update visual bars and description text based on score
    strengthMeterFill.className = 'bar-fill';
    strengthDesc.className = 'strength-desc';
    
    if (score <= 2) {
      strengthMeterFill.classList.add('strength-weak');
      strengthDesc.textContent = 'Weak';
      strengthDesc.classList.add('text-weak');
    } else if (score <= 4) {
      strengthMeterFill.classList.add('strength-medium');
      strengthDesc.textContent = 'Medium';
      strengthDesc.classList.add('text-medium');
    } else if (score === 5) {
      strengthMeterFill.classList.add('strength-strong');
      strengthDesc.textContent = 'Strong';
      strengthDesc.classList.add('text-strong');
    }
    
    return score;
  }

  // Validate Security Passwords Group
  function validatePasswords() {
    const currentVal = currentPasswordInput.value;
    const newVal = newPasswordInput.value;
    const confirmVal = confirmPasswordInput.value;
    
    let isValid = true;
    
    // If user filled in a new password, current password and confirmation become mandatory
    if (newVal !== '' || confirmVal !== '') {
      // 1. Current password cannot be empty
      if (currentVal === '') {
        setFieldError(currentPasswordInput, 'Current password is required to save a new password.');
        isValid = false;
      } else {
        setFieldSuccess(currentPasswordInput);
      }
      
      // 2. Validate New Password strength
      const strengthScore = checkPasswordStrength();
      if (newVal === '') {
        setFieldError(newPasswordInput, 'Please specify your new password.');
        isValid = false;
      } else if (newVal.length < 8) {
        setFieldError(newPasswordInput, 'Password must be at least 8 characters.');
        isValid = false;
      } else if (strengthScore < 4) {
        setFieldError(newPasswordInput, 'Password is too weak. Ensure it meets complexity rules.');
        isValid = false;
      } else {
        setFieldSuccess(newPasswordInput);
      }
      
      // 3. Validate Confirm password matches new password
      if (confirmVal === '') {
        setFieldError(confirmPasswordInput, 'Please confirm your new password.');
        isValid = false;
      } else if (confirmVal !== newVal) {
        setFieldError(confirmPasswordInput, 'Passwords do not match. Please verify.');
        isValid = false;
      } else {
        setFieldSuccess(confirmPasswordInput);
      }
    } else {
      // Reset validation states if security fields are all left empty
      resetFieldState(currentPasswordInput);
      resetFieldState(newPasswordInput);
      resetFieldState(confirmPasswordInput);
      
      // Ensure current password doesn't have content while others are empty
      if (currentVal !== '') {
        setFieldError(newPasswordInput, 'Please enter a new password to change credentials.');
        isValid = false;
      }
    }
    
    return isValid;
  }

  // Bind real-time input event listeners
  displayNameInput.addEventListener('input', () => validateDisplayName(false));
  displayNameInput.addEventListener('blur', () => validateDisplayName(true));
  
  emailInput.addEventListener('input', () => validateEmail(false));
  emailInput.addEventListener('blur', () => validateEmail(true));
  
  newPasswordInput.addEventListener('input', () => {
    checkPasswordStrength();
    validatePasswords();
  });
  confirmPasswordInput.addEventListener('input', validatePasswords);
  currentPasswordInput.addEventListener('input', validatePasswords);

  // ==========================================================================
  // System Theme Modes Handler
  // ==========================================================================
  
  // Set theme on body element
  function applyTheme(themeValue) {
    const isDarkMedia = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Reset light-theme class
    document.body.classList.remove('light-theme');
    
    if (themeValue === 'light') {
      document.body.classList.add('light-theme');
    } else if (themeValue === 'system') {
      if (!isDarkMedia.matches) {
        document.body.classList.add('light-theme');
      }
    }
  }

  // System Preference dynamic query updates listener
  const systemPrefQuery = window.matchMedia('(prefers-color-scheme: dark)');
  function handleSystemThemeChange() {
    const selectedTheme = document.querySelector('input[name="themeSelection"]:checked').value;
    if (selectedTheme === 'system') {
      applyTheme('system');
    }
  }
  
  // Modern and fallback event listeners for system media query changes
  if (systemPrefQuery.addEventListener) {
    systemPrefQuery.addEventListener('change', handleSystemThemeChange);
  } else if (systemPrefQuery.addListener) {
    systemPrefQuery.addListener(handleSystemThemeChange);
  }

  // Bind radio card change handlers
  themeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      applyTheme(e.target.value);
    });
  });

  // ==========================================================================
  // LocalStorage Persistence Logic (Load & Save)
  // ==========================================================================
  
  const LOCAL_STORAGE_KEY = 'flyrank_settings_dashboard';

  function saveSettingsToStorage() {
    const selectedTheme = document.querySelector('input[name="themeSelection"]:checked').value;
    
    const settingsData = {
      avatar: avatarBase64,
      displayName: displayNameInput.value.trim(),
      email: emailInput.value.trim(),
      bio: bioInput.value.trim(),
      notifySecurity: notifySecurityInput.checked,
      notifyPush: notifyPushInput.checked,
      notifyDigest: notifyDigestInput.checked,
      language: languageSelect.value,
      theme: selectedTheme
    };
    
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(settingsData));
  }

  function loadSettingsFromStorage() {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!stored) {
        // Apply default theme (Dark) on first visit
        applyTheme('dark');
        return;
      }
      
      const data = JSON.parse(stored);
      
      // Load Profile Info
      if (data.avatar) {
        avatarBase64 = data.avatar;
        avatarPreview.src = data.avatar;
      }
      
      displayNameInput.value = data.displayName || '';
      emailInput.value = data.email || '';
      bioInput.value = data.bio || '';
      
      // Update character counter
      bioCounter.textContent = `${bioInput.value.length} / 160`;
      
      // Load Notifications
      notifySecurityInput.checked = data.notifySecurity !== false;
      notifyPushInput.checked = !!data.notifyPush;
      notifyDigestInput.checked = data.notifyDigest !== false;
      
      // Load Preferences
      languageSelect.value = data.language || 'en';
      
      // Load Theme
      const matchingRadio = Array.from(themeRadios).find(r => r.value === (data.theme || 'dark'));
      if (matchingRadio) {
        matchingRadio.checked = true;
        applyTheme(data.theme);
      }
      
    } catch (e) {
      console.error("Failed to restore settings from localStorage:", e);
      applyTheme('dark');
    }
  }

  // Load configuration immediately
  loadSettingsFromStorage();

  // ==========================================================================
  // Custom Toast Alert System
  // ==========================================================================

  function showToast(title, message, type = 'success', duration = 4000) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Choose SVG icon based on toast status type
    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.5'><polyline points='20 6 9 17 4 12'/></svg>`;
    } else if (type === 'error') {
      iconSvg = `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.5'><circle cx='12' cy='12' r='10'/><line x1='12' y1='8' x2='12' y2='12'/><line x1='12' y1='16' x2='12.01' y2='16'/></svg>`;
    } else {
      iconSvg = `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.5'><circle cx='12' cy='12' r='10'/><line x1='12' y1='12' x2='12' y2='16'/><line x1='12' y1='8' x2='12.01' y2='8'/></svg>`;
    }
    
    toast.innerHTML = `
      <div class="toast-icon">${iconSvg}</div>
      <div class="toast-content">
        <h4 class="toast-title">${title}</h4>
        <p class="toast-message">${message}</p>
      </div>
      <button class="toast-close" aria-label="Close Notification">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
      <div class="toast-progress"></div>
    `;
    
    // Close button logic
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
      dismissToast(toast);
    });
    
    // Set timer progress speed in CSS
    const progressEl = toast.querySelector('.toast-progress');
    progressEl.style.animationDuration = `${duration}ms`;
    
    // Add to container
    toastContainer.appendChild(toast);
    
    // Automatically trigger dismissal after timeout
    const timeoutId = setTimeout(() => {
      dismissToast(toast);
    }, duration);
    
    // Store timeout ID to clear if dismissed early
    toast.dataset.timeoutId = timeoutId;
  }

  function dismissToast(toast) {
    if (toast.classList.contains('toast-fade-out')) return;
    
    // Clear automatic timer if dismissed manually
    if (toast.dataset.timeoutId) {
      clearTimeout(toast.dataset.timeoutId);
    }
    
    toast.classList.add('toast-fade-out');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }

  // ==========================================================================
  // Form Actions: Submit (Validation) and Reset
  // ==========================================================================

  // Submit Action with Validation Checking
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.classList.add('submitted');
    
    // Validate everything
    const isProfileNameValid = validateDisplayName(true);
    const isProfileEmailValid = validateEmail(true);
    const arePasswordsValid = validatePasswords();
    
    const isFormValid = isProfileNameValid && isProfileEmailValid && arePasswordsValid;
    
    if (!isFormValid) {
      // Find where the error is and switch tabs to draw attention
      if (!isProfileNameValid || !isProfileEmailValid) {
        switchTab('profile-tab');
        
        // Shake the invalid field
        const invalidField = !isProfileNameValid ? displayNameInput : emailInput;
        invalidField.closest('.form-group').classList.add('shake-element');
        invalidField.focus();
        
        setTimeout(() => {
          invalidField.closest('.form-group').classList.remove('shake-element');
        }, 500);
        
      } else if (!arePasswordsValid) {
        switchTab('security-tab');
        
        const invalidField = currentPasswordInput.value === '' && newPasswordInput.value !== '' ? 
                             currentPasswordInput : (newPasswordInput.closest('.field-error') ? newPasswordInput : confirmPasswordInput);
        
        invalidField.closest('.form-group').classList.add('shake-element');
        invalidField.focus();
        
        setTimeout(() => {
          invalidField.closest('.form-group').classList.remove('shake-element');
        }, 500);
      }
      
      showToast('Validation Error', 'Some form fields contain errors. Please review and correct them.', 'error');
      return;
    }
    
    // Form is completely valid, run submit visual indicator
    submitBtn.disabled = true;
    btnSpinner.classList.remove('hidden');
    btnText.textContent = 'Saving Changes...';
    
    // Simulate server POST save operation delay
    setTimeout(() => {
      // Save settings to LocalStorage
      saveSettingsToStorage();
      
      // Clear security inputs after successful save for protection
      currentPasswordInput.value = '';
      newPasswordInput.value = '';
      confirmPasswordInput.value = '';
      checkPasswordStrength();
      
      // Reset state styles
      resetFieldState(currentPasswordInput);
      resetFieldState(newPasswordInput);
      resetFieldState(confirmPasswordInput);
      form.classList.remove('submitted');
      
      // Re-enable buttons and hide spinner
      submitBtn.disabled = false;
      btnSpinner.classList.add('hidden');
      btnText.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
          <polyline points="17 21 17 13 7 13 7 21"/>
          <polyline points="7 3 7 8 15 8"/>
        </svg>
        Save Changes
      `;
      
      showToast('Settings Saved', 'Your system preferences and account profile have been successfully updated.', 'success');
    }, 1500);
  });

  // Reset Button Action
  resetBtn.addEventListener('click', () => {
    // Clear validation classes
    form.classList.remove('submitted');
    const allGroups = form.querySelectorAll('.form-group');
    allGroups.forEach(group => {
      group.classList.remove('field-error');
      group.classList.remove('field-success');
    });
    
    // Remove avatar custom error
    avatarError.textContent = '';
    
    // Restore default/stored values
    loadSettingsFromStorage();
    
    // Clear validation warnings
    checkPasswordStrength();
    
    showToast('Form Reset', 'Your changes have been discarded, and settings restored to their saved state.', 'warning');
  });

});
