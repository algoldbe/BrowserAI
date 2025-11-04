# Voice Dictation Chrome Extension

A Chrome extension that enables voice dictation in any text field using Groq's Whisper v3 model.

## Features

- 🎤 Voice dictation in any text field on any website
- 🌍 Support for Spanish and English
- ⚡ Fast transcription using Groq's Whisper v3 model
- 🎨 Clean, intuitive UI with listening animation
- 🔒 Secure API key storage

## Installation

1. Clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the `BrowserAI` directory
5. The extension icon should appear in your Chrome toolbar

## Setup

1. Click the extension icon in the Chrome toolbar
2. Enter your Groq API key
3. Select your preferred language (Spanish or English)
4. Click "Save"

## Usage

1. Navigate to any webpage with text input fields
2. Click the microphone icon that appears in the text field
3. Allow microphone access when prompted
4. Speak your text
5. Click the microphone icon again to stop recording
6. The transcribed text will automatically appear in the field

## Getting a Groq API Key

1. Visit [Groq Cloud Console](https://console.groq.com/)
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key and paste it in the extension settings

## Technologies

- Chrome Extension Manifest V3
- Groq API (Whisper v3 model)
- Web Audio API for audio recording
- JavaScript ES6+

## Privacy

- Your API key is stored locally in Chrome's secure storage
- Audio is only sent to Groq's API for transcription
- No data is stored or logged by this extension

## License

MIT
