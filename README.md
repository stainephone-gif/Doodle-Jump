# 🌌 Cosmic Jumper - Doodle Jump Reimagined

A creative mobile game inspired by Doodle Jump, featuring unique cosmic-themed mechanics, special abilities, and dynamic gameplay!

![Game Status](https://img.shields.io/badge/status-playable-green)
![Platform](https://img.shields.io/badge/platform-Android-brightgreen)
![Tech](https://img.shields.io/badge/tech-TypeScript%20%2B%20Canvas-blue)

## 🎮 What's Different?

This isn't just another Doodle Jump clone! Cosmic Jumper adds:

- **🚀 Double Jump & Dash** - Advanced movement abilities
- **🧲 Magnetic Platforms** - Attract and repel mechanics
- **🌀 Portal Platforms** - Teleport to new heights
- **⚡ Power-Ups** - Jetpack, Shield, Slow-Time, and more
- **🎯 Combo System** - Build multipliers for higher scores
- **🌈 Dynamic Gravity Zones** - Physics change as you climb
- **✨ Particle Effects** - Beautiful cosmic visual effects

## 📱 Quick Start

### Play in Browser

```bash
cd cosmic-jumper
npm install
npm run dev
```

Open http://localhost:5173 in your browser!

### Build Android APK

```bash
cd cosmic-jumper
npm install
npm run cap:build
npm run cap:android
```

Then build APK in Android Studio (Build → Build APK).

## 📦 Project Structure

```
cosmic-jumper/          # Main game project
├── src/
│   ├── game/          # Game engine
│   ├── main.ts        # Entry point
│   └── style.css      # Cosmic styling
├── android/           # Android native project
└── dist/              # Production build
```

## ✨ Features Showcase

### Special Abilities
- **Double Jump** - Press SPACE mid-air for a second jump
- **Dash** - Press SHIFT for a horizontal boost (2s cooldown)

### Platform Variety
- Normal (green), Moving (blue), Bouncy (yellow)
- Breakable (red), Magnetic (purple/orange), Portal (violet)

### Gravity Zones
- Normal (0-2000), Low (2000-4000), Micro (4000-6000), Reverse (6000+)

## 🎯 Controls

**Desktop:** Arrow keys/WASD to move, SPACE for double jump, SHIFT to dash
**Mobile:** Tilt device to move

## 📸 Screenshots

The game features:
- Dynamic cosmic background changing with altitude
- Glowing platforms with unique effects
- Particle systems for jumps, dashes, and explosions
- Smooth animations and responsive controls

## 🛠️ Tech Stack

- **TypeScript** - Type-safe game logic
- **Canvas API** - High-performance 2D rendering
- **Vite** - Lightning-fast build tool
- **Capacitor** - Native mobile wrapper
- **Android SDK** - APK compilation

## 📚 Documentation

See [cosmic-jumper/README.md](cosmic-jumper/README.md) for detailed documentation including:
- Complete feature list
- Building instructions
- Gameplay tips
- Project architecture

## 🎮 Gameplay Tips

1. Build combos by landing on consecutive platforms
2. Use dash to reach distant platforms
3. Save double jump for emergencies
4. Collect power-ups for score boosts
5. Watch out for breakable platforms

## 🐛 Known Limitations

- Sound effects not yet implemented
- Mobile touch controls for abilities pending
- Reverse gravity zone experimental

## 🔮 Roadmap

- [ ] Sound effects and music
- [ ] Touch controls for abilities
- [ ] Achievements system
- [ ] Online leaderboards
- [ ] More power-ups
- [ ] Character customization

## 📄 License

Open source - free for personal and educational use.

## 🙏 Acknowledgments

Inspired by the classic Doodle Jump game, reimagined with modern web technologies and creative gameplay mechanics.

---

**Ready to jump? 🚀 Navigate to `cosmic-jumper/` and start playing!**
