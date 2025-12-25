const canvas = document.getElementById('fireworks-canvas');
const ctx = canvas.getContext('2d');

let w = window.innerWidth;
let h = window.innerHeight;
canvas.width = w;
canvas.height = h;

window.addEventListener('resize', () => {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
});

// Particle and Firework logic
function randomGold() {
    // Gold color palette
    const golds = [
        "#ffd700", "#ffecb3", "#fff4da", "#fbeed7",
        "#ceb360", "#fffae0", "#e2c96c", "#bfa450"
    ];
    return golds[Math.floor(Math.random() * golds.length)];
}

class Particle {
    constructor(x, y, color, angle, speed) {
        this.x = x;
        this.y = y;
        this.color = color || randomGold();
        this.angle = angle;
        this.speed = speed * (0.91 + Math.random() * 0.18);  // soft random speed
        this.radius = 1 + Math.random();
        this.alpha = 1;
        this.gravity = 0.012 + Math.random() * 0.045;
        this.friction = 0.988 + Math.random()*0.006;
    }
    update() {
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed + this.gravity;
        this.speed *= this.friction;
        this.alpha -= 0.012 + Math.random()*0.005;
    }
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(this.alpha, 0);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, 2 * Math.PI);
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.restore();
    }
}

class Firework {
    constructor(sx, sy, tx, ty, goldOnly) {
        this.x = sx;
        this.y = sy;
        this.tx = tx;
        this.ty = ty;
        this.particles = [];
        this.goldOnly = goldOnly || false;
        this.dx = (tx - sx) / 25;
        this.dy = (ty - sy) / 25;
        this.travelled = 0;
        this.distance = Math.hypot(tx - sx, ty - sy);
        this.active = true;
        this.exploded = false;
    }
    update() {
        if (!this.exploded) {
            this.x += this.dx;
            this.y += this.dy;
            this.travelled += Math.hypot(this.dx, this.dy);
            if (this.travelled >= this.distance * (0.92 + Math.random()*0.04)) {
                this.explode();
                this.exploded = true;
            }
        }
        // update all particles
        this.particles.forEach(p => p.update());
        this.particles = this.particles.filter(p => p.alpha > 0);
        if (this.exploded && this.particles.length === 0) this.active = false;
    }
    draw(ctx) {
        if (!this.exploded) {
            ctx.save();
            ctx.globalAlpha = 0.5;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 3.2, 0, 2 * Math.PI);
            ctx.fillStyle = this.goldOnly ? "#ceb360" : randomGold();
            ctx.shadowBlur = 10;
            ctx.shadowColor = "#ceb360";
            ctx.fill();
            ctx.restore();
        }
        this.particles.forEach(p => p.draw(ctx));
    }
    explode() {
        const count = 40 + Math.floor(Math.random() * 20);
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const speed = 2 + Math.random() * 1.8;
            this.particles.push(new Particle(this.x, this.y, this.goldOnly ? "#ceb360" : randomGold(), angle, speed));
        }
    }
}

let fireworks = [];

function launchFirework() {
    const goldLaunch = Math.random() < 0.4;
    const x = 100 + Math.random() * (w - 200);
    const y = h * (0.42 + Math.random() * 0.18);
    fireworks.push(
        new Firework(
            x,
            h - 10,
            x + (Math.random() - 0.5) * 80,
            y,
            goldLaunch
        )
    );
}

function animate() {
    ctx.clearRect(0, 0, w, h);
    fireworks.forEach(fw => {
        fw.update();
        fw.draw(ctx);
    });
    fireworks = fireworks.filter(fw => fw.active);

    if (Math.random() < 0.06) launchFirework();
    requestAnimationFrame(animate);
}

setTimeout(() => {
    // Initial burst
    for (let i = 0; i < 5; i++) setTimeout(launchFirework, i * 250);
}, 660);

animate();

// Click/tap will launch firework at click
canvas.addEventListener('pointerdown', function(e) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    fireworks.push(
        new Firework(
            x,
            h - 10,
            x,
            y,
            Math.random() < 0.7
        )
    );
});