import { Particle } from "./types";

export class ParticleSystem {
  private particles: Particle[] = [];
  private readonly MAX_PARTICLES = 120;

  public update(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      // Gravity for physical particles
      if (p.shape !== "char") {
        p.vy += 300 * dt;
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D, cameraX: number) {
    for (const p of this.particles) {
      const screenX = p.x - cameraX;
      if (screenX < -20 || screenX > 980) continue;

      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;

      if (p.shape === "char" && p.char) {
        ctx.fillStyle = p.color;
        ctx.font = "bold 16px 'DotGothic16', monospace";
        ctx.fillText(p.char, screenX, p.y);
      } else if (p.shape === "circle") {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(screenX, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(screenX, p.y, p.size, p.size);
      }

      ctx.restore();
    }
  }

  public emitDust(x: number, y: number, color: string = "#d4d4d8") {
    for (let i = 0; i < 6; i++) {
      if (this.particles.length >= this.MAX_PARTICLES) break;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y - Math.random() * 4,
        vx: (Math.random() - 0.7) * 80,
        vy: -Math.random() * 40 - 20,
        size: Math.random() * 3 + 2,
        color,
        life: 0.35,
        maxLife: 0.35,
        shape: "square"
      });
    }
  }

  public emitConfetti(x: number, y: number, count: number = 8) {
    const colors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"];
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.MAX_PARTICLES) break;
      const color = colors[Math.floor(Math.random() * colors.length)];
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 160,
        vy: -Math.random() * 120 - 40,
        size: Math.random() * 4 + 3,
        color,
        life: 1.2,
        maxLife: 1.2,
        shape: "square"
      });
    }
  }

  public emitShatterTitle(x: number, y: number, text: string) {
    const letters = text.split("");
    letters.forEach((char, idx) => {
      for (let i = 0; i < 5; i++) {
        if (this.particles.length >= this.MAX_PARTICLES) return;
        const colors = ["#fb7185", "#f43f5e", "#f59e0b", "#a855f7", "#38bdf8", "#ffffff"];
        this.particles.push({
          x: x + idx * 28 + (Math.random() - 0.5) * 12,
          y: y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 350,
          vy: -Math.random() * 260 - 60,
          size: Math.random() * 5 + 3,
          color: colors[Math.floor(Math.random() * colors.length)],
          life: 1.6,
          maxLife: 1.6,
          shape: i === 0 ? "char" : "square",
          char: i === 0 ? char : undefined
        });
      }
    });
  }

  public emitGlow(x: number, y: number, color: string = "#fef08a") {
    if (this.particles.length >= this.MAX_PARTICLES) return;
    this.particles.push({
      x: x + (Math.random() - 0.5) * 16,
      y: y + (Math.random() - 0.5) * 16,
      vx: (Math.random() - 0.5) * 20,
      vy: -Math.random() * 25 - 10,
      size: Math.random() * 2 + 1.5,
      color,
      life: 0.8,
      maxLife: 0.8,
      shape: "circle"
    });
  }

  public clear() {
    this.particles = [];
  }
}
