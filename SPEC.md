# Breakout 2: The Return of the Brick-Killer — SPEC.md

## Concept & Vision

A visually stunning 3D breakout game where the classic arcade mechanic is elevated with Three.js into a dynamic third dimension. The game features the **rero technicolor** aesthetic—elegant, vibrant colors against deep space backgrounds—combined with modern frosted-glass UI that feels premium and cohesive. The 3D perspective creates depth and drama while maintaining the core paddle-and-ball addictiveness.

The experience should feel like playing in a futuristic neon arcade: the ball glows as it streaks through space, bricks shatter with particle explosions, and the entire UI has that sophisticated glass-morphism quality.

---

## Design Language - Rero Technicolor Palette

### Primary Palette
| Role | Color | Hex |
|------|-------|-----|
| Background | Deep Space Black | `#0A0A1A` |
| Primary | Electric Blue | `#0066FF` |
| Secondary | Vibrant Magenta | `#FF00AA` |
| Accent 1 | Bright Cyan | `#00FFFF` |
| Accent 2 | Electric Orange | `#FF6600` |
| Accent 3 | Lime Green | `#00FF66` |
| Accent 4 | Vivid Purple | `#9933FF` |

### Brick Color Assignment (by row, top to bottom)
- Row 1: `#FF00AA` (Magenta)
- Row 2: `#9933FF` (Purple)
- Row 3: `#0066FF` (Blue)
- Row 4: `#00FFFF` (Cyan)
- Row 5: `#00FF66` (Green)
- Row 6: `#FF6600` (Orange)

### Frosted Glass UI
- Background: `rgba(255, 255, 255, 0.08)`
- Border: `1px solid rgba(255, 255, 255, 0.15)`
- Blur: `backdrop-filter: blur(16px)`
- Border-radius: `16px`
- Box-shadow: `0 8px 32px rgba(0, 0, 0, 0.4)`

---

## Layout & Structure

### 3D Scene Layout
- **Camera**: Perspective, positioned at angle looking down at play field (z=15, y=5)
- **Play Field**: 16 units wide × 20 units deep, bounded by invisible walls
- **Paddle**: Centered at front of field (y = -8), moves left/right
- **Ball**: Starts on paddle, launches upward into brick field
- **Brick Grid**: 10 columns × 6 rows, positioned at top third of field

### Camera Angle
```
        [Camera]
            \
             \  (looking down at ~20° angle)
              \
   [Brick Grid Area]
   
   [Play Field]
   
   [Paddle Area]
```

### UI Overlay (HTML/CSS positioned over canvas)
- **Top bar**: Score (left), Level (center), Lives (right) — frosted glass style
- **Center overlay** (for menus/game over): Large frosted glass panel
- **Bottom hint**: Control instructions in small frosted pill

---

## Features & Interactions

### Core Gameplay
1. **Paddle Control**
   - Mouse: Paddle follows mouse X position (clamped to play field bounds)
   - Keyboard: Left/Right arrows move paddle at constant speed
   - Paddle cannot leave the play field boundaries

2. **Ball Physics**
   - Bounces off walls (left, right, top) with angle reflection
   - Bounces off paddle with angle based on hit position (edges = sharper angles)
   - Bounces off bricks and destroys them
   - Falls through bottom = lose life

3. **Brick Destruction**
   - Single hit destroys brick
   - Score: 10 points per brick × row multiplier (top rows worth more)
   - Particle burst on destruction matching brick color

4. **Lives System**
   - Start with 3 lives (displayed as ball icons)
   - Lose life when ball falls below paddle
   - Game over at 0 lives

5. **Level Progression**
   - Clear all bricks → next level
   - Each level: ball speed increases by 10%
   - Brick patterns vary (can be different configurations)
   - Max 5 levels, then victory screen

### Power-Ups (drop from random bricks, 20% chance)
- **Multi-Ball** (cyan): Spawns 2 additional balls
- **Expand Paddle** (green): Paddle width +50% for 10 seconds
- **Slow Ball** (orange): Ball speed -30% for 8 seconds

### UI States
1. **Start Screen**: "3D BREAKOUT" title + "Click to Start" + controls hint
2. **Playing**: Top bar visible, game active
3. **Paused**: Overlay with "PAUSED" text + resume instruction
4. **Life Lost**: Brief "LIFE LOST" flash, then respawn ball on paddle
5. **Game Over**: Final score display + "Click to Restart"
6. **Victory**: "YOU WIN" + final score + "Play Again" button

---

## Component Inventory

### 3D Components

#### Paddle
- **Geometry**: Rounded box, 3 units wide × 0.5 units tall × 1 unit deep
- **Material**: MeshPhysicalMaterial with metallic finish, Electric Blue
- **Effect**: Subtle emissive glow on hit

#### Ball
- **Geometry**: Sphere, radius 0.3 units, 32 segments
- **Material**: MeshPhysicalMaterial, white core with emissive cyan glow
- **Effect**: Trail particles as it moves (last 10 positions, fading)

#### Bricks
- **Geometry**: Rounded box, 1.4 units wide × 0.6 units tall × 0.8 units deep
- **Material**: MeshPhysicalMaterial with slight metallic, color per row
- **Gap**: 0.1 units between bricks
- **Effect**: Emissive pulse animation, particle burst on destroy

#### Walls (invisible boundaries)
- Left, right, top walls: invisible collision planes
- Bottom: death zone (triggers life lost)

#### Play Field
- **Floor**: Wireframe grid or subtle plane, dark with grid lines
- **Side walls**: Optional glowing edge lines in cyan

### UI Components

#### Top Bar
- Fixed position, top: 0, full width
- Height: 60px
- Frosted glass background
- Content: Score | Level | Lives

#### Center Modal (for menus)
- Centered, max-width 400px
- Heavy frosted glass effect
- Title + message + action button(s)

#### Control Hint Pill
- Bottom center, small frosted pill
- Text: "Mouse or ← → to move"

#### Score Display
- "SCORE" label small, number large
- Font: monospace for numbers
- Color: white with slight glow

#### Lives Display
- Row of sphere icons (● ● ●)
- Lost lives shown as empty circles (○ ○ ○)

---

## Technical Approach

### Stack
- **Three.js** (r150+) via CDN
- **Vanilla JavaScript** (ES6+)
- **HTML5/CSS3** for UI overlay
- Single `index.html` with embedded styles and scripts (for simplicity)

### Architecture
```
Game
├── init() - Setup scene, camera, renderer, lights
├── createPlayField() - Floor, boundaries
├── createPaddle() - Paddle mesh + controls
├── createBall() - Ball mesh + physics
├── createBricks() - Grid of brick meshes
├── gameLoop() - requestAnimationFrame loop
│   ├── update() - Move ball, check collisions
│   ├── render() - Render scene
│   └── updateUI() - Sync HTML UI
├── handleCollisions() - Ball vs walls/paddle/bricks
├── spawnParticles() - Particle effects
├── checkPowerUps() - Handle power-up logic
└── UI state machine - start/play/pause/gameover/victory
```

### Collision Detection
- AABB (Axis-Aligned Bounding Box) for brick collisions
- Sphere-plane for paddle collision (with angle calculation)
- Simple boundary checks for walls

### Performance Considerations
- Object pooling for particles (max 100)
- Remove destroyed brick meshes from scene
- Limit particle count to prevent slowdown

---

## File Structure

```
breakout2/
├── SPEC.md (this file)
└── index.html (complete game - single file)
```

All CSS and JavaScript embedded in index.html for portability.

---

## Polish Details

- Ball trail: 8-frame ghost trail with opacity fade
- Brick glow: subtle pulsing emissive (sine wave)
- Paddle hit: brief flash effect
- Particle burst: 12-15 small cubes exploding outward
- Screen shake: subtle 2px shake on brick destruction
- UI transitions: 300ms ease-out for all state changes
- Sound: None (keep it simple, visual-only)

---

## Controls Reference

| Input | Action |
|-------|--------|
| Mouse Move | Move paddle left/right |
| Left Arrow | Move paddle left |
| Right Arrow | Move paddle right |
| Click | Start game / Launch ball / Restart |
| Escape | Pause/Resume |