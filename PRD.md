# 🚗🍦 LeftLane — Product Requirements Document (PRD) v2

> **Tagline:** *"Drive left. Don't drop the giant ice cream."*
> 
> A hilarious 3D web-based driving game where you deliver absurdly oversized objects on your car's roof while learning to drive on the LEFT side of the road in Australia.
> Built for the **2026 Vibe Coding Game Jam**.

---

## 1. Concept Overview

### The Idea
You are a newly arrived delivery driver in Australia, originating from a right-hand-traffic country (Vietnam). Your mission is to deliver items to the correct addresses—but the cargo consists of **COMICALLY OVERSIZED and ABSURD** objects placed on your **CAR ROOF** (a giant watermelon, a 2-meter ice cream cone, a 5-tier wedding cake, a fish tank, etc.). You must:

1. **Drive on the LEFT side** (contrary to your natural driving habits).
2. **Maintain Balance** — sharp turns, collisions, or driving in the wrong lane will cause the cargo to wobble and potentially DROP.
3. **Deliver on Time** — every order has a strict time limit.
4. **Find Easter Eggs** — discover hidden secrets placed throughout the city.

### Why This Idea is a WINNER
| Factor | Assessment |
|---------|----------|
| 🎮 **Fun Factor** | Extremely High — the visual of a giant wobbly ice cream cone navigating a roundabout is naturally hilarious. |
| 🧠 **Unique** | Completely novel fusion of balance mechanics + left-hand driving + absurd delivery. |
| 😂 **Viral Potential** | Amusing aesthetics lead to highly shareable screenshots and clips. |
| 🎯 **Simple Loop** | Accept Order → Drive → Maintain Balance → Deliver → Repeat. |
| 🥚 **Replayability** | Hidden Easter Eggs encourage players to explore and replay. |
| 📖 **Story/Heart** | Grounded in a real personal struggle — a developer learning to drive in Australia. |
| 🏆 **Vibe Jam Fit** | Meets all criteria: Instant load, no signup, web-based, ThreeJS powered. |

### One-sentence Pitch
> *"Deliver a giant wobbling ice cream cone across an Australian city — but you've never driven on the left side of the road before."*

### Genre
**Arcade / Simulation / Comedy**

---

## 2. Core Game Mechanics

### 2.1. The Delivery Loop

```
[Accept Order] → [Cargo appears on ROOF] → [Drive to Destination]
        ↑                                                    ↓
  [New Order + Cargo]   ←←←←←←←  [Delivery Successful! 💰]
                                              ↓
                                    [Cargo Dropped = Failed! 😭]
```

### 2.2. Balance Mechanic — The Heart of the Game

The cargo on the roof has its **own physics simulation** — it will react to your driving:

| Action | Balance Effect |
|-----------|-------------------|
| Gentle Turn | Cargo tilts slightly (Safe) |
| Sharp Turn | Cargo tilts heavily ⚠️ |
| Hard Braking | Cargo slides forward ⚠️ |
| Sudden Acceleration| Cargo slides backward ⚠️ |
| Collision | Cargo shakes violently 🔴 |
| Wrong Lane (Right) | Car shudders in panic → cargo tilts ⚠️ |
| Pothole / Speed bump | Cargo bounces ⚠️ |
| Smooth, correct driving| Cargo stabilizes ✅ |

**Balance bar** displayed on the HUD:
```
[🟢🟢🟢🟢🟢🟡🟡🔴🔴💀]
  Stable ────────── FALLING!
```

If the balance drops to 0 → the cargo detaches → animation of cargo rolling/splattering on the road → **DELIVERY FAILED** → money lost + player must accept a new order.

### 2.3. Oversized Cargo Types

Each order generates a random cargo — **each with distinct physics properties**:

| Cargo | Shape | Difficulty | Physics Characteristics |
|-----------|-----------|--------|-------------------|
| 🍦 **Giant Ice Cream** | Tall, narrow (cone) | ⭐⭐ | Easy to tip during turns, melts over time. |
| 🍉 **Massive Watermelon** | Round, heavy | ⭐⭐⭐ | Rolls easily when car tilts, heavy weight slows acceleration. |
| 🎂 **5-Tier Birthday Cake**| Tall, stacked | ⭐⭐⭐⭐ | Each tier wobbles independently! Tiers can be lost. |
| 🐟 **Huge Fish Tank** | Box, liquid | ⭐⭐⭐ | Water sloshes inside on turns (cool visual effect). |
| 🎈 **Giant Balloon Bunch** | Light, buoyant | ⭐⭐ | Pushed by wind, can float away if driven too fast. |
| 📦 **Pizza Box Stack** | Tall, stacked | ⭐⭐⭐ | Top boxes fly off first, lose them one by one. |
| 🦘 **Giant Plush Kangaroo**| Big, soft | ⭐ | Easiest — just wobbles comically. |
| 🏠 **Miniature Birdhouse** | Fragile | ⭐⭐⭐⭐⭐ | Extremely sensitive, the slightest bump breaks it. |

> **Key insight**: Randomizing cargo properties forces players to adapt their driving style every single run → **High replayability**.

### 2.4. Driving on the LEFT

| Situation | Challenge | Penalty if violated |
|------------|-----------|-------------------|
| **Straight Road**| Keep in the left lane | Oncoming traffic honks, car shakes. |
| **Intersection** | Turn into the correct lane | Near-misses cause the cargo to wobble violently. |
| **Roundabout** | Clockwise circulation | Going counter-clockwise = AI blocks you, cargo drops. |
| **Lane Change** | Indicator + blind spot check | Bonus points for correct blinker usage. |
| **School Zone** | 40km/h speed limit | Cops chase if speeding. |

### 2.5. Scoring & Progression

| Factor | Points/Reward |
|---------|--------------|
| ✅ Successful Delivery | +$100-500 (based on distance) |
| ✅ Fast Delivery | +$50 bonus per 10s remaining |
| ✅ 100% Intact Cargo | +$100 "Perfect Delivery" bonus |
| ✅ Traffic Compliance | +$50 "Clean Drive" bonus |
| ❌ Dropped Cargo | -$200 + lost cargo |
| ❌ Collision | -$50 per hit |
| ❌ Wrong Lane | -$10/second |

**Milestones:**
- $500: Unlock better car upgrades (e.g., better brakes).
- $1500: Unlock expanded city map (more roads + roundabouts).
- $3000: Unlock Night Mode.
- $5000: Unlock "CHAOS MODE" (x2 traffic density, extreme cargo difficulty).

---

## 3. Easter Eggs 🥚

### Hidden in the City

| Easter Egg | Location | Effect When Found |
|------------|--------|---------------|
| 🦘 **Kangaroo Crossing** | Random, rare | Stopping to yield → +$200 + "G'day Mate!" achievement. |
| 🌈 **Mysterious Rainbow**| After rain (random event)| Driving under it → car turns rainbow colors. |
| 🏪 **Vietnamese Phở Shop**| Hidden street corner | Driving in → 100% balance restore + "Just like home!" text. |
| 🎵 **Musical Ice Cream Truck**| Roaming the city | Bumping it → ice cream drops everywhere + funny animation. |
| 🛸 **UFO** | Sky, during night mode | Stop and look up for 5s → special abduction effect. |
| 📸 **Photo Spot** | Iconic landmark (bridge) | Park in the designated spot → selfie animation plays. |
| 🎰 **Reversed Street Sign**| One sign has backwards text | Read the text → unlocks secret cargo (Giant Rubber Duck 🦆). |
| 🐨 **Koala on a Tree** | Tree by the roadside | Honk horn near it → koala waves. |
| 🍺 **Aussie Pub** | Edge of the map | Park in the lot → unlock "Aussie Trucker" title/skin. |
| 🗺️ **Treasure Map** | Faint drawings on road | Collect all 3 pieces → unlocks a secret area. |

### Secret Cargo (Unlocked via Easter Eggs)

| Secret Cargo | Unlock Method | Characteristics |
|--------------|--------------|----------|
| 🦆 **Giant Rubber Duck** | Find the reversed sign | Quacks loudly on every turn. |
| 🎄 **Christmas Tree** | 10 perfect deliveries | Blinking lights, ornaments fall off when unstable. |
| 🗽 **Miniature Statue** | Find the 3 map pieces | Incredibly heavy, restricts car's top speed. |
| 🌮 **Giant Taco** | Find the Phở shop | Fillings drop out when wobbling. |

---

## 4. Visual & Art Style

### 4.1. Aesthetic
- **Low-poly Toon Shading** — Nintendo-esque style, bright and cheerful.
- **Highly Saturated Colors** — Pastel buildings, vibrant player cars.
- **Comically Oversized Cargo** — Exaggerated proportions (an ice cream cone 3x the height of the car).
- **Particle Effects** — Confetti on successful delivery, sparkles, smoke during hard braking.

### 4.2. Color Palette
```
Sky:        #87CEEB → #FFB347 (gradient sunset)
Road:       #555555 with white/yellow markings
Grass:      #7CCD7C
Buildings:  Pastel mix (#FFB3BA, #BAE1FF, #FFFFBA, #B5EAD7)
Player Car: Bright orange #FF6B35 (stands out easily)
Cargo:      Vibrant, saturated colors per unique item
UI:         Dark translucent overlays with rounded corners
```

### 4.3. Camera
- **Third-person Chase Camera** — Positioned behind and slightly above, looking down at the car and cargo.
- **Camera Shake** on collisions.
- **Slight Zoom Out** during high speeds (amplifies the sense of speed).
- **Dynamic Focus** zooms in slightly on the cargo when it wobbles dangerously (dramatic effect).

---

## 5. UI/UX Design

### 5.1. HUD Layout

```
┌─────────────────────────────────────────────────────────────┐
│  💰 $1,250                                    ⏱ 0:45      │
│                                                             │
│                                                             │
│               ┌────────────────────────┐                    │
│               │                        │                    │
│               │    🚗 ← Car + Cargo    │                    │
│               │                         │                    │
│               │                        │                    │
│               └────────────────────────┘                    │
│                                                             │
│  📦 Delivering:                    Balance:                 │
│  Giant Ice Cream 🍦               [🟢🟢🟢🟡🔴💀]         │
│                                                             │
│  ↗ 320m to destination                      45 km/h       │
│                                                             │  
│  ┌──────────────────────────────────────────────┐          │
│  │ 💡 TIP: Keep left at the roundabout!         │          │
│  └──────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

### 5.2. Game States

```
TITLE SCREEN          GAMEPLAY              DELIVERY RESULT
┌──────────┐         ┌──────────┐          ┌──────────────┐
│ LeftLane │         │  Drive   │          │ ⭐ PERFECT!  │
│ 🚗🍦    │  ──→    │  + keep  │  ──→     │ +$350        │
│          │         │  balance │          │ Streak: x3   │
│ [START]  │         │          │          │ [NEXT ORDER] │
└──────────┘         └──────────┘          └──────────────┘
                           │
                           ↓ (cargo dropped)
                     ┌──────────┐
                     │ 💥 OOPS! │
                     │ Ice cream│
                     │ melted on│
                     │ the road!│
                     │ [RETRY]  │
                     └──────────┘
```

---

## 6. Sound Design

| Event | Sound | Method |
|-------|-------|--------|
| Engine | Low hum, pitch increases with speed | Web Audio API oscillator |
| Horn | Classic car horn | Web Audio API |
| Turn Signal | Click-click-click | Web Audio API |
| Cargo Wobble| Creaking, shifting sounds | Web Audio API |
| Cargo Drop | Crash/splat (varies by cargo type)| Web Audio API |
| Delivery Success| Cheerful chime + cash register | Web Audio API |
| Wrong Lane | Oncoming car horn blast | Web Audio API |
| Collision | Bump/thud | Web Audio API |
| Background | Chill lo-fi beats | Web Audio API generated |
| Easter Egg Found| Mystery sparkle sound | Web Audio API |

> **All sounds generated procedurally via the Web Audio API** — zero external asset downloads required = instant load times ✅

---

## 7. Technical Architecture

### 7.1. Tech Stack

| Component | Choice | Reason |
|-----------|--------|--------|
| **3D Engine** | Three.js | Recommended by the jam, lightweight, fast. |
| **Physics** | Cannon-es | RaycastVehicle support + rigid body constraints for cargo. |
| **Build Tool** | Vite | Lightning-fast HMR, tiny output bundle. |
| **Language** | Vanilla JS (ES6+) | Simplest setup, maximum performance sans overhead. |
| **Audio** | Web Audio API | Zero asset downloads. |
| **Deploy** | Vercel | Seamless CI/CD integration, fast global edge CDN. |
| **Base Repo** | `cconsta1/threejs_car_demo` | Excellent base with pre-configured Cannon-es and toon shaders. |

### 7.2. File Structure

```
carfun/
├── index.html                 # Entry point + Vibe Jam widget
├── vite.config.js
├── package.json
├── public/
│   └── favicon.ico
├── src/
│   ├── main.js                # Entry, init game
│   ├── game/
│   │   ├── Game.js            # Main loop, state machine
│   │   ├── World.js           # Scene, lighting, sky, ground
│   │   ├── CityMap.js         # Procedural city: roads, buildings, intersections
│   │   ├── Vehicle.js         # Car physics (Cannon-es RaycastVehicle)
│   │   ├── CargoSystem.js     # 🆕 Cargo physics, balance thresholds
│   │   ├── Camera.js          # Third-person follow camera
│   │   ├── TrafficAI.js       # AI vehicles driving left
│   │   ├── TrafficLights.js   # Traffic light logic
│   │   └── RoadSigns.js       # Australian road signs geometry
│   ├── delivery/
│   │   ├── DeliveryManager.js # 🆕 Order generation, timers
│   │   ├── PassengerMarker.js # 🆕 Glowing markers for pickup/dropoff
│   │   └── CargoTypes.js      # 🆕 Cargo mass/tilt definitions
│   ├── easter-eggs/
│   │   ├── EasterEggManager.js# 🆕 Handles all secret discoveries
│   │   ├── Kangaroo.js        # 🆕 Random kangaroo behavior
│   │   ├── PhoShop.js         # 🆕 Vietnamese restaurant logic
│   │   └── SecretCargo.js     # 🆕 Unlocking hidden items
│   ├── ui/
│   │   ├── HUD.js             # Overlay data (speed, balance, money)
│   │   ├── TitleScreen.js     # CSS-based start menu
│   │   ├── DeliveryResult.js  # 🆕 Splash screens for pass/fail
│   │   ├── MobileControls.js  # Touch joystick + on-screen buttons
│   │   └── Tips.js            # In-game tutorial messages
│   ├── audio/
│   │   └── AudioManager.js    # 🆕 Web Audio API synthesizers
│   ├── scoring/
│   │   └── ScoreManager.js    # Economy and milestone progression
│   ├── portal/
│   │   └── VibeJamPortal.js   # Entry/exit handling
│   └── utils/
│       ├── constants.js       # App-wide vars (colors, forces)
│       └── helpers.js         # Math and geometry generators
├── PRD.md
└── README.md
```

### 7.3. Cargo Physics (Core Innovation)

```javascript
// Cargo sits on the car roof as an independent physics body
// Attached via a spring constraint (NOT rigidly fixed)
const cargoConfig = {
  // Spring connecting cargo to the roof
  springStiffness: 50,      // Firmness of attachment
  springDamping: 5,          // How quickly wobble settles
  springRestLength: 0,       // Resting seamlessly on the roof
  
  // Balance parameters
  maxTiltAngle: 0.6,         // radians — exceeding this means detachment
  wobbleDecay: 0.95,         // Smoothing factor over time
  
  // Per-cargo distinct characteristics
  types: {
    iceCream:  { mass: 5,  height: 3,  tiltSensitivity: 1.2, shape: 'cone' },
    watermelon:{ mass: 20, height: 1.5, tiltSensitivity: 0.8, shape: 'sphere' },
    cake:      { mass: 8,  height: 4,  tiltSensitivity: 1.5, shape: 'stack' },
    fishTank:  { mass: 15, height: 1.2, tiltSensitivity: 1.0, shape: 'box', hasLiquid: true },
    balloons:  { mass: 0.5,height: 5,  tiltSensitivity: 0.5, shape: 'cluster', windAffected: true },
    pizzaStack:{ mass: 3,  height: 2.5, tiltSensitivity: 1.3, shape: 'stack', losePieces: true },
    kangaroo:  { mass: 10, height: 2,  tiltSensitivity: 0.6, shape: 'blob' },
    birdHouse: { mass: 2,  height: 1.5, tiltSensitivity: 2.0, shape: 'box', fragile: true },
  }
};
```

### 7.4. Vibe Jam Integration

```html
<!-- Widget (required) -->
<script async src="https://jam.pieter.com/2026/widget.js"></script>
```

```javascript
// Portal handling
const urlParams = new URLSearchParams(window.location.search);
const isFromPortal = urlParams.get('portal') === 'true';
const refGame = urlParams.get('ref');
const username = urlParams.get('username');

if (isFromPortal) {
  // Bypass title screen; spawn at the entry portal with cargo ready
  game.spawnAtPortal(username, refGame);
}

// Exit portal mechanics — driving into a specific glowing zone
function exitPortal(playerStats) {
  const params = new URLSearchParams({
    username: playerStats.name || 'driver',
    color: 'orange',
    speed: playerStats.speed || '5',
    ref: window.location.hostname
  });
  window.location.href = `https://jam.pieter.com/portal/2026?${params}`;
}
```

---

## 8. Development Plan

### Timeline: 22 Days (April 9 → April 30, 2026)

| Phase | Days | Deliverables |
|-------|------|--------------|
| **Phase 1: Core** | Days 1-7 | Drivable car + procedural city grid + basic cargo mechanics. |
| **Phase 2: Gameplay**| Days 8-14 | Delivery loop + scoring + traffic simulation + UI feedback. |
| **Phase 3: Fun** | Days 15-18 | Easter eggs + audio + varied cargo types + visual polish. |
| **Phase 4: Ship** | Days 19-22 | Jam Portals + mobile touch controls + deployment + final submission. |

### Phase 1: Core Engine (Days 1-7)
| Day | Task |
|-----|------|
| 1 | Setup base repo, migrate to Vite, implement `package.json` cleanup. |
| 2 | Construct basic Three.js scene (sky, ground, lighting, toon shaders). |
| 3 | Refine Cannon-es RaycastVehicle mapped to WASD inputs. |
| 4 | Abstract procedural city generation (left-hand road markings, intersections). |
| 5 | **CARGO SYSTEM**: Isolate independent physics body, apply spring constraints. |
| 6 | Stabilize 3rd-person chase camera (shake behaviors, speed FOV adjustments). |
| 7 | Implement initial HUD (speedometer, balance bar UI, active timer). |

### Phase 2: Delivery Gameplay (Days 8-14)
| Day | Task |
|-----|------|
| 8 | Build overarching DeliveryManager (randomized destinations, pickup zones). |
| 9 | Add foundational logic for diverse cargo configurations. |
| 10| Establish economy loops (money logic, delivery streaks, milestones). |
| 11| Deploy basic AI traffic logic enforcing left-hand lane discipline. |
| 12| Program local traffic control (traffic lights + procedural road signs). |
| 13| Overlay real-time feedback systems (e.g., "WRONG LANE!" warnings). |
| 14| Construct end-of-run state screens (Result modals, restart hooks). |

### Phase 3: Fun & Polish (Days 15-18)
| Day | Task |
|-----|------|
| 15| Drop in Easter Eggs (Kangaroo behavior, Phở shop interactions). |
| 16| Configure Web Audio API soundscape (Engine loops, UI chirps). |
| 17| Finalize remaining cargo types + Easter Egg unlockables. |
| 18| Layer over visual sugar (tire smoke particles, delivery confetti). |

### Phase 4: Ship It (Days 19-22)
| Day | Task |
|-----|------|
| 19| Wire Vibe Jam Portal requirements (Entry scripts + Exit triggers). |
| 20| Optimize mobile experience (On-screen joysticks + touch event bubbling). |
| 21| Lock staging environment, deploy to Vercel production edge. |
| 22| Final QA, capture submission screenshot, prepare 1-sentence jam pitch. |

---

## 9. Performance Requirements

| Metric | Target |
|--------|--------|
| Initial Load Time | < 2 seconds |
| FPS (Desktop) | 60fps |
| FPS (Mobile) | 30fps absolute minimum |
| Bundle Size | < 2MB |
| External Assets | ZERO (100% procedural) |
| Loading Screens | NONE |

---

## 10. Competition Compliance Checklist

- [ ] ≥90% code is AI-generated.
- [ ] Game created entirely after April 1, 2026.
- [ ] Fully web accessible; absolutely NO login or signup.
- [ ] 100% Free-to-play.
- [ ] NO loading screens, NO heavy resource downloads.
- [ ] Hosted on a recognizable domain/subdomain.
- [ ] Embedded Vibe Jam tracking widget.
- [ ] Integrates entry/exit portals pointing to `jam.pieter.com/portal/2026`.
- [ ] Fully playable on mobile browsers.
- [ ] Eye-catching submission screenshot captured.
- [ ] One-sentence pitch finalized.

### Submission Meta

| Field | Content |
|-------|-------|
| **Game Name** | LeftLane |
| **Pitch** | *"Deliver a giant wobbling ice cream cone across an Australian city — but you've never driven on the left side of the road before."* |
| **Genre** | Simulation (Other: Arcade Comedy Delivery) |
| **Inspiration**| Personal struggle adapting to Australian left-hand traffic, mashed up with the absurd urgency of Crazy Taxi. |
| **Engine** | ThreeJS |
| **Mobile Ready**| Yes |
| **Multiplayer** | No |
| **Portal** | Yes |

---

## 11. Risks & Mitigations

| Risk | Probability | Mitigation Strategy |
|------|-----------|------------|
| Cargo physics tuning proves overly complex | High | Begin with rigid bodies. If necessary, fallback to visual-only CSS/Transform wobbles to guarantee playability. |
| Poor mobile browser performance | High | Strictly enforce low-poly counts. Aggressive LOD scaling; hard limits on active particles. |
| Missing the aggressive submission deadline | Medium | Deliver Core (Phases 1+2) first as a viable MVP. De-prioritize Phase 3 features if crunched. |
| Exceeding bundle size constraints | Low | Procedural geometry approach inherently avoids massive 3D model footprint. |
| Jittery 3rd-person camera follow | Medium| Apply smoothed interpolation (LRP) and adhere to fixed physics timesteps. |

---

## 12. References

### Technical
- [Three.js Documentation](https://threejs.org/docs/)
- [Cannon-es Documentation](https://pmndrs.github.io/cannon-es/)
- [cconsta1/threejs_car_demo](https://github.com/cconsta1/threejs_car_demo) — Core foundational reference
- [Vibe Jam Portal Code Reference](https://gist.github.com/levelsio/ffdbfe356b421b97a31664ded4bc961d)
- [SBCode Three.js Car Physics Basics](https://sbcode.net/threejs/physics-car/)

### Game Design Inspiration
- **Crazy Taxi** — Arcade pacing, delivery loop, chaotic enthusiasm.
- **Overcooked** — Hilarious panic mechanics.
- **Moving Out** — Exaggerated physics logic layered over simple tasks.
- **The Great Taxi Assignment** (Vibe Jam 2025 winner) — Proving the value of a tight, polished loop.

### Real-World Driving Resource
- [NSW Roundabout Navigational Rules](https://www.nsw.gov.au)
- [QLD Road Legal Code](https://www.qld.gov.au)

---

> ⚠️ **DEADLINE: May 1, 2026 @ 13:37 UTC — 22 days remaining!**

*PRD v2 — Updated: 2026-04-09*
*Author: Tom (tomcandev)*
