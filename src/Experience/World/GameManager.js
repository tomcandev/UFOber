import * as THREE from 'three'

// ─────────────────────────────────────────────────────────────────────────────
// Phase A: Read portal params from URL
// ─────────────────────────────────────────────────────────────────────────────
const urlParams = new URLSearchParams(window.location.search)
const IS_FROM_PORTAL = urlParams.get('portal') === 'true'
const PORTAL_REF     = urlParams.get('ref')     || ''
const PORTAL_USER    = urlParams.get('username') || 'alien'
const PORTAL_COLOR   = urlParams.get('color')   || 'orange'
const PORTAL_SPEED   = urlParams.get('speed')   || '5'

const VIBE_JAM_PORTAL_URL = 'https://vibejam.cc/portal/2026'

export default class GameManager {
    constructor(world) {
        this.world = world
        this.experience = world.experience
        this.scene = world.scene
        this.car = world.simpleCar

        this.state = 'idle' // idle, delivering, failed, success
        this.money = 0
        this.timer = 0

        this.pickupMarker  = null
        this.dropoffMarker = null
        this.exitPortal    = null   // Phase A: the glowing portal object

        // Phase B: mobile joystick tracking state
        this._joystickActive = false
        this._joystickId     = null
        this._joystickOrigin = { x: 0, y: 0 }
        this._joystickDelta  = { x: 0, y: 0 }

        this.createUI()
        this._createExitPortal()   // Phase A

        // If coming in from another game via portal, greet the player
        if (IS_FROM_PORTAL) {
            setTimeout(() => {
                this.showMessage(
                    `🌀 Warping in from the Vibe Jam!<br><span style="font-size:22px">Welcome, ${PORTAL_USER}! 🛸</span>`,
                    '#00ffcc'
                )
            }, 800)
        }

        // Spawn first pickup shortly after start
        setTimeout(() => this.spawnPickup(), IS_FROM_PORTAL ? 1500 : 2000)
    }

    // ─── Phase A: Exit Portal ────────────────────────────────────────────────
    _createExitPortal() {
        const group = new THREE.Group()

        // 1. Base glow disc
        const discGeo  = new THREE.CylinderGeometry(3.5, 3.5, 0.3, 32)
        const discMat  = new THREE.MeshBasicMaterial({ color: 0x00ff88, transparent: true, opacity: 0.5 })
        const disc     = new THREE.Mesh(discGeo, discMat)
        group.add(disc)

        // 2. Spinning torus ring
        const torusGeo = new THREE.TorusGeometry(4, 0.25, 12, 48)
        const torusMat = new THREE.MeshBasicMaterial({ color: 0x00ffcc })
        this._portalTorus = new THREE.Mesh(torusGeo, torusMat)
        this._portalTorus.rotation.x = -Math.PI / 2
        group.add(this._portalTorus)

        // 3. Inner sphere (portal "hole")
        const sphereGeo = new THREE.SphereGeometry(2.5, 24, 24)
        const sphereMat = new THREE.MeshBasicMaterial({ color: 0x001a0d, transparent: true, opacity: 0.85 })
        const sphere    = new THREE.Mesh(sphereGeo, sphereMat)
        sphere.position.y = 2.5
        group.add(sphere)

        // 4. Floating label above the portal
        const canvas  = document.createElement('canvas')
        canvas.width  = 512
        canvas.height = 128
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = 'rgba(0,0,0,0)'
        ctx.clearRect(0, 0, 512, 128)
        ctx.font = 'bold 42px Arial'
        ctx.fillStyle = '#00ffcc'
        ctx.textAlign = 'center'
        ctx.fillText('🌀 Vibe Jam Portal', 256, 72)

        const tex    = new THREE.CanvasTexture(canvas)
        const sprGeo = new THREE.PlaneGeometry(8, 2)
        const sprMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
        this._portalLabel = new THREE.Mesh(sprGeo, sprMat)
        this._portalLabel.position.y = 6.5
        group.add(this._portalLabel)

        // Place portal at a fixed corner of the map (far edge of city)
        group.position.set(120, 0, 120)
        this.scene.add(group)
        this.exitPortal = group
    }

    _updateExitPortal() {
        if (!this.exitPortal) return
        const t = this.experience.time.elapsed * 0.001
        this._portalTorus.rotation.z = t * 1.2
        this._portalLabel.lookAt(this.experience.camera.instance.position)

        // Pulse opacity
        const disc = this.exitPortal.children[0]
        disc.material.opacity = 0.35 + 0.2 * Math.sin(t * 2)

        // Check if car is close → exit to Vibe Jam
        const carPos = this.car.getPosition()
        const portalPos = this.exitPortal.position
        const dist = carPos.distanceTo(portalPos)

        if (dist < 6) {
            this._doExitPortal()
        }
    }

    _doExitPortal() {
        // Prevent double-triggering
        if (this._portalTriggered) return
        this._portalTriggered = true

        this.showMessage('🌀 WARPING TO VIBE JAM!<br><span style="font-size:22px">See you on the other side! 👽</span>', '#00ffcc')

        const controller = this.world?.simpleCarController
        const speed = controller
            ? Math.abs(this.car.vehicle?.chassisBody?.velocity?.length?.() || 5).toFixed(1)
            : '5'

        const params = new URLSearchParams({
            username: PORTAL_USER !== 'alien' ? PORTAL_USER : 'ufo_driver',
            color:    'lime',
            speed:    speed,
            ref:      window.location.hostname || 'ufober.tomcandev.com',
            hp:       '100'
        })

        setTimeout(() => {
            window.location.href = `${VIBE_JAM_PORTAL_URL}?${params.toString()}`
        }, 1800)
    }

    // ─── createUI: HUD + Phase B mobile controls ─────────────────────────────
    createUI() {
        const oldUI = document.getElementById('game-ui')
        if (oldUI) oldUI.remove()

        this.uiContainer = document.createElement('div')
        this.uiContainer.id = 'game-ui'

        const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0
        const mobileCSS = isTouchDevice ? 'block' : 'none'

        this.uiContainer.innerHTML = `
            <!-- ── HUD top-left ───────────────────────────────────────────── -->
            <div style="position:absolute;top:10px;left:10px;color:white;background:rgba(5,0,30,0.75);padding:15px;border-radius:12px;font-family:'Courier New',monospace;border:1px solid rgba(138,43,226,0.6);backdrop-filter:blur(6px);">
                <div style="font-size:13px;color:#a855f7;letter-spacing:2px;margin-bottom:8px;">🛸 UFOber HQ</div>
                <div style="font-size:22px;color:#4ADE80;font-weight:bold;margin-bottom:8px;">💰 Credits: $<span id="money">0</span></div>
                <div style="font-size:14px;margin-bottom:5px;color:#cbd5e1;">⏱️ Timer: <span id="timer" style="color:white;font-weight:bold;">--</span></div>
                <div style="font-size:14px;margin-bottom:10px;color:#cbd5e1;">📡 Mission: <span id="delivery-state" style="color:#facc15;font-weight:bold;">Awaiting Orders</span></div>
                <div style="font-size:12px;color:#94a3b8;margin-bottom:4px;">CARGO STABILITY</div>
                <div style="width:200px;height:10px;background:#1e1b4b;border:1px solid #4c1d95;border-radius:5px;overflow:hidden;">
                    <div id="balance-bar" style="width:100%;height:100%;background:#4ADE80;transition:width 0.1s,background 0.1s;border-radius:5px;"></div>
                </div>
            </div>

            <!-- ── Portal hint (top-right) ───────────────────────────────── -->
            <div style="position:absolute;top:10px;right:10px;color:#00ffcc;background:rgba(0,20,10,0.75);padding:10px 14px;border-radius:10px;font-family:'Courier New',monospace;font-size:12px;border:1px solid #00ffcc55;backdrop-filter:blur(4px);letter-spacing:1px;">
                🌀 Portal → NE corner
            </div>

            <!-- ── Centre message ─────────────────────────────────────────── -->
            <div id="center-message" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);display:none;font-family:'Courier New',monospace;font-size:48px;font-weight:bold;text-align:center;text-shadow:0 0 20px rgba(168,85,247,0.8),2px 2px 4px rgba(0,0,0,0.8);pointer-events:none;"></div>

            <!-- ── Desktop reset button ────────────────────────────────────── -->
            <button id="reset-car-btn" style="display:${isTouchDevice ? 'none' : 'block'};position:absolute;bottom:20px;right:20px;pointer-events:auto;background:rgba(5,0,30,0.8);color:white;border:2px solid #a855f7;border-radius:12px;padding:12px 20px;font-size:15px;font-family:'Courier New',monospace;cursor:pointer;backdrop-filter:blur(4px);transition:all 0.2s;letter-spacing:1px;">
                🔄 Beam Up (R)
            </button>

            <!-- ── Desktop hint ────────────────────────────────────────────── -->
            <div style="display:${isTouchDevice ? 'none' : 'block'};position:absolute;bottom:20px;left:50%;transform:translateX(-50%);pointer-events:none;color:rgba(168,85,247,0.6);font-size:11px;font-family:'Courier New',monospace;letter-spacing:1px;white-space:nowrap;">
                WASD / ARROWS to fly • R to beam up • SPACE to boost
            </div>

            <!-- ════════════════════════════════════════════════════════════ -->
            <!-- Phase B: Mobile Controls                                     -->
            <!-- ════════════════════════════════════════════════════════════ -->

            <!-- Left joystick zone -->
            <div id="joystick-zone" style="display:${mobileCSS};position:fixed;bottom:30px;left:30px;width:130px;height:130px;touch-action:none;z-index:100;">
                <!-- track / background ring -->
                <div id="joystick-track" style="position:absolute;inset:0;border-radius:50%;background:rgba(255,255,255,0.08);border:2px solid rgba(168,85,247,0.5);"></div>
                <!-- thumb -->
                <div id="joystick-thumb" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:50px;height:50px;border-radius:50%;background:rgba(168,85,247,0.7);border:2px solid #a855f7;box-shadow:0 0 12px #a855f755;transition:left 0.05s,top 0.05s;"></div>
            </div>

            <!-- Right action buttons -->
            <div id="mobile-btns" style="display:${mobileCSS};position:fixed;bottom:30px;right:24px;display:flex;flex-direction:column;gap:14px;z-index:100;">
                <button id="btn-boost" style="width:70px;height:70px;border-radius:50%;background:rgba(250,204,21,0.85);border:2px solid #facc15;font-size:26px;cursor:pointer;touch-action:none;box-shadow:0 0 16px #facc1555;">🚀</button>
                <button id="btn-beam"  style="width:70px;height:70px;border-radius:50%;background:rgba(168,85,247,0.85);border:2px solid #a855f7;font-size:24px;cursor:pointer;touch-action:none;box-shadow:0 0 16px #a855f755;">🔄</button>
            </div>
        `

        document.body.appendChild(this.uiContainer)

        // Wire desktop reset button
        const resetBtn = document.getElementById('reset-car-btn')
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.world?.simpleCarController?.flipCarInPlace()
            })
        }

        // Wire mobile controls
        this._setupMobileControls()
    }

    // ─── Phase B: Mobile joystick + buttons wiring ───────────────────────────
    _setupMobileControls() {
        const zone  = document.getElementById('joystick-zone')
        const thumb = document.getElementById('joystick-thumb')
        const DEAD  = 12   // dead-zone radius px
        const MAX   = 50   // max deflection px

        if (!zone || !thumb) return

        const getInput = (dx, dy) => {
            const forward  = dy < -DEAD
            const backward = dy >  DEAD
            const left     = dx < -DEAD
            const right    = dx >  DEAD
            return { forward, backward, left, right }
        }

        zone.addEventListener('touchstart', (e) => {
            e.preventDefault()
            const t = e.changedTouches[0]
            const rect = zone.getBoundingClientRect()
            this._joystickId     = t.identifier
            this._joystickOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
            this._joystickActive = true
        }, { passive: false })

        zone.addEventListener('touchmove', (e) => {
            e.preventDefault()
            for (const t of e.changedTouches) {
                if (t.identifier !== this._joystickId) continue
                const dx = t.clientX - this._joystickOrigin.x
                const dy = t.clientY - this._joystickOrigin.y
                const clampedDx = Math.max(-MAX, Math.min(MAX, dx))
                const clampedDy = Math.max(-MAX, Math.min(MAX, dy))
                this._joystickDelta = { x: clampedDx, y: clampedDy }

                // Move thumb visually
                thumb.style.left = `calc(50% + ${clampedDx}px)`
                thumb.style.top  = `calc(50% + ${clampedDy}px)`

                // Drive
                const ctrl = this.world?.simpleCarController
                if (ctrl) ctrl.setMobileInput(getInput(dx, dy))
            }
        }, { passive: false })

        const endJoystick = (e) => {
            for (const t of e.changedTouches) {
                if (t.identifier !== this._joystickId) continue
                this._joystickActive = false
                this._joystickDelta  = { x: 0, y: 0 }
                thumb.style.left = '50%'
                thumb.style.top  = '50%'
                const ctrl = this.world?.simpleCarController
                if (ctrl) ctrl.setMobileInput({})
            }
        }
        zone.addEventListener('touchend',    endJoystick, { passive: false })
        zone.addEventListener('touchcancel', endJoystick, { passive: false })

        // Mobile action buttons
        const btnBoost = document.getElementById('btn-boost')
        const btnBeam  = document.getElementById('btn-beam')

        btnBoost?.addEventListener('touchstart', (e) => {
            e.preventDefault()
            this.world?.simpleCarController?.turboBoost()
        }, { passive: false })

        btnBeam?.addEventListener('touchstart', (e) => {
            e.preventDefault()
            this.world?.simpleCarController?.flipCarInPlace()
        }, { passive: false })
    }

    // ─── HUD update ──────────────────────────────────────────────────────────
    updateUI() {
        document.getElementById('money').innerText = this.money
        document.getElementById('delivery-state').innerText =
            this.state === 'delivering' ? '⚡ En Route!' : '🛸 Locate Cargo'

        if (this.state === 'delivering') {
            document.getElementById('timer').innerText = this.timer.toFixed(1) + 's'
        } else {
            document.getElementById('timer').innerText = '--'
        }

        const balanceBar = document.getElementById('balance-bar')
        if (this.world.cargoSystem && this.world.cargoSystem.isActive) {
            const tilt = this.world.cargoSystem.tiltAngle
            const max  = this.world.cargoSystem.maxTilt
            let pct = Math.max(0, 1 - (tilt / max)) * 100
            balanceBar.style.width = pct + '%'
            if (pct > 60)      balanceBar.style.background = '#4ADE80'
            else if (pct > 25) balanceBar.style.background = '#FFDD00'
            else               balanceBar.style.background = '#FF3D00'
        } else {
            balanceBar.style.width      = '100%'
            balanceBar.style.background = '#6b21a8'
        }
    }

    showMessage(text, color) {
        const el = document.getElementById('center-message')
        el.innerHTML    = text
        el.style.color   = color
        el.style.display = 'block'
        setTimeout(() => { el.style.display = 'none' }, 3000)
    }

    // ─── Delivery loop (unchanged) ───────────────────────────────────────────
    spawnPickup() {
        if (this.pickupMarker) this.scene.remove(this.pickupMarker)

        const x = (Math.floor(Math.random() * 5) - 2) * 40
        const z = (Math.floor(Math.random() * 5) - 2) * 40

        const geo = new THREE.CylinderGeometry(4, 4, 0.5, 32)
        const mat = new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.6 })
        this.pickupMarker = new THREE.Mesh(geo, mat)
        this.pickupMarker.position.set(x, 0.25, z)
        this.scene.add(this.pickupMarker)

        const ringGeo = new THREE.TorusGeometry(4.5, 0.2, 8, 32)
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.9 })
        this.pickupRing = new THREE.Mesh(ringGeo, ringMat)
        this.pickupRing.rotation.x = -Math.PI / 2
        this.pickupRing.position.set(x, 0.4, z)
        this.scene.add(this.pickupRing)

        this.state = 'idle'
    }

    spawnDropoff() {
        if (this.dropoffMarker) this.scene.remove(this.dropoffMarker)

        let tx = 0, tz = 0
        do {
            tx = (Math.floor(Math.random() * 5) - 2) * 40
            tz = (Math.floor(Math.random() * 5) - 2) * 40
        } while (Math.abs(tx - this.car.getPosition().x) < 40 && Math.abs(tz - this.car.getPosition().z) < 40)

        const geo = new THREE.CylinderGeometry(4, 4, 0.5, 32)
        const mat = new THREE.MeshBasicMaterial({ color: 0xcc44ff, transparent: true, opacity: 0.6 })
        this.dropoffMarker = new THREE.Mesh(geo, mat)
        this.dropoffMarker.position.set(tx, 0.25, tz)
        this.scene.add(this.dropoffMarker)

        const ringGeo = new THREE.TorusGeometry(4.5, 0.2, 8, 32)
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xcc44ff, transparent: true, opacity: 0.9 })
        this.dropoffRing = new THREE.Mesh(ringGeo, ringMat)
        this.dropoffRing.rotation.x = -Math.PI / 2
        this.dropoffRing.position.set(tx, 0.4, tz)
        this.scene.add(this.dropoffRing)
    }

    update() {
        this.updateUI()
        this._updateExitPortal()   // Phase A — animate + collision check

        const carPos = this.car.getPosition()

        if (this.state === 'idle') {
            if (this.pickupMarker && carPos.distanceTo(this.pickupMarker.position) < 5) {
                this.scene.remove(this.pickupMarker)
                this.pickupMarker = null
                this.state = 'delivering'
                this.timer = 60

                if (this.world.cargoSystem) this.world.cargoSystem.createCargo()

                this.showMessage(
                    `🛸 MISSION ACTIVE!<br><span style="font-size:24px">Don't lose the cargo, alien!</span>`,
                    '#facc15'
                )
                this.spawnDropoff()
            }
        }
        else if (this.state === 'delivering') {
            this.timer -= this.experience.time.delta / 1000

            if (this.world.cargoSystem && !this.world.cargoSystem.isActive) {
                this.state  = 'failed'
                this.money  = Math.max(0, this.money - 50)
                if (this.dropoffMarker) this.scene.remove(this.dropoffMarker)
                this.showMessage('💥 CARGO LOST IN SPACE!<br><span style="font-size:24px">Penalty: -$50 credits</span>', '#FF3D00')
                setTimeout(() => this.spawnPickup(), 3000)
                return
            }

            if (this.dropoffMarker && carPos.distanceTo(this.dropoffMarker.position) < 5) {
                this.state = 'success'
                this.money += 100 + Math.floor(this.timer)
                this.scene.remove(this.dropoffMarker)

                if (this.world.cargoSystem) {
                    this.world.cargoSystem.dropCargo()
                    if (this.world.cargoSystem.cargoMesh) {
                        this.world.cargoSystem.cargoMesh.visible = false
                    }
                }

                this.showMessage('🛸 FLAWLESS LANDING!<br><span style="font-size:24px">Credits deposited! 🤑</span>', '#4ADE80')
                setTimeout(() => this.spawnPickup(), 3000)
            }

            if (this.timer <= 0) {
                this.state = 'failed'
                this.money = Math.max(0, this.money - 20)
                if (this.dropoffMarker) this.scene.remove(this.dropoffMarker)
                if (this.world.cargoSystem) this.world.cargoSystem.dropCargo()
                this.showMessage('⏰ MISSION ABORTED!<br><span style="font-size:24px">Too slow for an alien! -$20</span>', '#FF3D00')
                setTimeout(() => this.spawnPickup(), 3000)
            }
        }
    }
}
