# DyslexIA - Quick Start

## Prerequisites
- Node.js 18+ installed
- `ANTHROPIC_API_KEY` environment variable set

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Set environment variable (Windows PowerShell)
$env:ANTHROPIC_API_KEY = "your-api-key-here"

# Or (Windows CMD)
set ANTHROPIC_API_KEY=your-api-key-here

# Or create .env.local file in root:
# ANTHROPIC_API_KEY=your-api-key-here

# 3. Start development server
npm run dev

# 4. Open browser
# http://localhost:3000
```

## Build for Production

```bash
npm run build
npm start
```

## Features
- OCR with Claude Vision
- Text explanation in Darija Moroccan
- Syllable highlighting for dyslexic readers
- Voice reading support
