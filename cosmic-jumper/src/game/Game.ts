import { Player } from './Player';
import { PlatformManager } from './PlatformManager';
import { ParticleSystem } from './ParticleSystem';
import type { GameState } from './types';
import { GravityZone, PlatformType } from './types';

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private player: Player;
  private platformManager: PlatformManager;
  private particles: ParticleSystem;

  // Game state
  private state: GameState = {
    score: 0,
    highScore: 0,
    combo: 0,
    comboMultiplier: 1,
    isPaused: false,
    isGameOver: false,
    isStarted: false
  };

  // Camera
  private cameraY: number = 0;
  private highestY: number = 0;

  // Physics
  private gravity: number = 0.6;
  private currentGravityZone: GravityZone = GravityZone.NORMAL;

  // Timing
  private lastTime: number = 0;
  private comboTimer: number = 0;
  private comboTimeout: number = 2000; // 2 seconds

  // Background
  private stars: Array<{ x: number; y: number; size: number; speed: number }> = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;

    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    // Initialize game objects
    this.player = new Player(canvas.width / 2 - 20, canvas.height - 200);
    this.platformManager = new PlatformManager(canvas.width, canvas.height);
    this.particles = new ParticleSystem();

    // Load high score
    const savedHighScore = localStorage.getItem('cosmicJumperHighScore');
    if (savedHighScore) {
      this.state.highScore = parseInt(savedHighScore);
    }

    // Create starfield
    this.createStarfield();

    this.setupControls();
  }

  private resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  private createStarfield() {
    this.stars = [];
    for (let i = 0; i < 150; i++) {
      this.stars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height * 3,
        size: Math.random() * 2 + 0.5,
        speed: Math.random() * 0.5 + 0.2
      });
    }
  }

  private setupControls() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.state.isStarted && !this.state.isGameOver) {
          this.togglePause();
        }
      }
    });
  }

  start() {
    this.state.isStarted = true;
    this.state.isGameOver = false;
    this.state.isPaused = false;
    this.state.score = 0;
    this.state.combo = 0;
    this.state.comboMultiplier = 1;

    this.player = new Player(this.canvas.width / 2 - 20, this.canvas.height - 200);
    this.cameraY = 0;
    this.highestY = this.player.y;
    this.platformManager.initialize(this.player.y);
    this.particles.clear();

    this.lastTime = performance.now();
    this.gameLoop(this.lastTime);
  }

  private togglePause() {
    this.state.isPaused = !this.state.isPaused;
    this.updateUI();

    if (!this.state.isPaused) {
      this.lastTime = performance.now();
      this.gameLoop(this.lastTime);
    }
  }

  private gameLoop(currentTime: number) {
    if (this.state.isPaused || this.state.isGameOver) return;

    const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.draw();

    requestAnimationFrame((time) => this.gameLoop(time));
  }

  private update(deltaTime: number) {
    // Update gravity based on height
    this.updateGravityZone();

    // Update player
    this.player.update(deltaTime, this.gravity, this.particles);

    // Update camera to follow player
    if (this.player.y < this.cameraY + this.canvas.height * 0.4) {
      this.cameraY = this.player.y - this.canvas.height * 0.4;
    }

    // Update score based on height
    const currentHeight = -this.player.y;
    if (currentHeight > this.highestY) {
      const heightGain = Math.floor((currentHeight - this.highestY) / 10);
      this.state.score += heightGain * this.state.comboMultiplier;
      this.highestY = currentHeight;
    }

    // Update combo timer
    if (this.state.combo > 0) {
      this.comboTimer -= deltaTime * 1000;
      if (this.comboTimer <= 0) {
        this.resetCombo();
      }
    }

    // Check platform collisions
    this.checkPlatformCollisions();

    // Check power-up collisions
    this.checkPowerUpCollisions();

    // Update platform manager
    this.platformManager.update(deltaTime, this.cameraY);

    // Update particles
    this.particles.update(deltaTime);

    // Check game over
    if (this.player.y > this.cameraY + this.canvas.height + 100) {
      this.gameOver();
    }

    // Update UI
    this.updateUI();
  }

  private updateGravityZone() {
    const height = -this.player.y;

    let newZone: GravityZone;
    let newGravity: number;

    if (height < 2000) {
      newZone = GravityZone.NORMAL;
      newGravity = 0.6;
    } else if (height < 4000) {
      newZone = GravityZone.LOW;
      newGravity = 0.4;
    } else if (height < 6000) {
      newZone = GravityZone.MICRO;
      newGravity = 0.25;
    } else {
      newZone = GravityZone.REVERSE;
      newGravity = 0.5;
      // Note: Reverse gravity would need additional implementation
    }

    if (newZone !== this.currentGravityZone) {
      this.currentGravityZone = newZone;
      this.showZoneTransition(newZone);
    }

    this.gravity = newGravity;
  }

  private showZoneTransition(zone: GravityZone) {
    const messages = {
      [GravityZone.NORMAL]: 'Normal Gravity Zone',
      [GravityZone.LOW]: '⬇️ Low Gravity Zone',
      [GravityZone.MICRO]: '🌙 Micro Gravity Zone',
      [GravityZone.REVERSE]: '🔄 Reverse Gravity Zone'
    };

    // This could trigger a UI notification
    console.log(messages[zone]);
  }

  private checkPlatformCollisions() {
    if (this.player.velocityY <= 0) return; // Only check when falling

    const playerBounds = this.player.getBounds();

    for (const platform of this.platformManager.platforms) {
      if (!platform.active || platform.broken) continue;

      // Check if player is landing on platform
      if (
        playerBounds.bottom >= platform.y &&
        playerBounds.bottom <= platform.y + platform.height + Math.abs(this.player.velocityY) &&
        playerBounds.right > platform.x &&
        playerBounds.left < platform.x + platform.width
      ) {
        // Magnetic platforms
        const distanceY = Math.abs(playerBounds.centerY - (platform.y + platform.height / 2));
        const distanceX = Math.abs(playerBounds.centerX - (platform.x + platform.width / 2));
        const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);

        if (platform.type === PlatformType.MAGNETIC_ATTRACT && distance < 60) {
          const pullStrength = 0.5;
          const dx = (platform.x + platform.width / 2) - playerBounds.centerX;
          const dy = (platform.y + platform.height / 2) - playerBounds.centerY;
          this.player.velocityX += dx * pullStrength * 0.01;
          this.player.velocityY += dy * pullStrength * 0.01;
        } else if (platform.type === PlatformType.MAGNETIC_REPEL && distance < 60) {
          const pushStrength = 0.8;
          const dx = playerBounds.centerX - (platform.x + platform.width / 2);
          const dy = playerBounds.centerY - (platform.y + platform.height / 2);
          this.player.velocityX += dx * pushStrength * 0.01;
          this.player.velocityY += dy * pushStrength * 0.01;
          continue;
        }

        // Normal landing
        if (platform.type === PlatformType.BREAKABLE) {
          this.platformManager.breakPlatform(platform);
          this.particles.createExplosion(
            platform.x + platform.width / 2,
            platform.y + platform.height / 2,
            '#ff6b6b',
            8
          );
          continue;
        }

        // Portal
        if (platform.type === PlatformType.PORTAL && platform.portalTarget) {
          this.player.y = platform.portalTarget;
          this.particles.createExplosion(
            playerBounds.centerX,
            playerBounds.centerY,
            '#9900ff',
            20
          );
          this.player.velocityY = -15;
          this.incrementCombo();
          this.player.onPlatformLand();
          return;
        }

        // Bouncy platform
        const bounceMultiplier = platform.type === PlatformType.BOUNCY ? 1.3 : 1.0;
        this.player.velocityY = -this.player.jumpPower * bounceMultiplier;
        this.player.onPlatformLand();

        // Create jump effect
        this.particles.createJumpEffect(
          platform.x + platform.width / 2,
          platform.y
        );

        // Increment combo
        this.incrementCombo();

        break;
      }
    }
  }

  private checkPowerUpCollisions() {
    const playerBounds = this.player.getBounds();

    for (const powerUp of this.platformManager.powerUps) {
      if (!powerUp.active) continue;

      if (
        playerBounds.right > powerUp.x &&
        playerBounds.left < powerUp.x + powerUp.width &&
        playerBounds.bottom > powerUp.y &&
        playerBounds.top < powerUp.y + powerUp.height
      ) {
        this.platformManager.collectPowerUp(powerUp);
        this.player.activatePowerUp(powerUp.type, powerUp.duration || 0);
        this.particles.createExplosion(
          powerUp.x + powerUp.width / 2,
          powerUp.y + powerUp.height / 2,
          '#ffd700',
          15
        );
        this.state.score += 50 * this.state.comboMultiplier;
      }
    }
  }

  private incrementCombo() {
    this.state.combo++;
    this.comboTimer = this.comboTimeout;

    // Update multiplier based on combo
    if (this.state.combo >= 20) {
      this.state.comboMultiplier = 4;
    } else if (this.state.combo >= 10) {
      this.state.comboMultiplier = 3;
    } else if (this.state.combo >= 5) {
      this.state.comboMultiplier = 2;
    } else {
      this.state.comboMultiplier = 1;
    }
  }

  private resetCombo() {
    this.state.combo = 0;
    this.state.comboMultiplier = 1;
  }

  private draw() {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw background gradient based on height
    const height = -this.player.y;
    this.drawBackground(height);

    // Draw starfield
    this.drawStarfield();

    // Draw platforms
    this.platformManager.draw(this.ctx, this.cameraY);

    // Draw particles
    this.particles.draw(this.ctx, this.cameraY);

    // Draw player
    this.player.draw(this.ctx, this.cameraY);

    // Draw gravity zone indicator
    this.drawGravityZoneIndicator();
  }

  private drawBackground(height: number) {
    const progress = Math.min(height / 8000, 1);

    let startColor1: string, startColor2: string;

    if (progress < 0.33) {
      // Blue zone
      startColor1 = '#0a0e27';
      startColor2 = '#1a1f3a';
    } else if (progress < 0.66) {
      // Purple zone
      startColor1 = '#1a0a27';
      startColor2 = '#2a1a3a';
    } else {
      // Deep space
      startColor1 = '#000000';
      startColor2 = '#0a0520';
    }

    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, startColor1);
    gradient.addColorStop(1, startColor2);

    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private drawStarfield() {
    this.ctx.fillStyle = '#ffffff';
    this.stars.forEach(star => {
      const y = (star.y - this.cameraY * star.speed) % (this.canvas.height * 3);
      this.ctx.globalAlpha = 0.5 + Math.random() * 0.5;
      this.ctx.beginPath();
      this.ctx.arc(star.x, y, star.size, 0, Math.PI * 2);
      this.ctx.fill();
    });
    this.ctx.globalAlpha = 1;
  }

  private drawGravityZoneIndicator() {
    const zoneName = this.currentGravityZone.replace('_', ' ').toUpperCase();
    this.ctx.fillStyle = 'rgba(138, 43, 226, 0.3)';
    this.ctx.fillRect(this.canvas.width - 220, 20, 200, 40);

    this.ctx.strokeStyle = '#8a2be2';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(this.canvas.width - 220, 20, 200, 40);

    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 14px "Courier New"';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(zoneName, this.canvas.width - 120, 45);
  }

  private updateUI() {
    // Update score
    const scoreEl = document.getElementById('score');
    if (scoreEl) {
      scoreEl.textContent = `Score: ${Math.floor(this.state.score)}`;
    }

    // Update combo
    const comboEl = document.getElementById('combo');
    if (comboEl) {
      if (this.state.combo > 3) {
        comboEl.textContent = `Combo: x${this.state.comboMultiplier} (${this.state.combo})`;
        comboEl.classList.remove('hidden');
      } else {
        comboEl.classList.add('hidden');
      }
    }

    // Update dash cooldown
    const dashIndicator = document.getElementById('dash-indicator');
    if (dashIndicator) {
      const cooldownBar = dashIndicator.querySelector('.cooldown-bar') as HTMLElement;
      if (cooldownBar) {
        const progress = Math.max(0, 1 - this.player.dashCooldown / this.player.dashCooldownTime);
        cooldownBar.style.setProperty('--cooldown-progress', progress.toString());

        if (this.player.dashCooldown > 0) {
          dashIndicator.classList.add('cooling-down');
        } else {
          dashIndicator.classList.remove('cooling-down');
        }
      }
    }

    // Update jump indicator
    const jumpIndicator = document.getElementById('jump-indicator');
    if (jumpIndicator) {
      const charges = jumpIndicator.querySelector('.charges');
      if (charges) {
        charges.textContent = this.player.hasUsedDoubleJump ? '○' : '●';
        if (this.player.hasUsedDoubleJump) {
          charges.classList.add('depleted');
        } else {
          charges.classList.remove('depleted');
        }
      }
    }

    // Update pause screen
    const pauseScreen = document.getElementById('pause-screen');
    if (pauseScreen) {
      if (this.state.isPaused) {
        pauseScreen.classList.remove('hidden');
      } else {
        pauseScreen.classList.add('hidden');
      }
    }
  }

  private gameOver() {
    this.state.isGameOver = true;

    // Update high score
    if (this.state.score > this.state.highScore) {
      this.state.highScore = Math.floor(this.state.score);
      localStorage.setItem('cosmicJumperHighScore', this.state.highScore.toString());
    }

    // Show game over screen
    const gameOverScreen = document.getElementById('game-over-screen');
    const finalScore = document.getElementById('final-score');
    const highScore = document.getElementById('high-score');

    if (gameOverScreen) gameOverScreen.classList.remove('hidden');
    if (finalScore) finalScore.textContent = `Score: ${Math.floor(this.state.score)}`;
    if (highScore) highScore.textContent = `High Score: ${this.state.highScore}`;
  }

  getState(): GameState {
    return { ...this.state };
  }
}
