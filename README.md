# KBCmini

A Kaun Banega Crorepati quiz game in the browser, with AI-generated questions powered by the Gemini API.

## Features

- 25 questions across GK, Sports, Mathematics, Politics and Science, with rising difficulty
- Prize ladder up to ₹10 crore, with safe checkpoints every 5 questions
- 60-second timer per question
- Lifelines: 50:50, Extra Time and Skip Question (one use each)
- Built-in questions as a fallback if AI generation fails

## Tech stack

HTML, CSS, JavaScript, Node.js, Express.js and the Gemini API

## Getting started

You need Node.js 20.6 or newer and a key from [Google AI Studio](https://aistudio.google.com/apikey).

```bash
git clone https://github.com/AEleas76/KBCmini.git
cd KBCmini
npm install
```

Create a file named `.env` in the project folder:

```
GEMINI_API_KEY=your_api_key
# Optional: use a different model
# GEMINI_MODEL=gemini-3.5-flash-lite
```

Start the server and open http://localhost:3000.

```bash
npm start
```

## Project structure

```
├── public/
│   └── index.html    # Game interface and logic
├── server.js         # Express server and question generation
├── package.json
├── .env.example
└── .gitignore
```

## Limitations

- AI-generated answers are checked for format, not factual accuracy.
- Answers are checked in the browser, so they can be seen in developer tools.
