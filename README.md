# 🛸🍕 UFOber

**"Fly. Drive. Deliver. Don't drop it."**

> *You're an alien who landed on Earth and decided to moonlight as a delivery driver. Nobody told you the roads are THIS chaotic.*

Built for the **2026 Vibe Coding Game Jam** — a physics-based alien delivery simulator where you transform your UFO-car to fly over gridlocked traffic, but keeping your cargo balanced on the roof is a whole other mission.

---

## 📖 The Story

You are **Zyx-7**, an extraterrestrial who crash-landed on Earth and needed quick credits to fix your ship. The only gig you could get? Food delivery.

Your vehicle? A hybrid UFO-car that can drive on streets *or* transform into a hovering disc to fly over traffic. The problem? The moment you go airborne, physics becomes your enemy — every gust of wind, every sharp turn, every sudden landing threatens to send your cargo spiraling into the stratosphere.

Balance the cargo. Beat the timer. Don't embarrass your species.

---

## 🎮 Gameplay

- **Drive Mode**: Navigate city streets, obey (or ignore) traffic lights, dodge speed bumps and fruit stands
- **Physics-Based Cargo**: Your delivery sits on the roof attached by a constraint — sharp turns and hard braking will make it wobble, tilt, and eventually fly off
- **Deliver for Credits**: Reach the glowing **teal pickup beam** → cargo loads → race to the **purple dropoff beam** before time runs out
- **Reset / Beam Up**: Press `R` to instantly right your vehicle if you flip

### Controls
| Key | Action |
|-----|--------|
| `W` / `↑` | Accelerate |
| `S` / `↓` | Brake / Reverse |
| `A` / `←` | Steer Left |
| `D` / `→` | Steer Right |
| `Space` | Boost Jump |
| `R` | Beam Up (reset / flip car) |

---

## 🛠️ Technical Architecture

**100% procedural — zero asset downloads.**

- **Three.js** — Rendering & toon-shaded visuals
- **Cannon-es** — RaycastVehicle physics + cargo constraint simulation
- **Vite** — Lightning-fast bundler with HMR

Everything in the scene — roads, buildings, traffic lights, roundabouts, the car, the cargo — is built entirely from `BoxGeometry`, `CylinderGeometry`, and `SphereGeometry`. Not a single `.gltf` or `.png` file exists in this project.

### City Generation
A procedural 7×7 grid generates:
- 4-way intersections with cycling traffic lights
- Roundabouts with clockwise flow arrows
- T-junctions at grid edges
- Pastel toon-shaded buildings filling every block
- Speed bumps and fruit stands as physics hazards

### Cargo Physics
The cargo box sits on the car roof connected via a physics `PointToPointConstraint`. During delivery:
1. The tilt angle between the car's up-vector and the cargo's up-vector is calculated every frame
2. An artificial spring torque resists tilting (simulated spring: `torque = tiltAngle × 100`)
3. If tilt exceeds `maxTilt (0.5 rad ≈ 30°)` — constraint breaks, delivery fails

### Minimap
A dual-render pipeline using WebGL `setScissor` / `setViewport` draws a live top-down `OrthographicCamera` view to the top-right corner.

---

## 🚀 Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` and beam down to Earth. 🛸

---

## 🏆 Vibe Jam 2026

> 📋 **[Register your entry here →](https://docs.google.com/forms/d/e/1FAIpQLScDMosFxjSL7SXSP5FYfh_XpDNKYA2bkgbDYRh2WvV7NUo0Ow/viewform)**

- ✅ Built entirely with AI assistance (≥90% AI-generated code)
- ✅ Created after April 1, 2026
- ✅ No login, no signup, 100% free
- ✅ Zero loading screens, zero external assets
- ✅ Embedded Vibe Jam tracking widget (`vibejam.cc/2026/widget.js`)
- ✅ Portal entry/exit integration (`vibejam.cc/portal/2026`)

**One-sentence pitch:** *"You're an alien delivery driver who can fly over traffic — but keeping the pizza on your roof is harder than it looks."*

### Prizes
| 🏆 Gold | 🥈 Silver | 🥉 Bronze |
|--------|----------|----------|
| $20,000 | $10,000 | $5,000 |

**Deadline: May 1, 2026 @ 13:37 UTC**

---

*UFOber v1.0 — Built by tomcandev for Vibe Jam 2026*
