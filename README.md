# KidBloom

> A bright, playful learning world that helps children practise speech, build positive habits, and celebrate progress.

KidBloom turns everyday learning into short, colourful activities. Children can explore speech practice, phonics, counting, animals, emotions, memory games, calming activities, and rewards in one friendly experience. 

![KidBloom dashboard](docs/screenshots/dashboard.png)

## Highlights

- **Core learning modules** for pronunciation, alphabet phonics, counting, shapes, colours, animals, listening, memory, good habits, emotions, and relaxation.
- **Speech practice tools** built on browser speech-recognition and speech-synthesis capabilities where supported.
- **Positive reinforcement** through stars, streaks, rewards, animated feedback, and a child-friendly interface.
- **Parent control centre** for viewing progress and session insights.
- **Personalised child profile** with language, favourite colour, favourite animal, and avatar choices.
- **Responsive React interface** styled with Tailwind CSS and playful animated visuals.

## Welcome experience

![KidBloom welcome screen](docs/screenshots/welcome-screen.png)

## Technology

- React 18 + TypeScript
- Vite 6
- Tailwind CSS
- Lucide React icons
- Canvas Confetti
- Web Speech API for browser-provided speech features

## Run locally

### Prerequisites

- Node.js 18 or newer
- npm

### Setup

```bash
git clone https://github.com/Dheeraj-kanna/Kid-Bloom.git
cd Kid-Bloom
npm install
npm run dev
```

Open the local address shown by Vite (normally `http://localhost:3000`).

### Production build

```bash
npm run build
npm run preview
```

## Project structure

```text
src/
  components/       # Screens, navigation, dashboards, and learning sessions
  components/sessions/
                    # Individual learning activities
  utils/            # Speech, sound, language, matching, and report helpers
  types/            # Shared TypeScript definitions
public/             # Video assets and favicon
docs/screenshots/   # README images
```

## Important note

KidBloom is currently a front-end prototype. Profiles, progress, and the parent PIN are stored in the browser’s local storage; this is not a replacement for secure account management or a clinical assessment tool.

## Contributors

- Devan
- Dheeraj Kanna
- Dhayanithi Maran
- Devadersan

---

Made with care for curious young learners!
