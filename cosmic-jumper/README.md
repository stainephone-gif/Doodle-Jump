# 🌌 Cosmic Jumper - Space Adventure

A creative reimagining of Doodle Jump with unique cosmic-themed mechanics and abilities! Jump through different gravity zones, discover magnetic platforms, teleport through portals, and master special abilities to reach new heights.

## ✨ Unique Features

### 🎮 Special Abilities
- **Double Jump** - Press SPACE in mid-air to perform a second jump
- **Dash** - Press SHIFT to dash horizontally (2-second cooldown)
- **Combo System** - Chain landings for score multipliers (up to 4x!)

### 🌟 Platform Types
- **Normal Platforms** - Standard green platforms
- **Moving Platforms** - Blue platforms that move horizontally
- **Bouncy Platforms** - Yellow triangular platforms with extra bounce
- **Breakable Platforms** - Red platforms that break after landing
- **Magnetic Attract** - Purple platforms that pull you in
- **Magnetic Repel** - Orange platforms that push you away
- **Portal Platforms** - Violet portals that teleport you upward

### 🚀 Power-Ups
- **Jetpack** 🚀 - Instant boost upward
- **Shield** 🛡️ - Protection for 5 seconds
- **Slow Time** ⏱️ - Reduced gravity for 3 seconds
- **Spring** ⚡ - Super jump boost

### 🌈 Dynamic Gravity Zones
- **Normal Gravity** (0-2000) - Standard physics
- **Low Gravity** (2000-4000) - Reduced gravity
- **Micro Gravity** (4000-6000) - Very low gravity
- **Reverse Gravity** (6000+) - Experimental zone

### 🎨 Visual Effects
- Dynamic cosmic background that changes with height
- Particle effects for jumps, dashes, and explosions
- Glowing platforms with unique colors
- Animated starfield background

## 🎯 Controls

### Desktop
- **← / A** - Move left
- **→ / D** - Move right
- **SPACE** - Double jump (in air)
- **SHIFT** - Dash
- **ESC** - Pause game

### Mobile
- **Tilt device** - Move left/right
- **Tap abilities** - Use special abilities (in future update)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- For Android APK: Android Studio with Android SDK

### Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Building Android APK

#### Option 1: Using Android Studio (Recommended)

```bash
# Build and sync Android project
npm run cap:build

# Open in Android Studio
npm run cap:android
```

Then in Android Studio:
1. Wait for Gradle sync to complete
2. Go to **Build → Build Bundle(s) / APK(s) → Build APK(s)**
3. APK will be in `android/app/build/outputs/apk/debug/app-debug.apk`

#### Option 2: Command Line Build

```bash
# Sync project
npm run cap:sync

# Navigate to android directory
cd android

# Build debug APK
./gradlew assembleDebug

# Or build release APK (requires signing)
./gradlew assembleRelease
```

APK will be located at:
- Debug: `android/app/build/outputs/apk/debug/app-debug.apk`
- Release: `android/app/build/outputs/apk/release/app-release.apk`

#### Option 3: Install Directly to Device

```bash
# With device connected via USB (developer mode enabled)
cd android
./gradlew installDebug

# Launch the app
adb shell am start -n com.cosmicjumper.app/.MainActivity
```

## 📱 Installing APK on Android

1. **Enable Unknown Sources**:
   - Settings → Security → Enable "Unknown Sources" or "Install from Unknown Sources"

2. **Transfer APK**:
   - Copy `app-debug.apk` to your Android device
   - Or use: `adb install android/app/build/outputs/apk/debug/app-debug.apk`

3. **Install**:
   - Open the APK file on your device
   - Tap "Install"
   - Grant necessary permissions

## 🎮 Gameplay Tips

1. **Master the Combo** - Land on consecutive platforms without missing to build your combo multiplier
2. **Use Dash Wisely** - The dash has a 2-second cooldown, use it to reach distant platforms
3. **Save Double Jump** - Keep your double jump for emergencies when you're falling
4. **Avoid Breakable Platforms** - Red platforms break after you land on them
5. **Use Magnetic Platforms** - Purple platforms pull you in, orange ones push you away
6. **Collect Power-Ups** - They appear randomly on normal platforms
7. **Watch for Portals** - Violet platforms teleport you much higher

## 🏗️ Project Structure

```
cosmic-jumper/
├── src/
│   ├── game/
│   │   ├── Game.ts              # Main game engine
│   │   ├── Player.ts            # Player class with abilities
│   │   ├── PlatformManager.ts   # Platform generation and management
│   │   ├── ParticleSystem.ts    # Visual effects
│   │   └── types.ts             # TypeScript interfaces
│   ├── main.ts                  # App initialization
│   └── style.css                # Cosmic-themed styles
├── android/                     # Capacitor Android project
├── dist/                        # Production build
└── public/                      # Static assets
```

## 🛠️ Technologies Used

- **Vite** - Fast build tool and dev server
- **TypeScript** - Type-safe JavaScript
- **Canvas API** - 2D game rendering
- **Capacitor** - Native mobile wrapper
- **Android SDK** - APK compilation

## 🎨 Design Philosophy

Cosmic Jumper reimagines the classic Doodle Jump with:
- **Unique abilities** that add strategic depth
- **Varied platform types** for dynamic gameplay
- **Progressive difficulty** with gravity zones
- **Combo system** for competitive scoring
- **Cosmic aesthetics** with dynamic visuals

## 🐛 Known Issues

- Reverse gravity zone is partially implemented
- Sound effects not yet added
- Mobile touch controls for abilities pending

## 🔮 Future Enhancements

- [ ] Sound effects and background music
- [ ] Mobile touch controls for abilities
- [ ] Achievements system
- [ ] Leaderboard integration
- [ ] Additional power-ups
- [ ] Different character skins
- [ ] Daily challenges

## 📄 License

This project is open source and available for personal and educational use.

## 🙏 Credits

Created as a creative reimagining of the classic Doodle Jump game with modern web technologies and unique gameplay mechanics.

---

**Enjoy your cosmic adventure! 🚀**
