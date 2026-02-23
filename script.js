function selectSlice(id) {
    const menu = document.getElementById('circleMenu');
    const display = document.getElementById('content-display');
    const overlay = document.getElementById('morph-overlay');
    const morphText = document.getElementById('morph-text');
    const logoContainer = document.querySelector('.logo-container');

    // Special handling for Events page redirection
    if (id === 'events') {
        window.location.href = 'events.html';
        return;
    }

    if (id === 'aboutus') {
        document.body.classList.add('scroll-mode');
        document.documentElement.classList.add('scroll-mode');
    }

    // 1. Hide the Pie Menu
    menu.classList.add('hidden');
    if (logoContainer) logoContainer.classList.add('hidden-on-interaction'); // Hide logo

    // 2. Setup Overlay
    let label = '';
    if (id === 'timeline') label = 'Timeline';
    // Events now redirects, so no label needed here
    if (id === 'aboutus') label = 'Event Overview';

    morphText.innerText = label;

    // 3. Trigger Animation (Move to top and become rect)
    setTimeout(() => {
        overlay.classList.add('active');
    }, 50);

    // 4. Show Content (Delayed)
    // 4. Show Content (Delayed)
    document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));

    // Force Reflow / Small Delay to restart animation
    setTimeout(() => {
        document.getElementById(`content-${id}`).classList.add('active');
        display.classList.add('visible');
    }, 50);
}

function resetMenu() {
    document.body.classList.remove('scroll-mode');
    document.documentElement.classList.remove('scroll-mode');
    const menu = document.getElementById('circleMenu');
    const display = document.getElementById('content-display');
    const overlay = document.getElementById('morph-overlay');
    const logoContainer = document.querySelector('.logo-container');

    // Reset everything
    display.classList.remove('visible');
    overlay.classList.remove('active');

    // Show Menu again after overlay shrinks
    setTimeout(() => {
        menu.classList.remove('hidden');
        if (logoContainer) logoContainer.classList.remove('hidden-on-interaction');
    }, 600); // Wait for transition (0.5s) + buffer
}

// Spark Effect
const canvas = document.getElementById('sparksCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

let particles = [];

function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Mouse Interaction
const mouse = {
    x: undefined,
    y: undefined,
    radius: 80 // Interaction radius (Reduced even more)
}

window.addEventListener('mousemove', (event) => {
    mouse.x = event.x;
    mouse.y = event.y;
});

// Touch Interaction
window.addEventListener('touchstart', (event) => {
    mouse.x = event.touches[0].clientX;
    mouse.y = event.touches[0].clientY;
});

window.addEventListener('touchmove', (event) => {
    mouse.x = event.touches[0].clientX;
    mouse.y = event.touches[0].clientY;
});

window.addEventListener('touchend', () => {
    mouse.x = undefined;
    mouse.y = undefined;
});

class Particle {
    constructor() {
        if (!canvas) return;
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + Math.random() * 20; // Start slightly below
        this.size = Math.random() * 3 + 2; // 2px to 5px
        this.speedY = Math.random() * 2 + 1; // Faster rising
        this.baseAlpha = Math.random() * 0.5 + 0.3; // Higher base opacity
        this.color = `rgba(57, 255, 20, ${this.baseAlpha})`;
        this.speedX = 0; // Added for horizontal interaction
    }

    update() {
        // Interaction with Mouse
        if (mouse.x != undefined && mouse.y != undefined) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < mouse.radius) {
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const maxDistance = mouse.radius;
                const force = (maxDistance - distance) / maxDistance;
                const directionX = forceDirectionX * force * 1; // Strength (Reduced to 1)
                const directionY = forceDirectionY * force * 1;

                this.speedX -= directionX; // Move away
                this.y -= directionY; // Move away vertically too
            }
        }

        this.x += this.speedX;
        this.y -= this.speedY;

        // Friction to slow down horizontal push
        this.speedX *= 0.95;

        // Calculate Opacity based on Height
        // Goal: Fade out completely by 25% of screen height (covering bottom 75%)
        const fadeEnd = canvas.height * 0.25;
        const totalHeight = canvas.height - fadeEnd;
        const currentPos = this.y - fadeEnd;

        let alpha = 0;
        if (currentPos > 0) {
            // Linear fade from Bottom (1) to Limit (0)
            const progress = currentPos / totalHeight;
            alpha = progress * this.baseAlpha;
        }

        this.color = `rgba(57, 255, 20, ${alpha})`;

        // Remove if invisible
        if (this.y < fadeEnd) {
            this.markedForDeletion = true;
        }
    }

    draw() {
        if (!ctx) return;
        ctx.fillStyle = this.color;
        ctx.fillRect(Math.floor(this.x), Math.floor(this.y), Math.floor(this.size), Math.floor(this.size));
    }
}

function handleParticles() {
    // Spawn particles - High Density
    // Spawn multiple particles per frame
    for (let i = 0; i < 5; i++) {
        if (Math.random() < 0.2) { // Adjust density
            particles.push(new Particle());
        }
    }

    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        if (particles[i].markedForDeletion) {
            particles.splice(i, 1);
            i--;
        }
    }
}

function animate() {
    if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        handleParticles();
    }
    requestAnimationFrame(animate);
}

animate();

// Intro Animation Sequence
// Intro Animation Sequence
document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('header');
    const mainContainer = document.querySelector('.main-container');

    // 1. Start with everything hidden (handled in CSS)

    // 2. Fade in Logo (after slight delay)
    if (header) {
        setTimeout(() => {
            header.classList.add('visible');
            spawnLogoParticles(); // Trigger particle burst
        }, 100);
    }

    // 3. Move Logo Left & Reveal Buttons (after Logo is barely visible/fully visible)
    if (mainContainer) {
        setTimeout(() => {
            mainContainer.classList.add('visible');
            // Stop moving (Stabilize) once menu appears
            // document.querySelector('.logo-container').classList.add('stabilized'); // REMOVED TO KEEP GLITCH FOREVER
        }, 1000); // 100ms + 900ms wait
    }

    if (logoImage) {
        if (logoImage.complete) {
            initLogoParticles();
        } else {
            logoImage.onload = initLogoParticles;
        }
    }
    animateLogo(); // Start loop
});

// Function to spawn particles around the logo
function spawnLogoParticles() {
    const particleCount = 50; // Number of particles
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    for (let i = 0; i < particleCount; i++) {
        const p = new Particle();
        p.x = centerX + (Math.random() - 0.5) * 300; // Spread around center width
        p.y = centerY + (Math.random() - 0.5) * 100; // Spread around center height
        p.size = Math.random() * 4 + 2;
        p.speedY = (Math.random() - 0.5) * 4; // Move up or down randomly
        p.speedX = (Math.random() - 0.5) * 4; // Move left or right randomly
        p.color = `rgba(57, 255, 20, ${Math.random()})`; // Random opacity neon green

        // Custom update for logo particles to make them explode outward
        p.update = function () {
            this.x += this.speedX;
            this.y += this.speedY;
            this.size *= 0.95; // Shrink over time

            if (this.size < 0.1) this.markedForDeletion = true;
        };

        particles.push(p);
    }
}

// Interactive Logo (3D Tilt)
const logoContainer = document.querySelector('.logo-container');
const logoImageWrapper = document.querySelector('.logo-image-wrapper'); // Select wrapper

if (logoContainer && logoImageWrapper) {
    logoContainer.addEventListener('mousemove', (e) => {
        if (logoContainer.classList.contains('stabilized')) return; // STOP TILT IF STABILIZED

        const rect = logoContainer.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Calculate center
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // Calculate rotation (max 15 degrees)
        const rotateX = ((y - centerY) / centerY) * -15; // Invert Y for correct tilt
        const rotateY = ((x - centerX) / centerX) * 15;

        // Apply to Wrapper only
        logoImageWrapper.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
    });

    logoContainer.addEventListener('mouseleave', () => {
        // Reset
        if (!logoContainer.classList.contains('stabilized')) { // Reset only if not forced static
            logoImageWrapper.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale(1)`;
        }
    });
}

// Outer Ring Interaction
const outerRing = document.querySelector('.outer-ring');
const circleMenu = document.getElementById('circleMenu');
let ringRotation = 0;
let ringSpeed = 0.5; // Idle spin speed

function animateRing() {
    if (!outerRing || !circleMenu) return;

    if (mouse.x != undefined && mouse.y != undefined) {
        // Get center of the menu
        const rect = circleMenu.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const dx = mouse.x - centerX;
        const dy = mouse.y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const threshold = 350; // Interaction radius (slightly outside ring)

        if (distance < threshold) {
            // Repel: Calculate angle away from mouse
            // Mouse angle
            let mouseAngle = Math.atan2(dy, dx) * (180 / Math.PI);

            // We want the semi-circle (border-top/right) to be OPPOSITE to the mouse
            // The semi-circle covers -90 to 90 degrees (Top-Right roughly, depending on rotation)
            // Let's target the center of the arc to be away.
            // Simplified: Point the "gap" at the mouse? Or point the "shield" at the mouse?
            // User said: "stays away from the mouse pointer" -> The layer (arc) should be away.
            // So Arc is at MouseAngle + 180.

            let targetAngle = mouseAngle + 135; // Adjust offset based on arc start position

            // Smooth Interpolation (Lerp)
            // Handle wrap-around for rotation to horizontal
            // For simplicity, just strict set or simple lerp
            // Simple Lerp for rotation is tricky with 360 wrap, using simple approach first

            // Calculate shortest distance between angles
            let deltaAngle = targetAngle - ringRotation;
            while (deltaAngle <= -180) deltaAngle += 360;
            while (deltaAngle > 180) deltaAngle -= 360;

            ringRotation += deltaAngle * 0.1; // Smooth follow

        } else {
            // Idle Spin
            ringRotation += ringSpeed;
        }
    } else {
        // No mouse yet
        ringRotation += ringSpeed;
    }

    // Apply Rotation - Keep it centered (-50%, -50%) + Rotate
    outerRing.style.transform = `translate(-50%, -50%) rotate(${ringRotation}deg)`;

    requestAnimationFrame(animateRing);
}

// Start Ring Animation
animateRing();

/* Binary Logo Particle Effect */
const logoCanvas = document.getElementById('logoCanvas');
const logoCtx = logoCanvas ? logoCanvas.getContext('2d') : null;
const logoContainerRef = document.querySelector('.logo-container');
const logoImage = document.querySelector('.logo'); // Base image to read pixels from

let logoParticles = [];
let logoAnimationId;
let isLogoHovered = false;

class LogoParticle {
    constructor(x, y, color) {
        this.originX = x;
        this.originY = y;
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = 2;
        this.vx = 0;
        this.vy = 0;
        this.ease = 0.05; // Slower return for dramatic effect
        this.friction = 0.92; // High friction to stop the explosion eventually
        this.dx = 0;
        this.dy = 0;
        this.distance = 0;
        this.force = 0;
        this.angle = 0;
        this.binaryChar = Math.random() > 0.5 ? '1' : '0';
        this.scattered = false;
    }

    draw() {
        if (!logoCtx) return;
        logoCtx.fillStyle = '#39ff14'; // Neon Green
        // Optimized: Use rectangles instead of text for performance
        logoCtx.fillRect(this.x, this.y, this.size, this.size);
    }

    // New Method: Explode outwards
    explode() {
        this.scattered = true;
        // Random explosive velocity
        // Calculate angle from center to push outward
        const centerX = logoCanvas.width / 2;
        const centerY = logoCanvas.height / 2;
        const dx = this.x - centerX;
        const dy = this.y - centerY;
        const angle = Math.atan2(dy, dx);

        const force = Math.random() * 1.5 + 0.5; // Explosion strength (Very Subtle)

        this.vx = Math.cos(angle) * force + (Math.random() - 0.5) * 5; // Add randomness
        this.vy = Math.sin(angle) * force + (Math.random() - 0.5) * 5;
    }

    update(mouse) {
        if (isLogoHovered) {
            // Apply velocity
            this.x += this.vx;
            this.y += this.vy;

            this.vx *= this.friction;
            this.vy *= this.friction;

            // Mouse Interaction (Still interactive after explosion)
            if (mouse.x !== undefined && mouse.y !== undefined) {
                const rect = logoCanvas.getBoundingClientRect();
                const mouseX = mouse.x - rect.left;
                const mouseY = mouse.y - rect.top;

                this.dx = mouseX - this.x;
                this.dy = mouseY - this.y;
                this.distance = Math.sqrt(this.dx * this.dx + this.dy * this.dy);

                if (this.distance < 80) {
                    const force = (80 - this.distance) / 80;
                    const angle = Math.atan2(this.dy, this.dx);
                    const repulse = force * 0.2; // Reduced to slight nudge

                    this.vx -= Math.cos(angle) * repulse;
                    this.vy -= Math.sin(angle) * repulse;
                }
            }

            // Slight drift to keep it alive
            if (Math.abs(this.vx) < 0.1) this.vx += (Math.random() - 0.5) * 0.2;
            if (Math.abs(this.vy) < 0.1) this.vy += (Math.random() - 0.5) * 0.2;

        } else {
            // Return to origin
            this.x += (this.originX - this.x) * this.ease;
            this.y += (this.originY - this.y) * this.ease;
            this.vx = 0;
            this.vy = 0;
            this.scattered = false;
        }

        // Snap
        if (!isLogoHovered && Math.abs(this.x - this.originX) < 1 && Math.abs(this.y - this.originY) < 1) {
            this.x = this.originX;
            this.y = this.originY;
        }
    }
}

function initLogoParticles() {
    if (!logoCanvas || !logoImage) return;

    // Set canvas dimensions to match image
    logoCanvas.width = logoImage.width || 300;
    logoCanvas.height = logoImage.height || 100;

    // Draw image to read data
    logoCtx.drawImage(logoImage, 0, 0, logoCanvas.width, logoCanvas.height);
    const pixels = logoCtx.getImageData(0, 0, logoCanvas.width, logoCanvas.height).data;
    logoCtx.clearRect(0, 0, logoCanvas.width, logoCanvas.height);

    logoParticles = [];
    // Optimize: Increase step to reduce particle count (4 -> 6)
    for (let y = 0; y < logoCanvas.height; y += 6) {
        for (let x = 0; x < logoCanvas.width; x += 6) {
            const index = (y * logoCanvas.width + x) * 4;
            const alpha = pixels[index + 3];
            if (alpha > 128) {
                const color = `rgb(${pixels[index]}, ${pixels[index + 1]}, ${pixels[index + 2]})`;
                logoParticles.push(new LogoParticle(x, y, color));
            }
        }
    }
}

function animateLogo() {
    logoCtx.clearRect(0, 0, logoCanvas.width, logoCanvas.height);
    for (let i = 0; i < logoParticles.length; i++) {
        logoParticles[i].draw();
        logoParticles[i].update(mouse); // Uses global mouse object
    }
    requestAnimationFrame(animateLogo);
}

// Event Listeners for Logo
if (logoContainerRef) {
    logoContainerRef.addEventListener('mouseenter', () => {
        isLogoHovered = true;
        logoContainerRef.classList.add('active'); // CSS handles image opacity
        if (logoParticles.length === 0) initLogoParticles();

        // Trigger Explosion
        logoParticles.forEach(p => p.explode());
    });

    logoContainerRef.addEventListener('mouseleave', () => {
        isLogoHovered = false;
        logoContainerRef.classList.remove('active');
    });
}

/* --- Workshop Gallery Logic (Moved to WEBINAR per request) --- */
const btnWebinar = document.getElementById('btn-webinar');
const btnWorkshops = document.getElementById('btn-workshops'); // Restore this
const eventsMenu = document.getElementById('events-menu');
const webinarGallery = document.getElementById('webinar-gallery');
const workshopGallery = document.getElementById('workshop-gallery'); // Restore this

const pageTitle = document.getElementById('page-title');

if (btnWebinar && eventsMenu && webinarGallery) {
    console.log("Webinar button found, adding listener");
    btnWebinar.addEventListener('click', () => {
        console.log("Webinar button clicked");
        // Hide Menu
        eventsMenu.classList.add('hidden');
        if (pageTitle) pageTitle.innerText = "WEBINARS";

        // Show Gallery with delay
        setTimeout(() => {
            webinarGallery.classList.remove('hidden');
            // Force reflow
            void webinarGallery.offsetWidth;
            webinarGallery.classList.add('active');
            console.log("Gallery set to active");
        }, 500); // Wait for menu exit
    });
} else {
    console.log("Webinar elements not found on this page");
}

if (btnWorkshops && eventsMenu && workshopGallery) { // Add Logic for Workshops
    btnWorkshops.addEventListener('click', () => {
        eventsMenu.classList.add('hidden');
        if (pageTitle) pageTitle.innerText = "WORKSHOPS";
        setTimeout(() => {
            workshopGallery.classList.remove('hidden');
            void workshopGallery.offsetWidth;
            workshopGallery.classList.add('active');
        }, 500);
    });
}

const btnTournaments = document.getElementById('btn-tournaments');
const tournamentGallery = document.getElementById('tournament-gallery');

if (btnTournaments && eventsMenu && tournamentGallery) {
    btnTournaments.addEventListener('click', () => {
        eventsMenu.classList.add('hidden');
        if (pageTitle) pageTitle.innerText = "TOURNAMENTS";
        setTimeout(() => {
            tournamentGallery.classList.remove('hidden');
            void tournamentGallery.offsetWidth;
            tournamentGallery.classList.add('active');
        }, 500);
    });
}

window.showEventsMenu = function () {
    const eventsMenu = document.getElementById('events-menu');
    const webinarGallery = document.getElementById('webinar-gallery');
    const workshopGallery = document.getElementById('workshop-gallery');
    const pageTitle = document.getElementById('page-title');

    if (eventsMenu) {
        // Hide Galleries
        if (webinarGallery) {
            webinarGallery.classList.remove('active');
            setTimeout(() => webinarGallery.classList.add('hidden'), 500);
        }
        if (workshopGallery) {
            workshopGallery.classList.remove('active');
            setTimeout(() => workshopGallery.classList.add('hidden'), 500);
        }

        const tournamentGallery = document.getElementById('tournament-gallery');
        if (tournamentGallery) {
            tournamentGallery.classList.remove('active');
            setTimeout(() => tournamentGallery.classList.add('hidden'), 500);
        }

        // Show Menu
        setTimeout(() => {
            eventsMenu.classList.remove('hidden');
            if (pageTitle) pageTitle.innerText = "EVENTS";
        }, 500);
    }
}

/* --- COOL FEATURES IMPLEMENTATION --- */

/* 1. Sound Manager (Synthesized SFX) */
/* Sound Manager Removed */

/* 2. Typewriter Effect */
function typeWriter(element, text, speed = 30) {
    element.innerHTML = '';
    element.style.opacity = 1;
    let i = 0;

    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            // SoundManager.playType(); // Removed
            i++;
            setTimeout(type, speed);
        }
    }
    type();
}

/* Integrated Event Listeners for SFX + Typewriter override */
/* Sound listeners removed */


// Override selectSlice to use Typewriter
const originalSelectSlice = selectSlice;
selectSlice = function (id) {
    originalSelectSlice(id);

    // Find the active content section and re-animate text
    setTimeout(() => {
        const activeSection = document.getElementById(`content-${id}`);
        if (activeSection) {
            const listItems = activeSection.querySelectorAll('li');
            listItems.forEach((li, index) => {
                const originalText = li.getAttribute('data-text') || li.innerText;
                li.setAttribute('data-text', originalText); // Save original
                li.innerText = ''; // Clear

                // Staggered typing
                setTimeout(() => {
                    typeWriter(li, originalText, 20);
                }, index * 200 + 500); // Delay start
            });
        }
    }, 100);
}

/* --- Flashy Mouse Trail (Moved from game.js) --- */
const trailCanvas = document.createElement('canvas');
trailCanvas.id = 'trailCanvas';
document.body.appendChild(trailCanvas);
const trailCtx = trailCanvas.getContext('2d');

trailCanvas.style.position = 'fixed';
trailCanvas.style.top = '0';
trailCanvas.style.left = '0';
trailCanvas.style.width = '100%';
trailCanvas.style.height = '100%';
trailCanvas.style.pointerEvents = 'none';
trailCanvas.style.zIndex = '9998'; // Below scanlines

let trailParticles = [];

function resizeTrailCanvas() {
    trailCanvas.width = window.innerWidth;
    trailCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeTrailCanvas);
resizeTrailCanvas();

class TrailParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 5 + 2;
        this.speedX = Math.random() * 2 - 1;
        this.speedY = Math.random() * 2 - 1;
        this.color = `hsl(${Math.random() * 60 + 100}, 100%, 50%)`; // Green-ish hues
        this.life = 100;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.size *= 0.95;
        this.life -= 2;
    }
    draw() {
        trailCtx.fillStyle = this.color;
        trailCtx.beginPath();
        trailCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        trailCtx.fill();
    }
}

function handleTrail() {
    for (let i = 0; i < trailParticles.length; i++) {
        trailParticles[i].update();
        trailParticles[i].draw();
        if (trailParticles[i].life <= 0 || trailParticles[i].size <= 0.2) {
            trailParticles.splice(i, 1);
            i--;
        }
    }
}

window.addEventListener('mousemove', (e) => {
    for (let i = 0; i < 3; i++) {
        trailParticles.push(new TrailParticle(e.clientX, e.clientY));
    }
});

function animateTrail() {
    trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
    handleTrail();
    requestAnimationFrame(animateTrail);
}
animateTrail();