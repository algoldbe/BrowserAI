// Content script for injecting microphone icons into text fields

class VoiceDictation {
  constructor() {
    this.activeField = null;
    this.isRecording = false;
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.micButtons = new Map();
    this.init();
  }

  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.injectIcons());
    } else {
      this.injectIcons();
    }

    // Watch for dynamically added text fields
    this.observeDOMChanges();
  }

  injectIcons() {
    // Find all text input fields
    const textFields = document.querySelectorAll(
      'input[type="text"], input[type="search"], input[type="email"], ' +
      'input:not([type]), textarea, [contenteditable="true"]'
    );

    textFields.forEach(field => {
      if (!this.micButtons.has(field) && this.isFieldVisible(field)) {
        this.addMicrophoneIcon(field);
      }
    });
  }

  isFieldVisible(field) {
    const style = window.getComputedStyle(field);
    return style.display !== 'none' &&
           style.visibility !== 'hidden' &&
           field.offsetWidth > 0 &&
           field.offsetHeight > 0;
  }

  addMicrophoneIcon(field) {
    // Create wrapper if field doesn't have position relative/absolute
    const fieldStyle = window.getComputedStyle(field);
    const hasPosition = fieldStyle.position === 'relative' ||
                       fieldStyle.position === 'absolute' ||
                       fieldStyle.position === 'fixed';

    // Create microphone button
    const micButton = document.createElement('div');
    micButton.className = 'voice-dictation-mic-button';
    micButton.innerHTML = this.getMicrophoneIconSVG();
    micButton.title = 'Click to start voice dictation';

    // Store reference
    this.micButtons.set(field, micButton);

    // Position the button
    this.positionMicButton(field, micButton);

    // Add click handler
    micButton.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      this.handleMicClick(field, micButton);
    });

    // Insert button into DOM
    if (field.parentNode) {
      field.parentNode.style.position = field.parentNode.style.position || 'relative';
      field.parentNode.insertBefore(micButton, field.nextSibling);
    }

    // Update position on window resize
    window.addEventListener('resize', () => this.positionMicButton(field, micButton));

    // Update position on field focus (handles dynamic styling)
    field.addEventListener('focus', () => {
      setTimeout(() => this.positionMicButton(field, micButton), 100);
    });
  }

  positionMicButton(field, micButton) {
    const rect = field.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    // Position button at the right side of the input
    micButton.style.position = 'absolute';
    micButton.style.top = `${rect.top + scrollTop + (rect.height - 24) / 2}px`;
    micButton.style.left = `${rect.left + scrollLeft + rect.width - 32}px`;
    micButton.style.zIndex = '999999';
  }

  getMicrophoneIconSVG() {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
        <line x1="12" y1="19" x2="12" y2="23"></line>
        <line x1="8" y1="23" x2="16" y2="23"></line>
      </svg>
    `;
  }

  getListeningAnimationSVG() {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10" class="voice-dictation-pulse"/>
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" fill="white"></path>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke="white" fill="none"></path>
        <line x1="12" y1="19" x2="12" y2="23" stroke="white"></line>
        <line x1="8" y1="23" x2="16" y2="23" stroke="white"></line>
      </svg>
    `;
  }

  async handleMicClick(field, micButton) {
    if (this.isRecording) {
      // Stop recording
      this.stopRecording(field, micButton);
    } else {
      // Start recording
      await this.startRecording(field, micButton);
    }
  }

  async startRecording(field, micButton) {
    try {
      // Check if API key is configured
      const config = await chrome.storage.sync.get(['groqApiKey', 'language']);

      if (!config.groqApiKey) {
        alert('Please configure your Groq API key in the extension settings.');
        return;
      }

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      this.activeField = field;
      this.isRecording = true;
      this.audioChunks = [];

      // Update button appearance
      micButton.classList.add('recording');
      micButton.innerHTML = this.getListeningAnimationSVG();
      micButton.title = 'Click to stop recording';

      // Create MediaRecorder
      this.mediaRecorder = new MediaRecorder(stream);

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        this.processRecording(field, micButton);
        stream.getTracks().forEach(track => track.stop());
      };

      this.mediaRecorder.start();

    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Could not access microphone. Please grant microphone permissions.');
    }
  }

  stopRecording(field, micButton) {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
      this.isRecording = false;

      // Update button appearance
      micButton.classList.remove('recording');
      micButton.innerHTML = this.getMicrophoneIconSVG();
      micButton.title = 'Click to start voice dictation';
    }
  }

  async processRecording(field, micButton) {
    try {
      // Show processing state
      micButton.classList.add('processing');
      micButton.title = 'Processing...';

      // Create audio blob
      const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });

      // Send to background script for transcription
      const result = await this.sendToBackground(audioBlob);

      if (result.success && result.text) {
        this.insertText(field, result.text);
      } else {
        alert('Transcription failed: ' + (result.error || 'Unknown error'));
      }

    } catch (error) {
      console.error('Error processing recording:', error);
      alert('Error processing recording: ' + error.message);
    } finally {
      // Reset button state
      micButton.classList.remove('processing');
      micButton.title = 'Click to start voice dictation';
    }
  }

  async sendToBackground(audioBlob) {
    return new Promise((resolve) => {
      // Convert blob to base64
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Audio = reader.result.split(',')[1];

        // Send message to background script
        chrome.runtime.sendMessage({
          action: 'transcribe',
          audio: base64Audio
        }, (response) => {
          resolve(response || { success: false, error: 'No response from background script' });
        });
      };
      reader.readAsDataURL(audioBlob);
    });
  }

  insertText(field, text) {
    if (field.isContentEditable) {
      // Handle contenteditable elements
      field.focus();
      const selection = window.getSelection();
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(document.createTextNode(text));
      range.collapse(false);
    } else {
      // Handle input/textarea elements
      const start = field.selectionStart || 0;
      const end = field.selectionEnd || 0;
      const currentValue = field.value;

      field.value = currentValue.substring(0, start) + text + currentValue.substring(end);

      // Set cursor position after inserted text
      const newPosition = start + text.length;
      field.selectionStart = newPosition;
      field.selectionEnd = newPosition;

      // Trigger input event for frameworks like React
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  observeDOMChanges() {
    const observer = new MutationObserver((mutations) => {
      // Debounce the injection to avoid too many calls
      clearTimeout(this.injectionTimeout);
      this.injectionTimeout = setTimeout(() => {
        this.injectIcons();
      }, 500);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }
}

// Initialize when script loads
new VoiceDictation();
