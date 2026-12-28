// Navigation Bar
const nav = document.querySelector(".elements"); 
const button = document.querySelector(".rows"); 
const lines = document.querySelectorAll(".span"); 

function toggler() {
    nav.classList.toggle("sidebar"); 
    lines[0].classList.toggle("line-0"); 
    lines[1].classList.toggle("line-1"); 
    lines[2].classList.toggle("line-2"); 
}

button.addEventListener("click", toggler); 




//Secret Code

const text=document.querySelector('.text')
const secretDiv = document.querySelector('.secret-div')
// Returns elements associated with CSS class

const keys = []
const secretCode = ['t', 'h', 'e', 'd', 'i', 'v', 'i', 'n', 'e', 'o', 'r', 'd', 'e', 'r', 'enter']

const canvas = document.getElementById('secret')
const confettiSettings = { target:'secret', size: 1.4, max: 150}
const confetti = canvas && window.ConfettiGenerator ? new ConfettiGenerator(confettiSettings) : null; 

function keysDetector(e) {
    if (!confetti) return;
    if (e.key.length>1 && e.key !=='Enter') return

    keys.push(e.key.toLowerCase())
    if (keys.length > secretCode.length) keys.shift()

    if (JSON.stringify(keys) === JSON.stringify(secretCode)) {
        window.removeEventListener('keyup', keysDetector)
        secretDiv.style.display = 'block'
        text.innerHTML = 'Identity Verified!'
        confetti.render()
        anime({
            targets: 'body', 
            rotate: '1turn', 
            duration: 2000,
            complete: ()=> {
                document.body.style.transform = ''
            }
        })
}
    }

window.addEventListener('keyup', keysDetector); 

// Current page highlight
(() => {
    const clean = path => path.replace(/\/$/, '/index.html'); //Trailing / is home
    let here = clean(location.pathname);

    if (here.includes('/Gods/')) here = here.replace(/Gods\/[^/]*$/, 'characters.html');

    for (const link of document.querySelectorAll('.nav-el a')) {
        if (clean(link.pathname) === here) link.setAttribute('aria-current', 'page'); 
    }
})(); 

// Table of contents
(() => {
    const headings = [...document.querySelectorAll('h2, h3')]
        .filter(h => !h.closest('.secret-div')); 
    if (headings.length < 3) return; 

    const toc = document.createElement('details'); 
    toc.className = 'toc'; 
    toc.open = true; 

    const summary = document.createElement('summary'); 
    summary.textContent = 'Contents'; 
    const list = document.createElement('ul'); 
    toc.append(summary, list); 

    const used = new Set(); 
    let section = null; 

    for (const heading of headings) {
        if (!heading.id) {
            const base = heading.textContent.trim().toLowerCase()
                .replace(/[^\p{L}\p{N}]+/gu, '-')
                .replace(/^-|-$/g, '') || 'section';
            let id = base; 
            for (let n =2; used.has(id) || document.getElementById(id); n++) id = `${base}-${n}`; 
            heading.id = id; 
        }
        used.add(heading.id); 

        const item = document.createElement('li'); 
        const link = document.createElement('a'); 
        link.href = `#${heading.id}`; 
        link.textContent = heading.textContent.trim(); 
        item.append(link); 

        if (heading.tagName === 'H3' && section) {
            let sub = section.querySelector('ul'); 
            if (!sub) {
                sub = document.createElement('ul'); 
                section.append(sub); 
            }
            sub.append(item); 
        } else {
            list.append(item); 
            section = item; 
        }
    }
    headings[0].before(toc); 

    if (location.hash) {
        document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); 
    }
})(); 

// Close the mobile menu on outside click or Escape
(() => {
    const menu = document.querySelector('.elements'); 
    const burger = document.querySelector('.burgerDiv'); 
    if (!menu || !burger) return; 
    const close = () => {
        menu.classList.remove('sidebar'); 
        burger.querySelectorAll('.span').forEach((s, i) => s.classList.remove(`line-${i}`)); 
    }; 
    document.addEventListener('click', e => {
        if (!menu.contains(e.target) && !burger.contains(e.target)) close(); 
    }); 
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') close(); 
    }); 
})();


(() => {
    //Back to top 
    const top = document.createElement('button'); 
    top.type = 'button'; 
    top.className = 'to-top'; 
    top.textContent = '↑'; 
    top.setAttribute('aria-label', 'Back to the top'); 
    top.addEventListener('click', () => window.scrollTo({top: 0})); 
    document.body.append(top)

    //Section Tracker
    const toc = document.querySelector('.toc'); 
    const links = toc ? [...toc.querySelectorAll('a')] : []; 
    if (toc) document.body.classList.add('has-toc'); 
    let current; 

    function update() {
        top.classList.toggle('show', window.scrollY > 400); 
        let active; 
        for (const link of links) {
            const heading = document.getElementById(link.hash.slice(1)) ||
                document.getElementById(decodeURIComponent(link.hash.slice(1))); 
            if (heading && heading.getBoundingClientRect().top <= 100) active = link; 
        }
            if (active === current) return; 
        current?.removeAttribute('aria-current'); 
        current = active; 
        if (!current) return; 
        current.setAttribute('aria-current', 'location'); 
        const box = toc.getBoundingClientRect(); 
        const at = current.getBoundingClientRect(); 
        if (at.top < box.top || at.bottom > box.bottom) toc.scrollTop += at.top - box.top - box.height/2; 
    }
    window.addEventListener('scroll', update, {passive: true}); 
    update(); 
})(); 

// Dark Mode Toggle 

(() => {
    const root = document.documentElement; 
    let saved; 
    try { saved = localStorage.getItem('theme'); } catch {}
    root.dataset.theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); 

    const menu = document.querySelector('.elements'); 
    if (!menu) return; 
    const item = document.createElement('li'); 
    const button = document.createElement('button'); 
    button.type = 'button'; 
    button.className = 'theme-toggle'; 
    const label = () => { 
        const dark = root.dataset.theme === 'dark'; 
        button.textContent = dark ? '☀' : '☾'; 
        button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'); 
    }; 
    button.addEventListener('click', () => {
        const swap = () => {
            root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; 
            try { localStorage.setItem('theme', root.dataset.theme); } catch {}
            label(); 
        }; 
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; 
        if (document.startViewTransition && !reduced) {
            document.startViewTransition(swap); 
        } else {
            swap(); 
        }
    }); 
    label(); 
    item.append(button); 
    menu.append(item); 
})(); 

//hover previews

(() => {
    const box = document.createElement('div'); 
    box.className = 'preview'; 
    box.hidden = true; 
    document.body.append(box); 
    const cache = new Map(); 
    let wanted; 

    async function summary(url) {
        if (!cache.has(url)) { 
            const response = await fetch(url); 
            if (!response.ok) throw new Error('Page not found'); 
            const page = new DOMParser().parseFromString(await response.text(), 'text/html'); 
            const text = [...page.querySelectorAll('body p')]
                .map(p => p.textContent.replace(/\s+/g, ' ').trim())
                .find(t => t.length > 60) || ''; 
            cache.set(url, text.length > 220 ? text.slice(0, 220).trim() + '...' : text); 
    }
    return cache.get(url); 
}

let timer; 
function hide() {
    clearTimeout(timer); 
    timer = setTimeout(() => {
        if (box.matches(':hover')) return; 
        wanted = null; 
        box.hidden = true; 
    }, 250); 
}

async function show(link) { 
    const url = link.href.split('#')[0]; 
    if (link.hash || !/\/(Gods|Nations)\/[^/]+\.html$/.test(url) || url === location.href.split('#')[0]) return; 
    clearTimeout(timer); 
    box.hidden = true; 
    wanted = link; 
    try { 
        const text = await summary(url); 
        if (wanted !== link || !text) return; 
        box.textContent = text; 
        box.hidden = false; 
        const at = link.getBoundingClientRect(); 
        box.style.left =   `${Math.max(8, Math.min(at.left, document.documentElement.clientWidth - box.offsetWidth - 8)) + scrollX}px`; 
        box.style.top = `${at.bottom + scrollY + 6}px`; 
    } catch {} // no preview
}

box.addEventListener('mouseenter', () => clearTimeout(timer)); 
box.addEventListener('mouseleave', hide); 

    for (const link of document.querySelectorAll('a[href]')) {
        if (link.closest('.navbar, .toc')) continue; 
        link.addEventListener('mouseenter', () => show(link)); 
        link.addEventListener('focus', () => show(link)); 
        link.addEventListener('mouseleave', hide); 
        link.addEventListener('blur', hide);
    }
})(); 