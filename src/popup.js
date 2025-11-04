// Popup script for Voice Dictation extension settings

document.addEventListener('DOMContentLoaded', () => {
  const apiKeyInput = document.getElementById('apiKey');
  const languageSelect = document.getElementById('language');
  const saveBtn = document.getElementById('saveBtn');
  const testBtn = document.getElementById('testBtn');
  const toggleApiKeyBtn = document.getElementById('toggleApiKey');
  const statusMessage = document.getElementById('statusMessage');

  // Load saved settings
  loadSettings();

  // Save button handler
  saveBtn.addEventListener('click', saveSettings);

  // Test button handler
  testBtn.addEventListener('click', testApiKey);

  // Toggle API key visibility
  toggleApiKeyBtn.addEventListener('click', toggleApiKeyVisibility);

  // Enter key to save
  apiKeyInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      saveSettings();
    }
  });

  /**
   * Load settings from Chrome storage
   */
  async function loadSettings() {
    try {
      const settings = await chrome.storage.sync.get(['groqApiKey', 'language']);

      if (settings.groqApiKey) {
        apiKeyInput.value = settings.groqApiKey;
      }

      if (settings.language) {
        languageSelect.value = settings.language;
      } else {
        languageSelect.value = 'en'; // default
      }

    } catch (error) {
      showMessage('Error loading settings: ' + error.message, 'error');
    }
  }

  /**
   * Save settings to Chrome storage
   */
  async function saveSettings() {
    const apiKey = apiKeyInput.value.trim();
    const language = languageSelect.value;

    // Validate API key
    if (!apiKey) {
      showMessage('Please enter your Groq API key', 'error');
      apiKeyInput.focus();
      return;
    }

    // Basic API key format validation
    if (apiKey.length < 20) {
      showMessage('API key seems too short. Please check it.', 'error');
      return;
    }

    // Show saving message
    showMessage('Saving...', 'info');
    saveBtn.disabled = true;

    try {
      // Save to storage
      await chrome.storage.sync.set({
        groqApiKey: apiKey,
        language: language
      });

      showMessage('Settings saved successfully!', 'success');

      // Auto-hide success message after 3 seconds
      setTimeout(() => {
        hideMessage();
      }, 3000);

    } catch (error) {
      showMessage('Error saving settings: ' + error.message, 'error');
    } finally {
      saveBtn.disabled = false;
    }
  }

  /**
   * Test API key with Groq
   */
  async function testApiKey() {
    const apiKey = apiKeyInput.value.trim();

    if (!apiKey) {
      showMessage('Please enter your API key first', 'error');
      return;
    }

    showMessage('Testing API key...', 'info');
    testBtn.disabled = true;

    try {
      // Test by fetching models list
      const response = await fetch('https://api.groq.com/openai/v1/models', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });

      if (response.ok) {
        showMessage('API key is valid!', 'success');

        // Auto-hide success message
        setTimeout(() => {
          hideMessage();
        }, 3000);
      } else {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error?.message || 'Invalid API key';
        showMessage('API key test failed: ' + errorMessage, 'error');
      }

    } catch (error) {
      showMessage('Error testing API key: ' + error.message, 'error');
    } finally {
      testBtn.disabled = false;
    }
  }

  /**
   * Toggle API key visibility
   */
  function toggleApiKeyVisibility() {
    if (apiKeyInput.type === 'password') {
      apiKeyInput.type = 'text';
      toggleApiKeyBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
          <line x1="1" y1="1" x2="23" y2="23"></line>
        </svg>
      `;
      toggleApiKeyBtn.title = 'Hide API key';
    } else {
      apiKeyInput.type = 'password';
      toggleApiKeyBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
          <circle cx="12" cy="12" r="3"></circle>
        </svg>
      `;
      toggleApiKeyBtn.title = 'Show API key';
    }
  }

  /**
   * Show status message
   */
  function showMessage(message, type = 'info') {
    statusMessage.textContent = message;
    statusMessage.className = 'status-message ' + type;
    statusMessage.style.display = 'block';
  }

  /**
   * Hide status message
   */
  function hideMessage() {
    statusMessage.style.display = 'none';
  }
});
