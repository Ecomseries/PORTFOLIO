const express = require('express');
const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const ROOT = path.resolve(__dirname);
const PORT = process.env.PORT || 3000;

let knowledge = '';
let sentences = []; // array of sentence strings
let sentenceTF = []; // array of maps: term -> tf (term frequency in sentence)
let idf = {}; // term -> idf
let vocab = new Set();

async function buildKnowledgeBase(){
  try{
    // read HTML site content (index.html) as text
    const indexPath = path.join(ROOT, 'index.html');
    const htmlText = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : '';

    // read CV PDF and extract text
    const cvPath = path.join(ROOT, 'cv.pdf');
    let cvText = '';
    if(fs.existsSync(cvPath)){
      const dataBuffer = fs.readFileSync(cvPath);
      try{
        const data = await pdf(dataBuffer);
        cvText = data && data.text ? data.text : '';
      }catch(e){
        console.warn('Failed to parse cv.pdf:', e.message);
        cvText = '';
      }
    }

    // minimal sanitization: remove HTML tags from htmlText
    const strippedHtml = htmlText.replace(/<[^>]+>/g, ' ');

    knowledge = (strippedHtml + '\n' + cvText).replace(/\s+/g, ' ').trim();
    console.log('Knowledge base built (chars):', knowledge.length);

    // build sentence list and TF/IDF for simple TF-IDF ranking
    sentences = knowledge.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => s.length > 20);
    const df = {};
    sentenceTF = sentences.map(s => {
      const words = s.toLowerCase().split(/\W+/).filter(w => w.length > 2);
      const tf = {};
      words.forEach(w => { vocab.add(w); tf[w] = (tf[w] || 0) + 1; });
      const seen = new Set(words);
      seen.forEach(w => { df[w] = (df[w] || 0) + 1; });
      return tf;
    });
    idf = {};
    const N = sentences.length || 1;
    Object.keys(df).forEach(term => { idf[term] = Math.log( (N + 1) / (df[term] + 1) ) + 1; });
  }catch(err){
    console.error('Error building knowledge base:', err);
  }
}

// simple helper: return top matching snippet(s) for a question using TF-IDF scoring
function answerQuestion(question){
  if(!knowledge || knowledge.length === 0) return "I'm sorry — I don't have the data loaded yet. Try again in a moment.";

  const q = String(question || '').toLowerCase();
  const queryWords = q.split(/\W+/).filter(w => w.length > 2);
  if(queryWords.length === 0) return "Could you rephrase that? I'm ready to help.";

  // compute query term frequencies
  const qtf = {};
  queryWords.forEach(w => { qtf[w] = (qtf[w] || 0) + 1; });

  // score each sentence by summing tf(term, sentence) * idf(term) * qtf(term)
  const scores = sentences.map((s, idx) => {
    const tf = sentenceTF[idx] || {};
    let score = 0;
    for(const term of Object.keys(qtf)){
      if(tf[term]){
        score += tf[term] * (idf[term] || 0) * qtf[term];
      }
    }
    return { s, score };
  });

  scores.sort((a,b) => b.score - a.score);
  const best = scores.filter(x => x.score > 0).slice(0,4);
  if(best.length === 0){
    return `I appreciate your question. While I don't have an exact match in my portfolio or CV, I'd be happy to discuss my technical expertise, project experience, or professional background. Feel free to ask about specific skills, technologies, or accomplishments.`;
  }

  const reply = best.map(b => b.s.trim()).join('\n\n');
  return `Here's what I found that might help:\n\n${reply}`;
}

// POST /ask endpoint
app.post('/ask', (req,res) => {
  const { question } = req.body || {};
  if(!question) return res.status(400).json({ error: 'Please provide a question in JSON body: { "question": "..." }' });
  try{
    const q = String(question || '').toLowerCase();

    // simple intent handling before fallback KB search
    const greetings = ['hello','hi','hey','greetings','good morning','good afternoon','good evening'];
    for(const g of greetings){
      if(q.includes(g)){
        const answer = `Thank you for reaching out. I'm here to provide detailed information about my professional experience, technical skills, and portfolio projects. What specific information would you like to know?`;
        return res.json({ bot: 'Eco', tone: 'professional', answer });
      }
    }

    if(q.includes('create client') || q.includes('new client') || q.includes('create a client') || q.includes('client profile')){
      const template = `I can help create a client profile. Here's a suggested template you can use:\n\nName:\nCompany:\nEmail:\nPhone:\nProject / Request Summary:\nBudget (if known):\nTimeline:\nNotes:`;
      return res.json({ bot: 'Eco', tone: 'friendly', answer: template });
    }

    if(q.includes('show cv') || q.includes('cv') || q.includes('resume')){
      const preview = knowledge ? knowledge.slice(0, 800) + (knowledge.length > 800 ? '...' : '') : "I apologize, but the CV is not currently available.";
      return res.json({ bot: 'Eco', tone: 'professional', answer: `Here is a summary of my professional background and qualifications:\n\n${preview}` });
    }

    // fallback to KB search
    const answer = answerQuestion(String(question));
    return res.json({ bot: 'Eco', tone: 'friendly', answer });
  }catch(err){
    console.error('Error handling /ask:', err);
    return res.status(500).json({ bot: 'Eco', tone: 'friendly', answer: "Sorry, something went wrong while processing your question. Try again in a moment." });
  }
});

// small utility: return short CV text
app.get('/cv-text', (req,res) => {
  if(!knowledge) return res.json({ text: '' });
  res.json({ text: knowledge.slice(0, 2000) });
});

// serve static assets (images, css, etc.)
app.use(express.static(ROOT));

buildKnowledgeBase().then(() => {
  app.listen(PORT, () => console.log(`Eco bot running on http://localhost:${PORT}/ (open root to use chat)`));
}).catch(err => {
  console.error('Failed to build knowledge base:', err);
  // still start the server so static site can be used
  app.listen(PORT, () => console.log(`Eco bot running (partial) on http://localhost:${PORT}/`));
});
