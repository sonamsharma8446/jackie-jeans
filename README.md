# Jackie Jeans – Fit Quiz Onboarding

A production-quality onboarding experience for Jackie Jeans — a premium denim brand.

## Features

- **Manual Fit Quiz** — 10-step guided questionnaire with dynamic brand-size questions
- **AI Voice Stylist** — Conversational voice interface using Web Speech API
- **Dark Mode** — Persisted dark/light theme toggle
- **Progress Persistence** — Answers saved to `localStorage` automatically
- **Fit Profile Summary** — Confidence score + editable summary before completion
- **Confetti + Redirect** — Celebration on completion, auto-redirects to jackie-jeans.vercel.app

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- React Router v6
- Web Speech API (SpeechRecognition + SpeechSynthesis)

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
```

## Deploy to Vercel

```bash
npm i -g vercel
vercel --prod
```

## Voice Stylist

The AI Voice Stylist uses the browser's built-in Speech Recognition and Synthesis APIs. **Requires Chrome or Edge** for full support. The stylist understands:

- Natural height expressions: "five foot six", "5'6"
- Measurements: "thirty two inches", "32"
- Brand names spoken naturally: "I usually wear Levi's and Zara"
- Skip, repeat, back commands
- Affirmative/negative responses

## Folder Structure

```
src/
  components/
    ui/         ← Shared UI: Logo, ProgressBar, Confetti, etc.
    quiz/       ← Quiz step components + Summary
  pages/        ← LandingPage, QuizPage, VoicePage, CompletePage
  context/      ← QuizContext (state management)
  services/     ← VoiceService + speech parsing utilities
  data/         ← Quiz data (heights, brands, sizes, etc.)
  types/        ← TypeScript interfaces
```
