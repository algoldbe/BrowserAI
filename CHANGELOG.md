# Changelog

All notable changes to the Voice Dictation Chrome Extension will be documented in this file.

## [1.0.0] - 2025-11-04

### Added
- Initial release of Voice Dictation Chrome Extension
- Voice-to-text transcription using Groq's Whisper v3 model
- Support for multiple languages (English, Spanish, French, German, Italian, Portuguese, Dutch, Polish, Russian, Chinese, Japanese, Korean)
- Automatic microphone icon injection into text fields
- Real-time recording with visual feedback
- Listening animation during recording
- Processing indicator during transcription
- Secure API key storage in Chrome sync storage
- Settings popup for configuration
- API key validation and testing
- Support for input, textarea, and contenteditable elements
- Dynamic field detection (works with SPAs)
- Responsive button positioning
- Cross-browser compatibility (Chrome, Edge, Brave, Opera)

### Features
- **Auto-detection**: Automatically detects all text input fields on any webpage
- **Visual Feedback**: Recording animation with pulsing effect
- **Multi-language**: Support for 12+ languages
- **Privacy**: Secure local storage of API keys
- **Fast Transcription**: Powered by Groq's ultra-fast inference
- **Universal**: Works on any website with text input fields

### Technical
- Chrome Extension Manifest V3
- Web Audio API for recording
- Groq API integration with Whisper Large V3
- MutationObserver for dynamic content
- FormData for audio upload
- Responsive positioning system

### Documentation
- Complete README with features and installation
- Detailed installation guide (INSTALLATION.md)
- Comprehensive testing guide (TESTING.md)
- Icon generation tool (HTML)
- Inline code documentation

## [Unreleased]

### Planned Features
- [ ] Keyboard shortcuts for quick recording
- [ ] Multiple language auto-detection
- [ ] Custom voice commands
- [ ] Punctuation commands ("period", "comma", etc.)
- [ ] Undo/redo functionality
- [ ] Recording history
- [ ] Offline mode with local transcription
- [ ] Custom styling options
- [ ] Dark mode support
- [ ] Analytics and usage statistics
- [ ] Multi-model support (other Whisper versions)
- [ ] Real-time streaming transcription
- [ ] Voice activity detection (auto-start/stop)
