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
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.ease = 0.1;
        this.friction = 0.95;
        this.dx = 0;
        this.dy = 0;
        this.distance = 0;
        this.force = 0;
        this.angle = 0;
        this.binaryChar = Math.random() > 0.5 ? '1' : '0';
        this.scattered = false;
    }

    draw() {
        logoCtx.fillStyle = '#39ff14'; // Neon Green for binary
        logoCtx.font = '10px monospace';
        logoCtx.fillText(this.binaryChar, this.x, this.y);
    }

    update(mouse) {
        // Simple scattering behavior on hover
        // Move randomly/explode
        if (isLogoHovered) {
            this.x += this.vx;
            this.y += this.vy;
            // Boundary checks or wrapping? Or just let them fly off?
            // Maybe reflect off interaction?

            // Let's use mouse interaction to scatter them
            if (mouse.x !== undefined && mouse.y !== undefined) {
                // Calculate distance to mouse relative to canvas
                const rect = logoCanvas.getBoundingClientRect();
                const mouseX = mouse.x - rect.left;
                const mouseY = mouse.y - rect.top;

                this.dx = mouseX - this.x;
                this.dy = mouseY - this.y;
                this.distance = Math.sqrt(this.dx * this.dx + this.dy * this.dy);

                if (this.distance < 100) {
                    const forceDirectionX = this.dx / this.distance;
                    const forceDirectionY = this.dy / this.distance;
                    const force = (100 - this.distance) / 100;
                    const directionX = forceDirectionX * force * 5;
                    const directionY = forceDirectionY * force * 5;

                    this.vx -= directionX;
                    this.vy -= directionY;
                }
            }
        } else {
            // Return to origin
            this.x += (this.originX - this.x) * this.ease;
            this.y += (this.originY - this.y) * this.ease;
            this.vx = 0;
            this.vy = 0;
        }

        // Apply friction
        // this.vx *= this.friction; // Remove friction for constant drift? No, keep it controlled
        // Let's keep them moving a bit when hovered

        if (isLogoHovered) {
            // Keep moving
        } else {
            // Snap
            if (Math.abs(this.x - this.originX) < 1 && Math.abs(this.y - this.originY) < 1) {
                this.x = this.originX;
                this.y = this.originY;
            }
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
    for (let y = 0; y < logoCanvas.height; y += 4) {
        for (let x = 0; x < logoCanvas.width; x += 4) {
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
        if (logoParticles.length === 0) initLogoParticles(); // Init once
    });

    logoContainerRef.addEventListener('mouseleave', () => {
        isLogoHovered = false;
        logoContainerRef.classList.remove('active');
    });
}

// Init on load to be ready? Or just wait for hover?
// The image might not be loaded yet. 
window.addEventListener('load', () => {
    // Wait for image load
    if (logoImage.complete) {
        initLogoParticles();
    } else {
        logoImage.onload = initLogoParticles;
    }
    animateLogo(); // Start loop
});
