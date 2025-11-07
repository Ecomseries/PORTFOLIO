const video1 = document.getElementById('projectVideo1');
const video2 = document.getElementById('projectVideo2');
const video3 = document.getElementById('projectVideo3');

// Sidebar elements //
const sideBar = document.querySelector('.sidebar');
const menu = document.querySelector('.menu-icon');
const closeIcon = document.querySelector('.close-icon')


const hoverSign = document.querySelector('.hover-sign');

const videoList =[video1, video2, video3];

videoList.forEach (function(video){
    video.addEventListener("mouseover", function(){
        video.play()
        hoverSign.classList.add("active")
    })
    video.addEventListener("mouseout", function(){
    video.pause();
    hoverSign.classList.remove("active")
})
})

// Sidebar elements //
menu.addEventListener("click", function(){
    sideBar.classList.remove("close-sidebar")
    sideBar.classList.add("open-sidebar")
});

closeIcon.addEventListener("click", function(){
    sideBar.classList.remove("open-sidebar");
    sideBar.classList.add("close-sidebar");
    
})

// --- CV download analytics tracking ---
// Tracks clicks on the .cv-btn. If Google Analytics (gtag) is present it will send a download event.
// Falls back to analytics.js (ga) if present, otherwise logs to console and stores a local counter.
const cvBtn = document.querySelector('.cv-btn');
if (cvBtn) {
    cvBtn.addEventListener('click', function (e) {
        const fileHref = this.getAttribute('href') || 'cv';

        // Google Analytics 4 (gtag)
        if (window.gtag && typeof window.gtag === 'function') {
            try {
                gtag('event', 'download', {
                    'event_category': 'CV',
                    'event_label': fileHref
                });
            } catch (err) {
                console.warn('gtag send failed', err);
            }

        // Universal Analytics (analytics.js)
        } else if (window.ga && typeof window.ga === 'function') {
            try {
                ga('send', 'event', 'CV', 'download', fileHref);
            } catch (err) {
                console.warn('ga send failed', err);
            }

        } else {
            // Fallback: increment a local counter and log — useful for development without analytics
            const key = 'cv_download_count';
            const count = Number(localStorage.getItem(key) || 0) + 1;
            localStorage.setItem(key, count);
            console.log('CV download tracked (fallback).', { file: fileHref, count });
        }

        // Let the normal download proceed (no preventDefault)
    });
}

// --- Typing animation for hero roles ---
function startTyping(elementId, words, typeSpeed = 80, deleteSpeed = 40, pause = 1400){
    const el = document.getElementById(elementId);
    if(!el || !words || !words.length) return;
    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function tick(){
        const current = words[wordIndex];
        if(!deleting){
            charIndex++;
            el.textContent = current.slice(0, charIndex);
            if(charIndex === current.length){
                deleting = true;
                setTimeout(tick, pause);
                return;
            }
        } else {
            charIndex--;
            el.textContent = current.slice(0, charIndex);
            if(charIndex === 0){
                deleting = false;
                wordIndex = (wordIndex + 1) % words.length;
            }
        }
        const delay = deleting ? deleteSpeed : typeSpeed;
        setTimeout(tick, delay);
    }

    tick();
}

// start typing when DOM content loaded (safe if script runs before DOM)
document.addEventListener('DOMContentLoaded', function(){
    // roles to cycle through in the hero section
    startTyping('typed-roles', [
        'Front-End Developer',
        'Project Manager',
        'Technology Specialist with expertise in AI',
        'Web Developer',
        'Graphics Designer',
        'UI/UX Designer',
        'AI Essentials'
    ], 70, 40, 1400);
});