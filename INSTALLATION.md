# Installation Guide

## Prerequisites

1. Google Chrome or Chromium-based browser (Edge, Brave, etc.)
2. Groq API key ([Get one here](https://console.groq.com/))

## Step 1: Generate Icons

Before loading the extension, you need to generate the required icon files:

1. Open `icons/generate-icons.html` in your web browser
2. The icons will auto-generate
3. Click "Download" under each icon
4. Save the files as:
   - `icon16.png`
   - `icon32.png`
   - `icon48.png`
   - `icon128.png`
5. Place all files in the `icons/` directory

## Step 2: Load Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top right corner)
3. Click **Load unpacked**
4. Select the `BrowserAI` directory
5. The extension should now appear in your extensions list

## Step 3: Configure Extension

1. Click the extension icon in your Chrome toolbar (you may need to pin it first)
2. Enter your **Groq API key** in the settings popup
3. Select your preferred **language** (English or Spanish)
4. Click **Save Settings**
5. Optionally, click **Test API Key** to verify it works

## Step 4: Test It Out

1. Navigate to any website with text input fields (e.g., Google.com, Gmail, etc.)
2. Look for the small microphone icon inside text fields
3. Click the microphone icon to start recording
4. Speak your text clearly
5. Click the microphone icon again to stop recording
6. The transcribed text should appear in the field

## Troubleshooting

### No microphone icon appears

- Refresh the page after installing the extension
- Check that the text field is visible and editable
- Open Chrome DevTools Console (F12) and look for any errors

### Recording doesn't work

- Allow microphone permissions when prompted
- Check your system microphone settings
- Ensure your microphone is working in other applications

### Transcription fails

- Verify your Groq API key is correct
- Check your internet connection
- Ensure you have API credits available on Groq
- Try testing the API key in the extension settings

### Microphone icon is in the wrong position

- Refresh the page
- Try resizing the browser window
- The extension works best with standard input fields

## Getting a Groq API Key

1. Visit [https://console.groq.com/](https://console.groq.com/)
2. Sign up for a free account
3. Navigate to the **API Keys** section
4. Click **Create API Key**
5. Copy the key (you won't be able to see it again!)
6. Paste it into the extension settings

## Privacy & Security

- Your API key is stored securely in Chrome's sync storage
- Audio is only sent to Groq's servers for transcription
- No data is stored or logged by this extension
- Audio is transmitted via HTTPS

## Uninstallation

1. Go to `chrome://extensions/`
2. Find "Voice Dictation" extension
3. Click **Remove**
4. Your saved settings will be deleted automatically

## Support

For issues or questions:
- Check the [GitHub Issues](https://github.com/algoldbe/BrowserAI/issues)
- Read the [Groq API Documentation](https://console.groq.com/docs)
