/* --- GLOBAL VARIABLES & SETUP --- */
const canvas = document.getElementById('sparksCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

// Use the same canvas for trails to save context switching
const trailCtx = ctx;

// Logo Canvas Setup
const logoCanvas = document.getElementById('logoCanvas');
const logoCtx = logoCanvas ? logoCanvas.getContext('2d') : null;
const logoContainerRef = document.querySelector('.logo-container');
const logoImage = document.querySelector('.logo');

let particles = [];
let trailParticles = [];
let logoParticles = [];

// Hard Caps for Aggressive Optimization
const MAX_SPARKS = 80;
const MAX_TRAILS = 12;

// Optimization Caches
let menuRectCache = null;
let menuRectTime = 0;

/* --- MOUSE & CURSOR --- */
const customCursor = document.getElementById('custom-cursor');
const mouse = { x: undefined, y: undefined, radiusSquared: 6400 }; // 80 * 80

// Resize Handler
function resizeCanvas() {
    if (canvas) { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas(); // Init

// Mouse Movement - Minimal Logic
let lastMouseX = 0;
let lastMouseY = 0;
window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;

    if (frameCount % 4 === 0 && trailParticles.length < MAX_TRAILS) {
        trailParticles.push(new TrailParticle(e.clientX, e.clientY));
    }
    frameCount++;
});
let frameCount = 0;

// Update Custom Cursor via rAF instead of direct mousemove listener to avoid stutter
function updateCursorRAF() {
    if (customCursor && mouse.x !== undefined) {
        customCursor.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0) translate(-50%, -50%)`;
    }
    requestAnimationFrame(updateCursorRAF);
}
requestAnimationFrame(updateCursorRAF);

// Hover Effects Throttled
const interactiveElements = document.querySelectorAll('a, button, .circle-slice, .central-btn, .organizer-card, .poster-card');
interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => { if (customCursor) customCursor.classList.add('active'); });
    el.addEventListener('mouseleave', () => { if (customCursor) customCursor.classList.remove('active'); });
});

/* --- CLASSES --- */
class Particle {
    constructor() {
        if (!canvas) return;
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + Math.random() * 20;
        this.size = Math.random() * 2 + 1;
        this.speedY = Math.random() * 1.5 + 0.5;
        this.baseAlpha = Math.random() * 0.6 + 0.4;
        this.colorAlpha = this.baseAlpha;
        this.speedX = 0;
    }
    update() {
        if (mouse.x != undefined && mouse.y != undefined) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distSq = dx * dx + dy * dy;
            if (distSq < mouse.radiusSquared) {
                const distance = Math.sqrt(distSq);
                const force = (80 - distance) / 80;
                const angle = Math.atan2(dy, dx);
                this.speedX -= Math.cos(angle) * force * 0.5;
                this.y -= Math.sin(angle) * force * 0.5;
            }
        }
        this.x += this.speedX;
        this.y -= this.speedY;
        this.speedX *= 0.92;

        const fadeEnd = canvas.height * 0.25;
        if (this.y < fadeEnd) this.markedForDeletion = true;
    }
    draw() {
        if (!ctx) return;
        ctx.fillStyle = `rgba(57, 255, 20, ${this.colorAlpha})`;
        ctx.fillRect(Math.floor(this.x), Math.floor(this.y), Math.floor(this.size), Math.floor(this.size));
    }
}

class TrailParticle {
    constructor(x, y) {
        this.x = x; this.y = y;
        this.size = Math.random() * 4 + 1;
        this.speedX = (Math.random() - 0.5);
        this.speedY = (Math.random() - 0.5);
        this.life = 1.0;
    }
    update() {
        this.x += this.speedX; this.y += this.speedY;
        this.size *= 0.92; this.life -= 0.08;
    }
    draw() {
        if (this.life <= 0) return;
        ctx.fillStyle = `rgba(57, 255, 20, ${this.life})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

class LogoParticle {
    constructor(x, y) {
        this.originX = x; this.originY = y;
        this.x = x; this.y = y;
        this.size = 2;
        this.vx = 0; this.vy = 0;
        this.ease = 0.05; this.friction = 0.92;
    }
    draw() {
        logoCtx.fillStyle = '#39ff14';
        logoCtx.fillRect(this.x, this.y, this.size, this.size);
    }
    explode() {
        const centerX = logoCanvas.width / 2;
        const centerY = logoCanvas.height / 2;
        const angle = Math.atan2(this.y - centerY, this.x - centerX);
        const force = Math.random() * 2 + 1;
        this.vx = Math.cos(angle) * force + (Math.random() - 0.5) * 4;
        this.vy = Math.sin(angle) * force + (Math.random() - 0.5) * 4;
    }
    update() {
        if (isLogoHovered) {
            this.x += this.vx; this.y += this.vy;
            this.vx *= this.friction; this.vy *= this.friction;
        } else {
            this.x += (this.originX - this.x) * this.ease;
            this.y += (this.originY - this.y) * this.ease;
            this.vx = 0; this.vy = 0;
        }
    }
}

/* --- LOGIC FUNCTIONS --- */
function handleParticles() {
    if (particles.length < MAX_SPARKS && Math.random() < 0.15) {
        particles.push(new Particle());
    }
    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].markedForDeletion) { particles.splice(i, 1); i--; }
    }
}

function handleTrail() {
    for (let i = 0; i < trailParticles.length; i++) {
        trailParticles[i].update();
        trailParticles[i].draw();
        if (trailParticles[i].life <= 0) { trailParticles.splice(i, 1); i--; }
    }
}

function initLogoParticles() {
    if (!logoCanvas || !logoImage) return;
    logoCanvas.width = logoImage.width || 300;
    logoCanvas.height = logoImage.height || 100;
    logoCtx.drawImage(logoImage, 0, 0, logoCanvas.width, logoCanvas.height);
    const pixels = logoCtx.getImageData(0, 0, logoCanvas.width, logoCanvas.height).data;
    logoCtx.clearRect(0, 0, logoCanvas.width, logoCanvas.height);
    logoParticles = [];
    // Increase step size significantly (Aggressive)
    const step = 10;
    for (let y = 0; y < logoCanvas.height; y += step) {
        for (let x = 0; x < logoCanvas.width; x += step) {
            const index = (y * logoCanvas.width + x) * 4;
            if (pixels[index + 3] > 128) {
                logoParticles.push(new LogoParticle(x, y));
            }
        }
    }
}

// Menu Navigation
function selectSlice(id) {
    if (id === 'events') { window.location.href = 'events.html'; return; }
    if (id === 'aboutus' || id === 'timeline') { document.body.classList.add('scroll-mode'); document.documentElement.classList.add('scroll-mode'); }

    const logoContainer = document.querySelector('.logo-container');
    if (logoContainer && id !== 'timeline' && id !== 'aboutus') {
        logoContainer.classList.add('hidden-on-interaction');
        logoContainer.style.display = 'none'; // Hard remove from flow
    }

    if (id === 'timeline' || id === 'aboutus') {
        // Scroll to the content display
        const display = document.getElementById('content-display');
        if (display) display.scrollIntoView({ behavior: 'smooth' });
    }

    const overlay = document.getElementById('morph-overlay');
    let label = (id === 'timeline') ? 'Timeline' : 'Event Overview';
    document.getElementById('morph-text').innerText = label;

    if (id !== 'timeline') {
        setTimeout(() => { if (overlay) overlay.classList.add('active'); }, 50);
    }
    document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
    setTimeout(() => {
        document.getElementById(`content-${id}`).classList.add('active');
        document.getElementById('content-display').classList.add('visible');
    }, 50);
}

function resetMenu() {
    document.body.classList.remove('scroll-mode');
    document.documentElement.classList.remove('scroll-mode');
    document.getElementById('content-display').classList.remove('visible');
    document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
    const overlay = document.getElementById('morph-overlay');
    if (overlay) overlay.classList.remove('active');

    setTimeout(() => {
        const logoContainer = document.querySelector('.logo-container');
        if (logoContainer) {
            logoContainer.style.display = 'block';
            logoContainer.classList.remove('hidden-on-interaction');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 600);
}

// Fixed Header Logic Throttled
window.activateGalleryView = function (galleryId) {
    const gallery = document.getElementById(galleryId);
    if (!gallery) return;
    const header = document.querySelector('.fixed-nav-header');
    let lastScroll = 0;
    gallery.onscroll = function () {
        const now = Date.now();
        if (now - lastScroll < 50) return; // Throttle scroll event
        lastScroll = now;
        if (this.scrollTop > 50) header.classList.add('hide-header');
        else header.classList.remove('hide-header');
    };
}

function showGallery(galleryId) {
    const menu = document.getElementById('events-menu');
    const gallery = document.getElementById(galleryId);
    const backBtn = document.getElementById('gallery-back-btn');
    const pageTitle = document.getElementById('page-title');

    if (menu) menu.classList.add('hidden');
    if (gallery) {
        gallery.classList.remove('hidden');
        gallery.classList.add('active');
        activateGalleryView(galleryId);
    }
    if (backBtn) backBtn.classList.remove('hidden');

    if (pageTitle) {
        if (galleryId === 'webinar-gallery') pageTitle.innerText = 'WEBINARS';
        if (galleryId === 'workshop-gallery') pageTitle.innerText = 'WORKSHOPS';
        if (galleryId === 'tournament-gallery') pageTitle.innerText = 'TOURNAMENTS';
    }
}

function showEventsMenu() {
    const menu = document.getElementById('events-menu');
    const galleries = document.querySelectorAll('.gallery-container');
    const backBtn = document.getElementById('gallery-back-btn');
    const pageTitle = document.getElementById('page-title');

    galleries.forEach(g => {
        g.classList.add('hidden');
        g.classList.remove('active');
    });

    if (menu) menu.classList.remove('hidden');
    if (backBtn) backBtn.classList.add('hidden');
    if (pageTitle) pageTitle.innerText = 'EVENTS';
}

/* --- MASTER ANIMATION LOOP --- */
const outerRing = document.querySelector('.outer-ring');
// Removed outerRing, circleMenu, ringRotation, ringSpeed variables as they are no longer used.

function updateRing() {
    // Pie chart removed
}

function masterAnimate() {
    // Clear combined canvas once
    if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        handleParticles();
        handleTrail();
    }

    updateRing();

    // Logo particle rendering (Static)
    if (logoCtx && logoCanvas && logoParticles.length > 0) {
        logoCtx.clearRect(0, 0, logoCanvas.width, logoCanvas.height);
        for (let i = 0; i < logoParticles.length; i++) {
            logoParticles[i].draw();
            logoParticles[i].update();
        }
    }
    requestAnimationFrame(masterAnimate);
}
requestAnimationFrame(masterAnimate);

/* --- INITIALIZATION --- */
document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('header');
    if (header) setTimeout(() => { header.classList.add('visible'); }, 100);

    const mainContainer = document.querySelector('.main-container');
    if (mainContainer) setTimeout(() => { mainContainer.classList.add('visible'); }, 1000);

    if (logoImage) {
        if (logoImage.complete) initLogoParticles();
        else logoImage.onload = initLogoParticles;
    }

    const logoContainer = document.querySelector('.logo-container');
    const logoImageWrapper = document.querySelector('.logo-image-wrapper');
    // Logo hover listeners removed

    // Scroll Indicator Visibility
    const scrollIndicator = document.querySelector('.scroll-indicator');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            if (scrollIndicator) scrollIndicator.classList.add('hidden');
        } else {
            if (scrollIndicator) scrollIndicator.classList.remove('hidden');
        }
    });

    // Intersection Observer for Home Nav Buttons with Staggering
    const homeButtons = Array.from(document.querySelectorAll('.home-nav-btn'));
    const observerOptions = {
        root: null,
        threshold: 0.2
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const index = homeButtons.indexOf(entry.target);
                // More pronounced delay (300ms per button)
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 300);
                // Stop observing after it becomes visible
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    homeButtons.forEach(btn => {
        observer.observe(btn);
    });

    // Observe Partners Section
    const partnersSection = document.querySelector('.partners-section');
    if (partnersSection) observer.observe(partnersSection);

    // Events Menu Listeners
    const btnWebinar = document.getElementById('btn-webinar');
    const btnWorkshops = document.getElementById('btn-workshops');
    const btnTournaments = document.getElementById('btn-tournaments');

    if (btnWebinar) btnWebinar.addEventListener('click', () => showGallery('webinar-gallery'));
    if (btnWorkshops) btnWorkshops.addEventListener('click', () => showGallery('workshop-gallery'));
    if (btnTournaments) btnTournaments.addEventListener('click', () => showGallery('tournament-gallery'));
});
