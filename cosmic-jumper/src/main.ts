import './style.css'
import { Game } from './game/Game'

let game: Game | null = null;

function initGame() {
  const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
  if (!canvas) {
    console.error('Canvas not found');
    return;
  }

  game = new Game(canvas);

  // Setup UI event listeners
  setupEventListeners();
}

function setupEventListeners() {
  const startButton = document.getElementById('start-button');
  const restartButton = document.getElementById('restart-button');
  const resumeButton = document.getElementById('resume-button');
  const quitButton = document.getElementById('quit-button');

  if (startButton) {
    startButton.addEventListener('click', () => {
      hideScreen('start-screen');
      game?.start();
    });
  }

  if (restartButton) {
    restartButton.addEventListener('click', () => {
      hideScreen('game-over-screen');
      game?.start();
    });
  }

  if (resumeButton) {
    resumeButton.addEventListener('click', () => {
      hideScreen('pause-screen');
      // Game will resume automatically
    });
  }

  if (quitButton) {
    quitButton.addEventListener('click', () => {
      hideScreen('pause-screen');
      showScreen('start-screen');
      location.reload(); // Reset game
    });
  }
}

function showScreen(screenId: string) {
  const screen = document.getElementById(screenId);
  if (screen) {
    screen.classList.remove('hidden');
  }
}

function hideScreen(screenId: string) {
  const screen = document.getElementById(screenId);
  if (screen) {
    screen.classList.add('hidden');
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}

// Handle visibility change (pause when tab is not visible)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game) {
    const state = game.getState();
    if (state.isStarted && !state.isGameOver && !state.isPaused) {
      // Auto-pause when tab becomes hidden
      const pauseScreen = document.getElementById('pause-screen');
      if (pauseScreen) {
        pauseScreen.classList.remove('hidden');
      }
    }
  }
});
