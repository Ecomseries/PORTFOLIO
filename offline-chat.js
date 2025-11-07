// offline-chat.js
// Attempts to POST to /ask and falls back to local canned replies when unavailable.
(function(){
    async function askQuestion(question){
        // try server first
        try{
            const resp = await fetch('/ask', {
                method: 'POST',
                headers: {'Content-Type':'application/json'},
                body: JSON.stringify({question})
            });
            if(resp && resp.ok){
                try{ const j = await resp.json(); return j; }catch(e){ const txt = await resp.text().catch(()=>null); return {answer: txt || 'Received non-JSON response from server.'}; }
            }
        }catch(e){ /* network/server not available -> fall through to offline */ }

        // Offline fallback (simple canned responder)
        const q = (question || '').toString().trim().toLowerCase();
        // small simulated thinking delay
        const delay = (ms)=> new Promise(r=>setTimeout(r, ms));
        const now = async (obj)=>{ await delay(300 + Math.random()*400); return obj; };

        if(!q) return now({answer: "I didn't get a question — type something like 'What skills do you have?'"});

        // greetings
        if(/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(q)){
            return now({answer: "Hello! I'm the portfolio assistant. Ask about skills, projects, or say 'view more' to open the CV.", bot:'Eco', tone:'friendly'});
        }

        if(q.includes('cv') || q.includes('resume') || q.includes('view more') || q.includes('viewmore')){
            return now({answer: "You can view the full profile here: /view-more.html\n\nBrief: Full-stack developer with 8+ years. Specialties: HTML/CSS, JavaScript, React, Node.js, Python, databases.", bot:'Eco', tone:'informative'});
        }

        if(q.includes('skill') || q.includes('skills')){
            return now({answer: "Key skills: HTML, CSS, JavaScript, React, Node.js, Express, Python, Django, MongoDB, PostgreSQL, Docker.", bot:'Eco', tone:'informative'});
        }

        if(q.includes('project') || q.includes('portfolio')){
            return now({answer: "Projects highlighted: Animated Gaming Website, Modern Portfolio Website, Movie Landing Page. See the Projects section on this page for details.", bot:'Eco'});
        }

        // fallback default
        return now({answer: "I couldn't reach the server. To enable full answers, run: npm install; npm start in the project folder. Meanwhile, try asking about 'skills', 'projects', or 'view more'."});
    }

    // expose globally
    window.askQuestion = askQuestion;
})();
