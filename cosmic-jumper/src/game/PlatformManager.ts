import type { Platform, PowerUp } from './types';
import { PlatformType, PowerUpType } from './types';

export class PlatformManager {
  platforms: Platform[] = [];
  powerUps: PowerUp[] = [];
  private screenWidth: number;
  private screenHeight: number;
  private lastPlatformY: number = 0;

  constructor(screenWidth: number, screenHeight: number) {
    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;
  }

  initialize(playerY: number) {
    this.platforms = [];
    this.powerUps = [];
    this.lastPlatformY = playerY;

    // Create initial platforms
    this.createPlatform(this.screenWidth / 2 - 50, playerY + 50, PlatformType.NORMAL);

    for (let i = 0; i < 15; i++) {
      this.generateNextPlatform();
    }
  }

  private getRandomPlatformType(height: number): PlatformType {
    // Introduce special platforms based on height
    const rand = Math.random();

    if (height < 1000) {
      // Early game: mostly normal platforms
      if (rand < 0.85) return PlatformType.NORMAL;
      if (rand < 0.95) return PlatformType.MOVING;
      return PlatformType.BOUNCY;
    } else if (height < 3000) {
      // Mid game: introduce more variety
      if (rand < 0.5) return PlatformType.NORMAL;
      if (rand < 0.65) return PlatformType.MOVING;
      if (rand < 0.75) return PlatformType.BOUNCY;
      if (rand < 0.85) return PlatformType.BREAKABLE;
      if (rand < 0.92) return PlatformType.MAGNETIC_ATTRACT;
      return PlatformType.PORTAL;
    } else {
      // Late game: more challenging
      if (rand < 0.3) return PlatformType.NORMAL;
      if (rand < 0.45) return PlatformType.MOVING;
      if (rand < 0.55) return PlatformType.BOUNCY;
      if (rand < 0.65) return PlatformType.BREAKABLE;
      if (rand < 0.75) return PlatformType.MAGNETIC_ATTRACT;
      if (rand < 0.85) return PlatformType.MAGNETIC_REPEL;
      return PlatformType.PORTAL;
    }
  }

  private getPlatformColor(type: PlatformType): string {
    switch (type) {
      case PlatformType.NORMAL: return '#00ff88';
      case PlatformType.MOVING: return '#00ccff';
      case PlatformType.BREAKABLE: return '#ff6b6b';
      case PlatformType.MAGNETIC_ATTRACT: return '#ff00ff';
      case PlatformType.MAGNETIC_REPEL: return '#ff9900';
      case PlatformType.PORTAL: return '#9900ff';
      case PlatformType.BOUNCY: return '#ffff00';
      default: return '#00ff88';
    }
  }

  private createPlatform(x: number, y: number, type: PlatformType) {
    const platform: Platform = {
      x,
      y,
      width: type === PlatformType.BREAKABLE ? 70 : 80,
      height: 15,
      type,
      color: this.getPlatformColor(type),
      active: true
    };

    if (type === PlatformType.MOVING) {
      platform.moveSpeed = 1.5 + Math.random();
      platform.moveDirection = Math.random() < 0.5 ? -1 : 1;
    }

    if (type === PlatformType.PORTAL) {
      platform.portalTarget = y - 500 - Math.random() * 500;
    }

    this.platforms.push(platform);

    // Chance to spawn power-up
    if (Math.random() < 0.15 && type === PlatformType.NORMAL) {
      this.createPowerUp(x + 20, y - 30);
    }
  }

  private createPowerUp(x: number, y: number) {
    const types = [
      PowerUpType.JETPACK,
      PowerUpType.SHIELD,
      PowerUpType.SLOW_TIME,
      PowerUpType.SPRING
    ];

    const type = types[Math.floor(Math.random() * types.length)];

    this.powerUps.push({
      x,
      y,
      width: 30,
      height: 30,
      type,
      active: true,
      duration: this.getPowerUpDuration(type)
    });
  }

  private getPowerUpDuration(type: PowerUpType): number {
    switch (type) {
      case PowerUpType.JETPACK: return 0; // instant
      case PowerUpType.SHIELD: return 5000;
      case PowerUpType.SLOW_TIME: return 3000;
      case PowerUpType.SPRING: return 0; // instant
      default: return 0;
    }
  }

  generateNextPlatform() {
    const minGap = 60;
    const maxGap = 120;
    const gap = minGap + Math.random() * (maxGap - minGap);

    this.lastPlatformY -= gap;

    const minX = 50;
    const maxX = this.screenWidth - 130;
    const x = minX + Math.random() * (maxX - minX);

    const type = this.getRandomPlatformType(-this.lastPlatformY);
    this.createPlatform(x, this.lastPlatformY, type);
  }

  update(_deltaTime: number, cameraY: number) {
    // Update moving platforms
    this.platforms.forEach(platform => {
      if (platform.type === PlatformType.MOVING && platform.moveSpeed && platform.moveDirection) {
        platform.x += platform.moveSpeed * platform.moveDirection;

        if (platform.x <= 0 || platform.x >= this.screenWidth - platform.width) {
          platform.moveDirection *= -1;
        }
      }
    });

    // Remove platforms that are too far below camera
    this.platforms = this.platforms.filter(p => p.y > cameraY + 100);

    // Remove power-ups that are too far below camera
    this.powerUps = this.powerUps.filter(p => p.y > cameraY + 100);

    // Generate new platforms ahead
    while (this.lastPlatformY > cameraY - this.screenHeight * 2) {
      this.generateNextPlatform();
    }
  }

  draw(ctx: CanvasRenderingContext2D, cameraY: number) {
    // Draw platforms
    this.platforms.forEach(platform => {
      if (!platform.active) return;

      const y = platform.y - cameraY;

      ctx.save();

      // Platform glow
      if (platform.type !== PlatformType.BREAKABLE || !platform.broken) {
        ctx.shadowColor = platform.color;
        ctx.shadowBlur = 10;
      }

      // Draw platform
      ctx.fillStyle = platform.broken ? '#666' : platform.color;

      if (platform.type === PlatformType.BOUNCY) {
        // Spring platform
        ctx.beginPath();
        ctx.moveTo(platform.x, y + platform.height);
        ctx.lineTo(platform.x + platform.width / 2, y);
        ctx.lineTo(platform.x + platform.width, y + platform.height);
        ctx.closePath();
        ctx.fill();
      } else if (platform.type === PlatformType.PORTAL) {
        // Portal platform
        ctx.beginPath();
        ctx.ellipse(
          platform.x + platform.width / 2,
          y + platform.height / 2,
          platform.width / 2,
          platform.height / 2,
          0, 0, Math.PI * 2
        );
        ctx.fill();

        // Portal swirl effect
        const time = Date.now() / 1000;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(
          platform.x + platform.width / 2,
          y + platform.height / 2,
          platform.width / 4,
          time, time + Math.PI
        );
        ctx.stroke();
      } else if (platform.type === PlatformType.MAGNETIC_ATTRACT || platform.type === PlatformType.MAGNETIC_REPEL) {
        // Magnetic platform
        ctx.fillRect(platform.x, y, platform.width, platform.height);

        // Magnetic field lines
        ctx.strokeStyle = platform.color;
        ctx.lineWidth = 1;
        const fieldRadius = 40;
        for (let i = 0; i < 3; i++) {
          const radius = fieldRadius - i * 10;
          ctx.globalAlpha = 0.3 - i * 0.1;
          ctx.beginPath();
          ctx.arc(
            platform.x + platform.width / 2,
            y + platform.height / 2,
            radius, 0, Math.PI * 2
          );
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else {
        // Normal/Moving/Breakable platform
        ctx.fillRect(platform.x, y, platform.width, platform.height);

        if (platform.type === PlatformType.BREAKABLE && !platform.broken) {
          // Crack pattern
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(platform.x + platform.width / 3, y);
          ctx.lineTo(platform.x + platform.width / 3, y + platform.height);
          ctx.moveTo(platform.x + 2 * platform.width / 3, y);
          ctx.lineTo(platform.x + 2 * platform.width / 3, y + platform.height);
          ctx.stroke();
        }
      }

      ctx.restore();
    });

    // Draw power-ups
    this.powerUps.forEach(powerUp => {
      if (!powerUp.active) return;

      const y = powerUp.y - cameraY;
      const time = Date.now() / 500;
      const bobOffset = Math.sin(time) * 5;

      ctx.save();
      ctx.shadowColor = this.getPowerUpColor(powerUp.type);
      ctx.shadowBlur = 15;

      ctx.fillStyle = this.getPowerUpColor(powerUp.type);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;

      // Draw power-up icon
      ctx.beginPath();
      ctx.arc(
        powerUp.x + powerUp.width / 2,
        y + bobOffset + powerUp.height / 2,
        powerUp.width / 2,
        0, Math.PI * 2
      );
      ctx.fill();
      ctx.stroke();

      // Draw icon symbol
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const icon = this.getPowerUpIcon(powerUp.type);
      ctx.fillText(
        icon,
        powerUp.x + powerUp.width / 2,
        y + bobOffset + powerUp.height / 2
      );

      ctx.restore();
    });
  }

  private getPowerUpColor(type: PowerUpType): string {
    switch (type) {
      case PowerUpType.JETPACK: return '#ff6b00';
      case PowerUpType.SHIELD: return '#00ff88';
      case PowerUpType.SLOW_TIME: return '#00ccff';
      case PowerUpType.SPRING: return '#ffff00';
      default: return '#fff';
    }
  }

  private getPowerUpIcon(type: PowerUpType): string {
    switch (type) {
      case PowerUpType.JETPACK: return '🚀';
      case PowerUpType.SHIELD: return '🛡️';
      case PowerUpType.SLOW_TIME: return '⏱️';
      case PowerUpType.SPRING: return '⚡';
      default: return '?';
    }
  }

  breakPlatform(platform: Platform) {
    if (platform.type === PlatformType.BREAKABLE) {
      platform.broken = true;
      setTimeout(() => {
        platform.active = false;
      }, 200);
    }
  }

  collectPowerUp(powerUp: PowerUp) {
    powerUp.active = false;
  }
}
