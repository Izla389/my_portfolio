
'use strict';

// Inject dynamic active-link style 
const dynStyle = document.createElement('style');
dynStyle.textContent = `
  .nav-link.active-link { color: #fff !important; background: rgba(99,102,241,.12) !important; }
  .spin-icon { animation: _spin .8s linear infinite; }
  @keyframes _spin { to { transform: rotate(360deg); } }
  .btn-primary:disabled { opacity: .7; cursor: not-allowed; transform: none !important; }
`;
document.head.appendChild(dynStyle);

// 1. NAV: scroll class + hamburger 
const navHeader = document.getElementById('nav-header');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

let lastY = 0;
window.addEventListener('scroll', () => {
    const y = window.scrollY;
    navHeader.classList.toggle('scrolled', y > 50);
    lastY = y;
}, { passive: true });

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
});
navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
    });
});

// 2. Active nav link on scroll 
const sections = document.querySelectorAll('section[id]');
const allNavLinks = document.querySelectorAll('.nav-link');

const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            allNavLinks.forEach(l => l.classList.toggle('active-link', l.getAttribute('href') === '#' + e.target.id));
        }
    });
}, { threshold: 0.45 });
sections.forEach(s => navObserver.observe(s));

//  3. Scroll-reveal (staggered per group) 
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const siblings = [...(entry.target.parentElement?.querySelectorAll('.reveal') ?? [entry.target])];
        const idx = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = `${idx * 0.08}s`;
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
    });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

//  4. Skill bars (triggered when card enters view) 
const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        // Stagger bars within the card
        entry.target.querySelectorAll('.skill-fill').forEach((fill, i) => {
            setTimeout(() => {
                fill.style.width = fill.dataset.pct + '%';
            }, i * 120);
        });
        skillObserver.unobserve(entry.target);
    });
}, { threshold: 0.3 });

document.querySelectorAll('.skill-card').forEach(c => skillObserver.observe(c));

//  5. Counter animation 
function animateCounter(el) {
    const target = +el.dataset.target;
    const duration = 2000;
    const start = performance.now();
    function tick(now) {
        const t = Math.min((now - start) / duration, 1);
        // Ease-out quart
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = Math.round(eased * target);
        if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
}

const statsEl = document.querySelector('.hero-stats');
if (statsEl) {
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (!e.isIntersecting) return;
            e.target.querySelectorAll('[data-target]').forEach(animateCounter);
            counterObserver.unobserve(e.target);
        });
    }, { threshold: 0.6 });
    counterObserver.observe(statsEl);
}

//  6. Smooth anchor scroll 
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        window.scrollTo({ top: target.offsetTop - navHeader.offsetHeight - 16, behavior: 'smooth' });
    });
});


const EMAILJS_PUBLIC_KEY = 'e6yu_ICCAImfrBm7_';
const EMAILJS_SERVICE_ID = 'service_taow4ay';
const EMAILJS_TEMPLATE_ID = 'template_kh64l8n';

// Initialise EmailJS with your public key
emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

const form = document.getElementById('contact-form');
const formMsg = document.getElementById('form-msg');
const submitBtn = document.getElementById('form-submit');

form?.addEventListener('submit', async e => {
    e.preventDefault();
    clearMsg();

    const name = form.name?.value.trim() ?? '';
    const email = form.email?.value.trim() ?? '';
    const subject = form.subject?.value.trim() ?? '(No subject)';
    const message = form.message?.value.trim() ?? '';

    if (!name || !email || !message) { showMsg('Please fill in all required fields.', 'error'); return; }
    if (!isEmail(email)) { showMsg('Please enter a valid email address.', 'error'); return; }

    setLoading(true);
    try {
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
            name: name,
            reply_to: email,
            subject: subject,
            message: message,
        });
        showMsg(' Message sent! I\'ll get back to you soon.', 'success');
        form.reset();
    } catch (err) {
        console.error('EmailJS error:', err);
        showMsg(' Something went wrong. Please try emailing me directly at izalizzath@gmail.com', 'error');
    } finally {
        setLoading(false);
    }
});

function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.innerHTML = on
        ? `<svg class="spin-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg> Sending…`
        : `Send Message <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>`;
}
function showMsg(msg, type) { formMsg.textContent = msg; formMsg.className = `form-msg ${type}`; }
function clearMsg() { formMsg.textContent = ''; formMsg.className = 'form-msg'; }
function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

//  8. Footer year 
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

//  9. 3-D tilt on project cards 
document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 5}deg) translateY(-5px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

//  10. Hero cursor spotlight 
const hero = document.querySelector('.hero');
if (hero) {
    hero.addEventListener('mousemove', e => {
        const r = hero.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width * 100).toFixed(1);
        const y = ((e.clientY - r.top) / r.height * 100).toFixed(1);
        hero.style.setProperty('--ms-x', x + '%');
        hero.style.setProperty('--ms-y', y + '%');
    }, { passive: true });
}

//  11. Floating particles in hero 
(function spawnParticles() {
    const heroBg = document.querySelector('.hero-bg');
    if (!heroBg) return;

    const COLORS = ['rgba(99,102,241,.5)', 'rgba(139,92,246,.4)', 'rgba(245,158,11,.35)', 'rgba(34,211,238,.3)'];
    const COUNT = 22;

    for (let i = 0; i < COUNT; i++) {
        const p = document.createElement('span');
        const size = Math.random() * 3 + 1;
        Object.assign(p.style, {
            position: 'absolute',
            width: size + 'px',
            height: size + 'px',
            borderRadius: '50%',
            background: COLORS[Math.floor(Math.random() * COLORS.length)],
            top: Math.random() * 100 + '%',
            left: Math.random() * 100 + '%',
            animation: `particle-drift ${6 + Math.random() * 8}s ${Math.random() * -10}s ease-in-out infinite`,
            willChange: 'transform, opacity',
        });
        heroBg.appendChild(p);
    }

    const ps = document.createElement('style');
    ps.textContent = `
    @keyframes particle-drift {
      0%,100% { transform: translate(0,0) scale(1); opacity: .6; }
      25%      { transform: translate(${rand()}px,${rand()}px) scale(1.3); opacity: 1; }
      50%      { transform: translate(${rand()}px,${rand()}px) scale(.8); opacity: .4; }
      75%      { transform: translate(${rand()}px,${rand()}px) scale(1.1); opacity: .8; }
    }
  `;
    document.head.appendChild(ps);
    function rand() { return (Math.random() - .5) * 60; }
})();

// S 12. Skill card: gold accent on hover 
document.querySelectorAll('.skill-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
        const icon = card.querySelector('.skill-card-icon');
        if (icon) icon.style.transition = 'transform .3s ease';
        if (icon) icon.style.transform = 'scale(1.08) rotate(-3deg)';
    });
    card.addEventListener('mouseleave', () => {
        const icon = card.querySelector('.skill-card-icon');
        if (icon) icon.style.transform = '';
    });
});
