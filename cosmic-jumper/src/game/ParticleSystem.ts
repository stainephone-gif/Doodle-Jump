import type { Particle } from './types';

export class ParticleSystem {
  private particles: Particle[] = [];

  createExplosion(x: number, y: number, color: string, count: number = 10) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = 2 + Math.random() * 3;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        maxLife: 1,
        color,
        size: 3 + Math.random() * 3
      });
    }
  }

  createTrail(x: number, y: number, color: string) {
    this.particles.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      life: 1,
      maxLife: 1,
      color,
      size: 2 + Math.random() * 2
    });
  }

  createJumpEffect(x: number, y: number) {
    for (let i = 0; i < 5; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 20,
        y,
        vx: (Math.random() - 0.5) * 3,
        vy: -Math.random() * 2,
        life: 1,
        maxLife: 1,
        color: '#00ff88',
        size: 3
      });
    }
  }

  createDashEffect(x: number, y: number, direction: number) {
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        x,
        y: y + (Math.random() - 0.5) * 30,
        vx: -direction * (3 + Math.random() * 2),
        vy: (Math.random() - 0.5) * 2,
        life: 1,
        maxLife: 1,
        color: '#da70d6',
        size: 4
      });
    }
  }

  update(deltaTime: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.1; // gravity
      p.life -= deltaTime;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, cameraY: number) {
    this.particles.forEach(p => {
      const alpha = p.life / p.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y - cameraY, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  clear() {
    this.particles = [];
  }
}
