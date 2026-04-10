# 🚗🍦 LeftLane — The Melbourne Milk-Run

**"Drive Left, Don't Drop!"**

Welcome to *LeftLane: The Melbourne Milk-Run*, an unhinged physics-based delivery simulator designed for the **2026 Vibe Coding Game Jam**.

---

## 📖 The Story

Australia, 2026. The gig-economy has officially gone feral. 
You are a contracted delivery driver for an untested tech startup that insists on strapping comically oversized, highly unbalanced cargo to the roof of a tiny hatchback using nothing but cheap bungee cords.

Your mission? Navigate the perilous grid of Melbourne's outer suburbs. 
Your challenge? You must perfectly memorize **Left-Hand Traffic** rules while dodging static speed bumps, swerving around stray fruit stands, and perfectly braking at four-way intersections. One sharp turn, one harsh brake, or one clipping of a roundabout curb, and your cargo (and your paycheck) will be violently scattered across the asphalt.

Deliver the goods. Keep the balance. Respect the left lane.

---

## 🎮 Gameplay Features

* **Advanced Cargo Physics Engine**: Powered by `cannon-es`, your cargo sits on the roof bound only by a flexible point-to-point constraint. The game organically calculates your Center of Gravity and Tilt Delta. Brake too hard, or twist the steering wheel too fast, and the constraint snaps. 
* **Procedural City Generator**: Every play session spawns a unique 7x7 grid city out of pastel geometry. Master complex road systems including Roundabouts (clockwise only!), T-Junctions, and 4-way intersections equipped with cycling traffic lights.
* **Minimap GPS Overlay**: A high-performance dual-render `OrthographicCamera` pipeline using WebGL Scissor/Viewport masking feeds a live top-down map to the corner of your screen. 
* **Interactive Hazards**: Yellow speed bumps will test your suspension, while chaotic fruit stands on the sidewalk are comprised of dynamic physics spheres. Crash into a stand and watch the apples roll!
* **Touch/Web Friendly UI**: Complete with an HTML DOM-layered HUD displaying real-time monetary penalties, a live Physics Balance Bar, and emergency Reset macros!

---

## 🛠️ Technical Architecture

This project strictly adheres to a "No-Asset Download" rule. 
* Everything you see is **Procedurally Built** — not a single `.gltf`, `.obj`, or `.png` is loaded from a hard drive. 
* Textures are procedural Three.js Toon Materials.
* The city, cars, road stripes, and traffic lights are purely mathematical `BoxGeometry` and `CylinderGeometry`.
* Bundled ultra-fast using **Vite**. Hot-Module-Reloading ensures zero-latency workflow iterations.

### Dependencies
- **Three.js** (Rendering)
- **Cannon-es** (Physics & Collisions)
- **Vite** (Build Tooling)

## 🚀 Running Locally

Ready to drive?
```bash
npm install
npm run dev
```
Open `http://localhost:3000` or whatever port Vite provides, and hold on tight to your cargo!
