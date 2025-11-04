// Groq API Client for Whisper v3 Transcription

class GroqClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.groq.com/openai/v1';
    this.model = 'whisper-large-v3';
  }

  /**
   * Transcribe audio using Groq's Whisper v3 model
   * @param {Blob} audioBlob - The audio blob to transcribe
   * @param {string} language - Language code (e.g., 'en' for English, 'es' for Spanish)
   * @returns {Promise<Object>} Transcription result
   */
  async transcribe(audioBlob, language = 'en') {
    try {
      // Create FormData for multipart upload
      const formData = new FormData();

      // Convert blob to a File object with proper extension
      const audioFile = new File([audioBlob], 'audio.webm', {
        type: audioBlob.type || 'audio/webm'
      });

      formData.append('file', audioFile);
      formData.append('model', this.model);
      formData.append('language', language);
      formData.append('response_format', 'json');

      // Optional: Add temperature for consistency
      formData.append('temperature', '0');

      const response = await fetch(`${this.baseUrl}/audio/transcriptions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error?.message ||
          `API request failed with status ${response.status}`
        );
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

  /**
   * Transcribe audio from base64 encoded string
   * @param {string} base64Audio - Base64 encoded audio data
   * @param {string} language - Language code
   * @returns {Promise<Object>} Transcription result
   */
  async transcribeFromBase64(base64Audio, language = 'en') {
    try {
      // Convert base64 to blob
      const byteCharacters = atob(base64Audio);
      const byteNumbers = new Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      const audioBlob = new Blob([byteArray], { type: 'audio/webm' });

      return await this.transcribe(audioBlob, language);

    } catch (error) {
      console.error('Error converting base64 to blob:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Test the API key by making a simple request
   * @returns {Promise<boolean>} True if API key is valid
   */
  async testApiKey() {
    try {
      // Create a minimal test audio blob (silence)
      const audioContext = new AudioContext();
      const buffer = audioContext.createBuffer(1, 44100 * 0.1, 44100);
      const blob = await this.audioBufferToBlob(buffer);

      const result = await this.transcribe(blob, 'en');
      return result.success;

    } catch (error) {
      console.error('API key test failed:', error);
      return false;
    }
  }

  /**
   * Helper to convert AudioBuffer to Blob
   */
  async audioBufferToBlob(audioBuffer) {
    return new Promise((resolve) => {
      const offlineContext = new OfflineAudioContext(
        audioBuffer.numberOfChannels,
        audioBuffer.length,
        audioBuffer.sampleRate
      );

      const source = offlineContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(offlineContext.destination);
      source.start();

      offlineContext.startRendering().then((renderedBuffer) => {
        const wav = this.audioBufferToWav(renderedBuffer);
        const blob = new Blob([wav], { type: 'audio/wav' });
        resolve(blob);
      });
    });
  }

  /**
   * Convert AudioBuffer to WAV format
   */
  audioBufferToWav(buffer) {
    const length = buffer.length * buffer.numberOfChannels * 2 + 44;
    const arrayBuffer = new ArrayBuffer(length);
    const view = new DataView(arrayBuffer);
    const channels = [];
    let offset = 0;
    let pos = 0;

    // Write WAV header
    const setUint16 = (data) => {
      view.setUint16(pos, data, true);
      pos += 2;
    };
    const setUint32 = (data) => {
      view.setUint32(pos, data, true);
      pos += 4;
    };

    // RIFF identifier
    setUint32(0x46464952);
    // File length
    setUint32(length - 8);
    // RIFF type
    setUint32(0x45564157);
    // Format chunk identifier
    setUint32(0x20746d66);
    // Format chunk length
    setUint32(16);
    // Sample format (raw)
    setUint16(1);
    // Channel count
    setUint16(buffer.numberOfChannels);
    // Sample rate
    setUint32(buffer.sampleRate);
    // Byte rate
    setUint32(buffer.sampleRate * 2 * buffer.numberOfChannels);
    // Block align
    setUint16(buffer.numberOfChannels * 2);
    // Bits per sample
    setUint16(16);
    // Data chunk identifier
    setUint32(0x61746164);
    // Data chunk length
    setUint32(length - pos - 4);

    // Write audio data
    for (let i = 0; i < buffer.numberOfChannels; i++) {
      channels.push(buffer.getChannelData(i));
    }

    while (pos < length) {
      for (let i = 0; i < buffer.numberOfChannels; i++) {
        let sample = Math.max(-1, Math.min(1, channels[i][offset]));
        sample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
        view.setInt16(pos, sample, true);
        pos += 2;
      }
      offset++;
    }

    return arrayBuffer;
  }

  /**
   * Get available models
   */
  static getAvailableModels() {
    return [
      {
        id: 'whisper-large-v3',
        name: 'Whisper Large V3',
        description: 'Latest and most accurate Whisper model'
      }
    ];
  }

  /**
   * Get supported languages
   */
  static getSupportedLanguages() {
    return [
      { code: 'en', name: 'English' },
      { code: 'es', name: 'Spanish (Español)' },
      { code: 'fr', name: 'French (Français)' },
      { code: 'de', name: 'German (Deutsch)' },
      { code: 'it', name: 'Italian (Italiano)' },
      { code: 'pt', name: 'Portuguese (Português)' },
      { code: 'nl', name: 'Dutch (Nederlands)' },
      { code: 'pl', name: 'Polish (Polski)' },
      { code: 'ru', name: 'Russian (Русский)' },
      { code: 'zh', name: 'Chinese (中文)' },
      { code: 'ja', name: 'Japanese (日本語)' },
      { code: 'ko', name: 'Korean (한국어)' }
    ];
  }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GroqClient;
}
