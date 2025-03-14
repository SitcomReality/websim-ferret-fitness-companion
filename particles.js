/**
 * Particle System for Ferret Fitness Companion
 * Handles creation and animation of celebratory particles
 */

class Particle {
    constructor(x, y, options = {}) {
        this.x = x;
        this.y = y;
        this.size = options.size || Math.random() * 10 + 5;
        this.speedX = options.speedX || Math.random() * 12 - 6;
        this.speedY = options.speedY || Math.random() * -15 - 5;
        this.gravity = options.gravity || 0.5;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 10 - 5;
        this.friction = options.friction || 0.98;
        this.opacity = 1;
        this.type = options.type || 'circle'; // circle, square, emoji
        this.content = options.content || '';
        this.color = options.color || getRandomColor();
        this.lifespan = options.lifespan || 100;
        this.age = 0;
    }

    update() {
        this.speedY += this.gravity;
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedX *= this.friction;
        this.speedY *= this.friction;
        this.rotation += this.rotationSpeed;
        this.age++;
        this.opacity = Math.max(0, 1 - (this.age / this.lifespan));
        
        return this.age < this.lifespan;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation * Math.PI / 180);

        if (this.type === 'emoji') {
            ctx.font = `${this.size}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.content, 0, 0);
        } else if (this.type === 'square') {
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        } else {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}

class ParticleSystem {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.isActive = false;
        
        // Setup canvas
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.zIndex = '1000';
        
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    addToDOM() {
        if (!document.body.contains(this.canvas)) {
            document.body.appendChild(this.canvas);
        }
    }
    
    removeFromDOM() {
        if (document.body.contains(this.canvas)) {
            document.body.removeChild(this.canvas);
        }
    }

    emit(x, y, count, options = {}) {
        this.addToDOM();
        
        const defaultOptions = {
            types: ['circle', 'square', 'emoji'],
            emojis: ['🎉', '✨', '🎊', '🌟', '💫', '⭐'],
            colors: ['#ff9aa2', '#ffb7b2', '#ffdac1', '#e2f0cb', '#b5ead7', '#c7ceea'],
            gravity: 0.5,
            friction: 0.98,
            lifespan: 150
        };
        
        const settings = { ...defaultOptions, ...options };
        
        // Convert coordinates if given as percentages
        const posX = typeof x === 'string' ? (parseFloat(x) / 100) * window.innerWidth : x;
        const posY = typeof y === 'string' ? (parseFloat(y) / 100) * window.innerHeight : y;
        
        for (let i = 0; i < count; i++) {
            const type = settings.types[Math.floor(Math.random() * settings.types.length)];
            let particleOptions = {
                type: type,
                color: settings.colors[Math.floor(Math.random() * settings.colors.length)],
                gravity: settings.gravity,
                friction: settings.friction,
                lifespan: settings.lifespan
            };
            
            if (type === 'emoji') {
                particleOptions.content = settings.emojis[Math.floor(Math.random() * settings.emojis.length)];
            }
            
            this.particles.push(new Particle(posX, posY, particleOptions));
        }
        
        if (!this.isActive) {
            this.isActive = true;
            this.animate();
        }
    }

    animate() {
        if (this.particles.length === 0) {
            this.isActive = false;
            this.removeFromDOM();
            return;
        }
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles = this.particles.filter(particle => {
            const isAlive = particle.update();
            if (isAlive) {
                particle.draw(this.ctx);
            }
            return isAlive;
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// Helper function to generate random colors
function getRandomColor() {
    const colors = [
        '#FF5252', '#FF4081', '#E040FB', '#7C4DFF', 
        '#536DFE', '#448AFF', '#40C4FF', '#18FFFF',
        '#64FFDA', '#69F0AE', '#B2FF59', '#EEFF41',
        '#FFFF00', '#FFD740', '#FFAB40', '#FF6E40'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Create a singleton instance
const particleSystem = new ParticleSystem();

export { particleSystem };