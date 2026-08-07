# Elegante Wedding Invitation

A mobile-first bilingual wedding invitation built with React, Tailwind CSS and Motion for React (Framer Motion).

## Included

- Centered invitation layout with a maximum width of **430px**
- Clickable envelope poster
- MP4 intro animation played after the first click, with WebM fallback
- Background music starts on the same click and loops continuously
- Fixed bottom-right music button with play and pause states
- Fixed RU / KG language switch throughout the website
- Looping hero video with animated wedding text
- Textured paper backgrounds matching the supplied reference
- Gold venue section, illustrated venue cards and directions card
- Photo-sharing, dress-code, RSVP and closing sections
- Russian and Kyrgyz copy stored in one editable content file
- Framer Motion entrance and scroll-reveal animations
- Responsive desktop and mobile presentation

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

## Edit the wedding details

Open `src/content.js`. It contains:

- Couple names
- Wedding date and time
- Russian and Kyrgyz text
- Venue details and map URL
- Music, video and illustration paths
- Telegram photo-sharing URL

## Main styling files

- `src/styles.css` — layout, typography, backgrounds and responsive styling
- `src/components/IntroGate.jsx` — poster and 430px intro-video flow
- `src/components/LanguageToggle.jsx` — fixed RU/KG control
- `src/components/MusicToggle.jsx` — fixed play/pause control
- `src/App.jsx` — all invitation sections and interactions

## RSVP

The RSVP form currently demonstrates the complete front-end interaction. Connect `handleSubmit` in `src/App.jsx` to your API, Firebase, Supabase, Google Sheets or another backend to save responses.

## Browser autoplay behaviour

Browsers require a user action before audio can play. Clicking the invitation poster provides that action, starts the intro MP4, and starts the looping MP3. The hero video is muted and begins from the start after the intro ends.

## Intro reliability

`IntroGate.jsx` keeps the intro video in the DOM before the opening click. This preserves the browser's user gesture for playback. A duration-aware safety timeout also advances to the hero if the remote video is unavailable, preventing the page from remaining scroll-locked.
