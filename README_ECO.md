# Eco — Local assistant

This is a lightweight local chatbot named "Eco" that reads the project's `index.html` and `cv.pdf` to answer questions. It's purposely simple and runs locally on your machine.

Files added:

- `eco-bot.js` — Node.js Express server that parses `cv.pdf` and `index.html` into a minimal knowledge base and exposes a `/ask` endpoint.
- `eco-chat.html` — Small web UI for chatting with Eco.
- `package.json` — Node dependencies (express, pdf-parse, cors).

How to run (PowerShell)

1. Open PowerShell and change to the project folder:

```powershell
cd "c:\Users\user\Desktop\BOSS P\Animated-Portfolio-main"
```

2. Install dependencies:

```powershell
npm install
```

3. Start Eco:

```powershell
npm start
```

4. Open the chat UI in your browser:

http://localhost:3000/

Notes

- Eco uses a very simple keyword/sentence lookup over the combined text of `index.html` and `cv.pdf`. It is not an LLM — the answers are pulled from matched sentences. This keeps everything local and fast.
- If `pdf-parse` fails to extract rich text (some PDFs are scanned images), Eco will still use the HTML site content.
- If you'd like Eco to give richer replies or to be hooked up to an LLM, I can add optional integration (requires API key and network access).

Want changes?

- I can alter which URLs Eco links to, improve the answer ranking, or add a small admin endpoint to refresh the knowledge base without restarting the server.
