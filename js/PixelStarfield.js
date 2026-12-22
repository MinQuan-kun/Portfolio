/**
 * PixelStarfield - 8-Bit Retro Parallax Starfield for Gaming Dark Mode
 */
class PixelStarfield {
    constructor(canvas, options = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        this.options = {
            bgColor: options.bgColor ?? '#020617',
            starCount: options.starCount ?? 110,
            speed: options.speed ?? 0.55,
            ...options
        };

        this.stars = [];
        this.animationId = null;
        this.lastTime = 0;

        this.resize = this.resize.bind(this);
        this.animate = this.animate.bind(this);

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', this.resize);
        this.start();
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;

        const palette = [
            'rgba(255, 255, 255, 0.85)',
            'rgba(186, 230, 253, 0.75)',
            'rgba(56, 189, 248, 0.70)',
            'rgba(129, 140, 248, 0.65)'
        ];

        const count = Math.max(60, Math.floor((this.width * this.height) / 11000));
        this.stars = Array.from({ length: count }, () => {
            const layer = Math.floor(Math.random() * 3) + 1; // 1 = far, 3 = near
            return {
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: layer === 1 ? 2 : layer === 2 ? 3 : 4,
                speed: (layer * 0.45 + Math.random() * 0.35) * this.options.speed,
                color: palette[Math.floor(Math.random() * palette.length)],
                twinklePhase: Math.random() * Math.PI * 2,
                twinkleSpeed: 0.02 + Math.random() * 0.04,
                isCross: layer === 3 && Math.random() > 0.78
            };
        });
    }

    animate(timestamp) {
        if (!this.animationId) return;

        const dt = Math.min(32, timestamp - (this.lastTime || timestamp)) / 16.67;
        this.lastTime = timestamp;

        const ctx = this.ctx;
        ctx.fillStyle = this.options.bgColor;
        ctx.fillRect(0, 0, this.width, this.height);

        for (const s of this.stars) {
            s.x -= s.speed * dt;
            s.twinklePhase += s.twinkleSpeed * dt;

            if (s.x < -8) {
                s.x = this.width + 8;
                s.y = Math.random() * this.height;
            }

            // Snap to 2px pixel grid for crisp 8-bit feel
            const px = Math.round(s.x / 2) * 2;
            const py = Math.round(s.y / 2) * 2;
            const alphaScale = 0.6 + 0.4 * Math.sin(s.twinklePhase);

            ctx.save();
            ctx.globalAlpha = alphaScale;
            ctx.fillStyle = s.color;

            if (s.isCross) {
                // Classic 8-bit plus-shaped twinkle star
                ctx.fillRect(px - 2, py, 6, 2);
                ctx.fillRect(px, py - 2, 2, 6);
            } else {
                ctx.fillRect(px, py, s.size, s.size);
            }
            ctx.restore();
        }

        this.animationId = requestAnimationFrame(this.animate);
    }

    start() {
        if (!this.animationId) {
            this.lastTime = 0;
            this.animationId = requestAnimationFrame(this.animate);
        }
    }

    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    destroy() {
        this.stop();
        window.removeEventListener('resize', this.resize);
    }
}
