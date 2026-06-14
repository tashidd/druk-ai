# 🐉 Druk AI · འབྲུག་མཉམ་འབྲེལ།

A bilingual Dzongkha–English AI assistant for the Kingdom of Bhutan.  
Powered by Claude (Anthropic).

---

## Features

- 💬 **Chat mode** — Bilingual responses in Dzongkha script + English
- 🔄 **Translate mode** — Translate between Dzongkha and English
- 🇧🇹 Culturally grounded in GNH, Tsa-Wa-Sum, and Bhutanese tradition

---

## Setup

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/druk-ai.git
cd druk-ai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Add your API key

Copy the example env file and add your Anthropic API key:

```bash
cp .env.example .env
```

Then edit `.env`:

```
VITE_ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxx
```

Get your API key at: https://console.anthropic.com

### 4. Run locally

```bash
npm run dev
```

Open http://localhost:5173

---

## Deploy to Vercel

### Option A — Vercel CLI

```bash
npm install -g vercel
vercel
```

When prompted, add your environment variable:
- Key: `VITE_ANTHROPIC_API_KEY`
- Value: your Anthropic API key

### Option B — Vercel Dashboard (Recommended)

1. Push this repo to GitHub
2. Go to https://vercel.com → New Project
3. Import your GitHub repo
4. Under **Environment Variables**, add:
   - `VITE_ANTHROPIC_API_KEY` = your key
5. Click **Deploy**

Your app will be live at `https://druk-ai.vercel.app` (or similar)

---

## Project Structure

```
druk-ai/
├── src/
│   ├── App.jsx       # Main app component
│   ├── main.jsx      # React entry point
│   └── index.css     # Global styles
├── index.html
├── vite.config.js
├── package.json
├── .env.example
└── .gitignore
```

---

## Beta Testing

Share your Vercel URL with testers. No install needed — just open the link.

For feedback, consider using:
- Google Forms for structured feedback
- WhatsApp group for quick beta tester communication

---

བཀྲ་ཤིས་བདེ་ལེགས། · *Tashi Delek*
