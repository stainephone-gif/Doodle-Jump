import { PowerUpType } from './types';
import { ParticleSystem } from './ParticleSystem';

export class Player {
  x: number;
  y: number;
  width: number = 40;
  height: number = 40;
  velocityX: number = 0;
  velocityY: number = 0;

  // Abilities
  canDoubleJump: boolean = true;
  hasUsedDoubleJump: boolean = false;
  dashCooldown: number = 0;
  dashCooldownTime: number = 2000; // 2 seconds

  // Power-ups
  activePowerUps: Map<PowerUpType, number> = new Map();

  // Movement
  moveSpeed: number = 7;
  jumpPower: number = 15;
  dashPower: number = 20;
  dashDuration: number = 200;
  isDashing: boolean = false;
  dashTimer: number = 0;
  dashDirection: number = 0;

  // Input
  keysPressed: Set<string> = new Set();

  // Mobile tilt
  tiltX: number = 0;

  // Visual
  rotation: number = 0;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.setupInput();
    this.setupMobileTilt();
  }

  private setupInput() {
    window.addEventListener('keydown', (e) => {
      this.keysPressed.add(e.key.toLowerCase());

      // Double jump
      if (e.key === ' ' && this.canDoubleJump && !this.hasUsedDoubleJump && this.velocityY > 0) {
        this.doubleJump();
      }

      // Dash
      if (e.key === 'Shift' && this.dashCooldown <= 0) {
        const direction = this.keysPressed.has('arrowleft') || this.keysPressed.has('a') ? -1 :
                         this.keysPressed.has('arrowright') || this.keysPressed.has('d') ? 1 :
                         this.velocityX !== 0 ? Math.sign(this.velocityX) : 1;
        this.dash(direction);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keysPressed.delete(e.key.toLowerCase());
    });
  }

  private setupMobileTilt() {
    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', (e) => {
        if (e.gamma !== null) {
          // gamma is the left-to-right tilt in degrees (-90 to 90)
          this.tiltX = Math.max(-1, Math.min(1, e.gamma / 30));
        }
      });
    }
  }

  doubleJump() {
    this.velocityY = -this.jumpPower;
    this.hasUsedDoubleJump = true;
  }

  dash(direction: number) {
    this.isDashing = true;
    this.dashTimer = this.dashDuration;
    this.dashDirection = direction;
    this.dashCooldown = this.dashCooldownTime;
    this.velocityX = direction * this.dashPower;
  }

  update(deltaTime: number, gravity: number, particles: ParticleSystem) {
    // Update cooldowns
    if (this.dashCooldown > 0) {
      this.dashCooldown -= deltaTime * 1000;
    }

    if (this.isDashing) {
      this.dashTimer -= deltaTime * 1000;
      if (this.dashTimer <= 0) {
        this.isDashing = false;
      }
      // Create dash particles
      if (Math.random() < 0.3) {
        particles.createDashEffect(this.x + this.width / 2, this.y + this.height / 2, this.dashDirection);
      }
    }

    // Horizontal movement
    if (!this.isDashing) {
      let moveInput = 0;

      // Keyboard input
      if (this.keysPressed.has('arrowleft') || this.keysPressed.has('a')) {
        moveInput = -1;
      } else if (this.keysPressed.has('arrowright') || this.keysPressed.has('d')) {
        moveInput = 1;
      }

      // Mobile tilt input
      if (Math.abs(this.tiltX) > 0.1) {
        moveInput = this.tiltX;
      }

      this.velocityX = moveInput * this.moveSpeed;
    } else {
      // Slow down dash
      this.velocityX *= 0.95;
    }

    // Apply gravity
    const timeMultiplier = this.activePowerUps.has(PowerUpType.SLOW_TIME) ? 0.5 : 1;
    this.velocityY += gravity * timeMultiplier;

    // Update position
    this.x += this.velocityX;
    this.y += this.velocityY;

    // Screen wrap
    const screenWidth = window.innerWidth;
    if (this.x + this.width < 0) {
      this.x = screenWidth;
    } else if (this.x > screenWidth) {
      this.x = -this.width;
    }

    // Rotation based on velocity
    this.rotation = this.velocityX * 0.05;

    // Create movement trail
    if (Math.random() < 0.1 && (Math.abs(this.velocityX) > 2 || Math.abs(this.velocityY) > 5)) {
      particles.createTrail(this.x + this.width / 2, this.y + this.height / 2, '#8a2be2');
    }

    // Update power-ups
    this.activePowerUps.forEach((duration, type) => {
      const newDuration = duration - deltaTime * 1000;
      if (newDuration <= 0) {
        this.activePowerUps.delete(type);
      } else {
        this.activePowerUps.set(type, newDuration);
      }
    });
  }

  draw(ctx: CanvasRenderingContext2D, cameraY: number) {
    ctx.save();
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2 - cameraY);
    ctx.rotate(this.rotation);

    // Shield effect
    if (this.activePowerUps.has(PowerUpType.SHIELD)) {
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, this.width / 2 + 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw player body (astronaut style)
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, -5, 15, 0, Math.PI * 2);
    ctx.fill();

    // Helmet
    ctx.strokeStyle = '#8a2be2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -5, 16, 0, Math.PI * 2);
    ctx.stroke();

    // Body
    ctx.fillStyle = '#da70d6';
    ctx.fillRect(-10, 5, 20, 20);

    // Arms
    ctx.fillStyle = '#da70d6';
    ctx.fillRect(-15, 8, 5, 12);
    ctx.fillRect(10, 8, 5, 12);

    // Legs
    ctx.fillStyle = '#8a2be2';
    ctx.fillRect(-8, 25, 6, 10);
    ctx.fillRect(2, 25, 6, 10);

    // Jetpack effect
    if (this.activePowerUps.has(PowerUpType.JETPACK)) {
      ctx.fillStyle = '#ff6b00';
      ctx.beginPath();
      ctx.arc(-8, 30, 3, 0, Math.PI * 2);
      ctx.arc(8, 30, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dash effect
    if (this.isDashing) {
      ctx.fillStyle = 'rgba(218, 112, 214, 0.3)';
      ctx.fillRect(-this.width / 2 - 10, -this.height / 2, this.width + 20, this.height);
    }

    ctx.restore();
  }

  onPlatformLand() {
    this.hasUsedDoubleJump = false;
  }

  activatePowerUp(type: PowerUpType, duration: number) {
    this.activePowerUps.set(type, duration);

    if (type === PowerUpType.JETPACK) {
      this.velocityY = -25;
    } else if (type === PowerUpType.SPRING) {
      this.velocityY = -22;
    }
  }

  getBounds() {
    return {
      left: this.x,
      right: this.x + this.width,
      top: this.y,
      bottom: this.y + this.height,
      centerX: this.x + this.width / 2,
      centerY: this.y + this.height / 2
    };
  }
}
