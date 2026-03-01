# Personal Assistant

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Full-page voice assistant web app with red/pink theme (#ff2e63, #ff4f81) on dark background (#121212)
- Fixed left sidebar listing all voice commands grouped by category (scrollable)
- Sidebar toggle button for mobile responsiveness
- Large animated microphone button that glows red when listening
- Chat/response text area with typing animation for assistant responses
- Web Speech API integration for voice recognition (SpeechRecognition) and speech synthesis (SpeechSynthesisUtterance)
- Command categories: Study, Web, Utility, Entertainment, System, Bonus
- All commands functional with appropriate browser actions (open URLs, JS APIs, etc.)
- Notes panel, tasks panel, stopwatch/timer UI, calendar overlay, camera overlay
- Theme switching (dark/light/pink)
- Volume control via keyboard/speech
- Battery status API integration
- Motivational quotes, jokes, programming jokes, horoscope responses
- Random number generator, coin flip
- Responsive design with smooth animations and gradient buttons

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend: minimal Motoko backend (no persistent data needed; app is mostly client-side)
2. Frontend:
   - App shell: sidebar + main content layout
   - Sidebar: categorized command list, scrollable, mobile toggle
   - Mic button: animated SVG/CSS with listening glow
   - Chat box: scrollable transcript with user/assistant message bubbles and typing animation
   - Web Speech API: SpeechRecognition for input, SpeechSynthesisUtterance for output
   - Command parser: match spoken text to commands, execute appropriate action
   - Overlays: notes, tasks, camera, calendar, stopwatch/timer
   - Theme switcher: CSS class toggling on body
   - Battery API: navigator.getBattery()
   - All 50+ commands implemented
