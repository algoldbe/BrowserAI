# Testing Guide

This guide helps you test the Voice Dictation Chrome extension thoroughly.

## Pre-Testing Checklist

- [ ] Extension installed successfully in Chrome
- [ ] Icons generated and placed in `icons/` directory
- [ ] Groq API key configured in extension settings
- [ ] Microphone permissions granted to Chrome

## Test Cases

### 1. Extension Installation

**Test:** Install the extension in Chrome
- [ ] Extension appears in `chrome://extensions/`
- [ ] Extension icon visible in toolbar (may need to pin)
- [ ] No console errors in extension popup

### 2. Settings Configuration

**Test:** Configure API key and language

Steps:
1. Click extension icon
2. Enter Groq API key
3. Select language
4. Click "Save Settings"

Expected Results:
- [ ] Settings save successfully
- [ ] Success message appears
- [ ] Settings persist after closing popup

**Test:** API Key validation
- [ ] Test API Key button works
- [ ] Valid key shows success message
- [ ] Invalid key shows error message

### 3. Microphone Icon Injection

**Test:** Verify icons appear in text fields

Visit these pages and check for microphone icons:
- [ ] Google.com search box
- [ ] Gmail compose window
- [ ] Twitter/X compose tweet
- [ ] Facebook post creation
- [ ] Reddit comment box
- [ ] Any website with `<input type="text">`
- [ ] Any website with `<textarea>`

### 4. Recording Functionality

**Test:** Start/stop recording

Steps:
1. Navigate to any page with text input
2. Click microphone icon
3. Allow microphone access (first time only)
4. Observe recording state

Expected Results:
- [ ] Browser requests microphone permission
- [ ] Microphone icon changes to red/recording state
- [ ] Pulsing animation visible
- [ ] Tooltip changes to "Click to stop recording"

### 5. Voice Transcription

**Test:** English transcription

Steps:
1. Start recording
2. Say: "Hello, this is a test of the voice dictation extension"
3. Stop recording
4. Wait for transcription

Expected Results:
- [ ] Processing indicator appears
- [ ] Transcribed text appears in field
- [ ] Text is accurate
- [ ] Microphone icon returns to normal state

**Test:** Spanish transcription

Steps:
1. Change language to Spanish in settings
2. Start recording
3. Say: "Hola, esta es una prueba de la extensión de dictado por voz"
4. Stop recording

Expected Results:
- [ ] Spanish text correctly transcribed
- [ ] Accents and special characters preserved

### 6. Edge Cases

**Test:** Empty recording
- [ ] Record for less than 1 second
- [ ] Extension handles gracefully

**Test:** Long recording
- [ ] Record for 30+ seconds
- [ ] Transcription works correctly

**Test:** Multiple fields
- [ ] Test on page with multiple input fields
- [ ] Each field has its own microphone icon
- [ ] Recording in one field doesn't affect others

**Test:** Dynamic content
- [ ] Test on single-page application (e.g., Gmail)
- [ ] Icons appear on dynamically added fields
- [ ] Icons update position on field resize

**Test:** Contenteditable elements
- [ ] Test on `contenteditable` div
- [ ] Text inserts correctly
- [ ] Formatting preserved

### 7. Error Handling

**Test:** No API key configured
- [ ] Appropriate error message shown
- [ ] User directed to configure settings

**Test:** Invalid API key
- [ ] API error caught and displayed
- [ ] User-friendly error message shown

**Test:** No microphone access
- [ ] Permission denial handled gracefully
- [ ] User informed to grant permissions

**Test:** Network error
- [ ] Offline/network issues handled
- [ ] Timeout errors caught

**Test:** Rate limiting
- [ ] Multiple rapid requests handled
- [ ] Rate limit error displayed if hit

### 8. UI/UX Testing

**Test:** Button positioning
- [ ] Icon appears in correct position
- [ ] Icon doesn't obscure text
- [ ] Icon visible on light backgrounds
- [ ] Icon visible on dark backgrounds
- [ ] Icon updates position on scroll
- [ ] Icon updates position on resize

**Test:** Visual feedback
- [ ] Hover effect works
- [ ] Recording animation smooth
- [ ] Processing animation visible
- [ ] Transitions smooth

**Test:** Accessibility
- [ ] Tooltips are descriptive
- [ ] Keyboard navigation possible
- [ ] Screen reader compatible (basic)

### 9. Cross-Browser Testing

Test on multiple Chromium-based browsers:
- [ ] Google Chrome (latest)
- [ ] Microsoft Edge (latest)
- [ ] Brave Browser (latest)
- [ ] Opera (latest)

### 10. Performance Testing

**Test:** Memory usage
- [ ] Extension doesn't leak memory
- [ ] Background script doesn't accumulate data
- [ ] Content script cleans up properly

**Test:** Speed
- [ ] Icon injection is fast (<500ms)
- [ ] Recording starts immediately
- [ ] Transcription completes in reasonable time

## Test Websites

Here are some websites to test the extension:

1. **Google Search**: https://google.com
2. **Gmail**: https://mail.google.com
3. **Twitter/X**: https://twitter.com
4. **Reddit**: https://reddit.com
5. **Discord**: https://discord.com
6. **Slack**: https://slack.com
7. **GitHub Issues**: https://github.com
8. **Medium**: https://medium.com
9. **WordPress**: Any WordPress site
10. **Custom Forms**: Any website with forms

## Reporting Issues

When reporting issues, include:
- Chrome version
- Extension version
- Steps to reproduce
- Expected vs actual behavior
- Console errors (if any)
- Screenshots (if relevant)

## Testing Checklist Summary

Before marking the extension as ready:
- [ ] All test cases pass
- [ ] No console errors
- [ ] Documentation complete
- [ ] README accurate
- [ ] Installation guide works
- [ ] API key security verified
- [ ] Privacy considerations met
