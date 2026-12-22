/**
 * CyberCode - Minimalist animated cyber code rain & token stream for Dark Mode
 */
class CyberCode {
    constructor(canvas, options = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        this.options = {
            fontSize: options.fontSize ?? 13,
            columnWidth: options.columnWidth ?? 22,
            speed: options.speed ?? 0.65,
            primaryColor: options.primaryColor ?? '56, 189, 248',   // #38bdf8 cyan
            secondaryColor: options.secondaryColor ?? '129, 140, 248', // #818cf8 indigo
            headColor: options.headColor ?? '224, 242, 254',       // #e0f2fe bright highlight
            bgColor: options.bgColor ?? '#030712',
            ...options
        };

        this.glyphs = '01アイウエオカキクケコサシスセソタチツテトナニヌネノ{}[]()<>/\\=+-_*#&$@0123456789ABCDEF';
        this.codeTokens = [
            'const', 'async', 'await', 'return', '=>', '0x7F', '0xA4',
            'fn()', 'import', 'export', 'type', 'null', 'true', '0b101'
        ];

        this.columns = [];
        this.floatingTokens = [];
        this.mouse = { x: -9999, y: -9999 };
        this.animationId = null;
        this.lastTime = 0;

        this.resize = this.resize.bind(this);
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleMouseLeave = this.handleMouseLeave.bind(this);
        this.animate = this.animate.bind(this);

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', this.resize);
        window.addEventListener('mousemove', this.handleMouseMove);
        window.addEventListener('mouseleave', this.handleMouseLeave);
        this.start();
    }

    resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.canvas.width = Math.floor(this.width * dpr);
        this.canvas.height = Math.floor(this.height * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const colCount = Math.ceil(this.width / this.options.columnWidth);
        this.columns = [];
        for (let i = 0; i < colCount; i++) {
            this.columns.push({
                x: i * this.options.columnWidth,
                y: Math.random() * -this.height,
                speed: (0.45 + Math.random() * 0.85) * this.options.speed,
                length: 10 + Math.floor(Math.random() * 16),
                useSecondary: Math.random() > 0.72,
                active: Math.random() > 0.22,
                chars: Array.from({ length: 28 }, () => this.randomGlyph()),
                tick: Math.random() * 100
            });
        }

        const tokenCount = Math.max(8, Math.floor(this.width / 150));
        this.floatingTokens = Array.from({ length: tokenCount }, () => ({
            text: this.codeTokens[Math.floor(Math.random() * this.codeTokens.length)],
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vy: 0.15 + Math.random() * 0.25,
            alpha: 0.06 + Math.random() * 0.08
        }));
    }

    randomGlyph() {
        return this.glyphs[Math.floor(Math.random() * this.glyphs.length)];
    }

    handleMouseMove(e) {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
    }

    handleMouseLeave() {
        this.mouse.x = -9999;
        this.mouse.y = -9999;
    }

    animate(timestamp) {
        if (!this.animationId) return;

        const dt = Math.min(32, timestamp - (this.lastTime || timestamp)) / 16.67;
        this.lastTime = timestamp;

        const ctx = this.ctx;
        ctx.fillStyle = this.options.bgColor;
        ctx.fillRect(0, 0, this.width, this.height);

        ctx.font = `${this.options.fontSize}px "JetBrains Mono", monospace`;
        ctx.textBaseline = 'top';

        const lineHeight = this.options.fontSize + 5;

        // Draw subtle floating code tokens
        for (const token of this.floatingTokens) {
            token.y += token.vy * dt;
            if (token.y > this.height + 20) {
                token.y = -20;
                token.x = Math.random() * this.width;
                token.text = this.codeTokens[Math.floor(Math.random() * this.codeTokens.length)];
            }
            ctx.fillStyle = `rgba(${this.options.secondaryColor}, ${token.alpha})`;
            ctx.fillText(token.text, token.x, token.y);
        }

        // Draw falling cyber code columns
        for (const col of this.columns) {
            if (!col.active) continue;

            col.y += col.speed * 2.2 * dt;
            col.tick += dt;

            if (col.tick > 6) {
                col.tick = 0;
                const idx = Math.floor(Math.random() * col.chars.length);
                col.chars[idx] = this.randomGlyph();
            }

            if (col.y - col.length * lineHeight > this.height) {
                col.y = -Math.random() * 220;
                col.speed = (0.45 + Math.random() * 0.85) * this.options.speed;
            }

            const baseRgb = col.useSecondary ? this.options.secondaryColor : this.options.primaryColor;

            for (let i = 0; i < col.length; i++) {
                const charY = col.y - i * lineHeight;
                if (charY < -lineHeight || charY > this.height) continue;

                const distToMouse = Math.hypot(col.x - this.mouse.x, charY - this.mouse.y);
                const mouseBoost = distToMouse < 130 ? (1 - distToMouse / 130) * 0.25 : 0;

                if (i === 0) {
                    ctx.fillStyle = `rgba(${this.options.headColor}, ${Math.min(0.75, 0.42 + mouseBoost)})`;
                } else {
                    const fade = (1 - i / col.length) * 0.22;
                    ctx.fillStyle = `rgba(${baseRgb}, ${Math.min(0.6, fade + mouseBoost)})`;
                }

                const ch = col.chars[i % col.chars.length];
                ctx.fillText(ch, col.x, charY);
            }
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
        window.removeEventListener('mousemove', this.handleMouseMove);
        window.removeEventListener('mouseleave', this.handleMouseLeave);
    }
}
