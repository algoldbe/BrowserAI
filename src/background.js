// Background Service Worker for Voice Dictation Extension
// Handles API calls to Groq and manages extension state

// Import GroqClient (note: in Manifest V3, we need to use importScripts or inline the code)
// For now, we'll inline a simplified version

class BackgroundService {
  constructor() {
    this.init();
  }

  init() {
    // Listen for messages from content scripts
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'transcribe') {
        this.handleTranscription(request.audio, sendResponse);
        return true; // Keep channel open for async response
      }

      if (request.action === 'testApiKey') {
        this.testApiKey(sendResponse);
        return true;
      }
    });

    // Listen for extension installation
    chrome.runtime.onInstalled.addListener((details) => {
      if (details.reason === 'install') {
        this.onInstall();
      } else if (details.reason === 'update') {
        this.onUpdate();
      }
    });
  }

  async handleTranscription(base64Audio, sendResponse) {
    try {
      // Get configuration from storage
      const config = await chrome.storage.sync.get(['groqApiKey', 'language']);

      if (!config.groqApiKey) {
        sendResponse({
          success: false,
          error: 'API key not configured'
        });
        return;
      }

      const language = config.language || 'en';

      // Convert base64 to blob
      const audioBlob = await this.base64ToBlob(base64Audio);

      // Call Groq API
      const result = await this.transcribeWithGroq(audioBlob, config.groqApiKey, language);

      sendResponse(result);

    } catch (error) {
      console.error('Transcription error:', error);
      sendResponse({
        success: false,
        error: error.message
      });
    }
  }

  async transcribeWithGroq(audioBlob, apiKey, language) {
    try {
      // Create FormData for the API request
      const formData = new FormData();

      // Convert blob to File object
      const audioFile = new File([audioBlob], 'audio.webm', {
        type: audioBlob.type || 'audio/webm'
      });

      formData.append('file', audioFile);
      formData.append('model', 'whisper-large-v3');
      formData.append('language', language);
      formData.append('response_format', 'json');
      formData.append('temperature', '0');

      // Make API request
      const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error?.message || `API request failed with status ${response.status}`;

        // Provide more helpful error messages
        if (response.status === 401) {
          throw new Error('Invalid API key. Please check your Groq API key in the extension settings.');
        } else if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please try again in a moment.');
        } else if (response.status === 413) {
          throw new Error('Audio file too large. Please record a shorter message.');
        }

        throw new Error(errorMessage);
      }

      const result = await response.json();

      return {
        success: true,
        text: result.text,
        language: result.language,
        duration: result.duration
      };

    } catch (error) {
      console.error('Groq API Error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async base64ToBlob(base64String) {
    try {
      const byteCharacters = atob(base64String);
      const byteNumbers = new Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      return new Blob([byteArray], { type: 'audio/webm' });

    } catch (error) {
      console.error('Error converting base64 to blob:', error);
      throw new Error('Failed to process audio data');
    }
  }

  async testApiKey(sendResponse) {
    try {
      const config = await chrome.storage.sync.get(['groqApiKey']);

      if (!config.groqApiKey) {
        sendResponse({ valid: false, error: 'No API key configured' });
        return;
      }

      // Test with a minimal request
      const response = await fetch('https://api.groq.com/openai/v1/models', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${config.groqApiKey}`
        }
      });

      if (response.ok) {
        sendResponse({ valid: true });
      } else {
        sendResponse({ valid: false, error: 'Invalid API key' });
      }

    } catch (error) {
      sendResponse({ valid: false, error: error.message });
    }
  }

  onInstall() {
    // Set default configuration
    chrome.storage.sync.set({
      language: 'en',
      groqApiKey: ''
    });

    // Open options page
    chrome.runtime.openOptionsPage();
  }

  onUpdate() {
    console.log('Extension updated');
  }
}

// Initialize background service
new BackgroundService();

// Keep service worker alive (Manifest V3 workaround)
chrome.runtime.onConnect.addListener((port) => {
  if (port.name === 'keepAlive') {
    port.onDisconnect.addListener(() => {
      console.log('Port disconnected');
    });
  }
});
