import * as THREE from 'three'

export default class GameManager {
    constructor(world) {
        this.world = world
        this.experience = world.experience
        this.scene = world.scene
        this.car = world.simpleCar
        
        this.state = 'idle' // idle, delivering, failed, success
        this.money = 0
        this.timer = 0
        
        this.pickupMarker = null
        this.dropoffMarker = null
        
        this.createUI()
        
        // Spawn first pickup shortly after start
        setTimeout(() => this.spawnPickup(), 2000)
    }

    createUI() {
        const oldUI = document.getElementById('game-ui')
        if (oldUI) oldUI.remove()
        
        this.uiContainer = document.createElement('div')
        this.uiContainer.id = 'game-ui'
        this.uiContainer.innerHTML = `
            <div style="position: absolute; top: 10px; left: 10px; color: white; background: rgba(0,0,0,0.6); padding: 15px; border-radius: 10px; font-family: sans-serif;">
                <div style="font-size: 24px; color: #4ADE80; font-weight: bold; margin-bottom: 10px;">💰 $<span id="money">0</span></div>
                <div style="font-size: 16px; margin-bottom: 5px;">⏱️ Timer: <span id="timer">--</span></div>
                <div style="font-size: 16px; margin-bottom: 10px;">📦 State: <span id="delivery-state">Find Pickup</span></div>
                
                <div>Balance:</div>
                <div style="width: 200px; height: 10px; background: #333; border: 1px solid white; border-radius: 5px; overflow: hidden; margin-top: 5px;">
                    <div id="balance-bar" style="width: 100%; height: 100%; background: #4ADE80; transition: width 0.1s, background 0.1s;"></div>
                </div>
            </div>
            <button id="reset-car-btn" style="position: absolute; bottom: 20px; right: 20px; pointer-events: auto; background: rgba(0,0,0,0.7); color: white; border: 2px solid #4ADE80; border-radius: 12px; padding: 12px 20px; font-size: 16px; font-family: sans-serif; cursor: pointer; backdrop-filter: blur(4px); transition: background 0.2s;">
                🔄 Reset Car (R)
            </button>
            <div style="position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); pointer-events: none; color: rgba(255,255,255,0.5); font-size: 12px; font-family: sans-serif;">
                WASD / Arrows to drive • R to flip car • SPACE to jump
            </div>
            <div id="center-message" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); display: none; font-family: sans-serif; font-size: 48px; font-weight: bold; text-align: center; text-shadow: 2px 2px 4px rgba(0,0,0,0.8);">
            </div>
        `
        document.body.appendChild(this.uiContainer)

        // Wire reset button
        document.getElementById('reset-car-btn').addEventListener('click', () => {
            const controller = this.world?.simpleCarController
            if (controller) {
                controller.flipCarInPlace()
            }
        })
    }

    updateUI() {
        document.getElementById('money').innerText = this.money
        document.getElementById('delivery-state').innerText = this.state === 'delivering' ? 'Deliver Cargo!' : 'Find Pickup'
        
        if (this.state === 'delivering') {
            document.getElementById('timer').innerText = this.timer.toFixed(1) + 's'
        } else {
            document.getElementById('timer').innerText = '--'
        }

        const balanceBar = document.getElementById('balance-bar')
        if (this.world.cargoSystem && this.world.cargoSystem.isActive) {
            // maxTilt is 0.5 rad (approx 30 deg). 
            const tilt = this.world.cargoSystem.tiltAngle
            const max = this.world.cargoSystem.maxTilt
            let pct = Math.max(0, 1 - (tilt / max)) * 100
            balanceBar.style.width = pct + '%'
            
            if (pct > 60) balanceBar.style.background = '#4ADE80' // Green
            else if (pct > 25) balanceBar.style.background = '#FFDD00' // Yellow
            else balanceBar.style.background = '#FF3D00' // Red
        } else {
            balanceBar.style.width = '100%'
            balanceBar.style.background = '#333' // Grey out
        }
    }

    showMessage(text, color) {
        const el = document.getElementById('center-message')
        el.innerHTML = text
        el.style.color = color
        el.style.display = 'block'
        setTimeout(() => {
            el.style.display = 'none'
        }, 3000)
    }

    spawnPickup() {
        if (this.pickupMarker) {
            this.scene.remove(this.pickupMarker)
        }
        
        // Random spot loosely aligned with the road grid from CityMap
        const x = (Math.floor(Math.random() * 5) - 2) * 40 // -80, -40, 0, 40, 80
        const z = (Math.floor(Math.random() * 5) - 2) * 40
        
        const geo = new THREE.CylinderGeometry(4, 4, 0.5, 32)
        const mat = new THREE.MeshBasicMaterial({ color: 0x00FF00, transparent: true, opacity: 0.5 })
        this.pickupMarker = new THREE.Mesh(geo, mat)
        this.pickupMarker.position.set(x, 0.25, z)
        this.scene.add(this.pickupMarker)
        
        this.state = 'idle'
    }

    spawnDropoff() {
        if (this.dropoffMarker) {
            this.scene.remove(this.dropoffMarker)
        }
        
        // Random spot far from current
        let tx = 0, tz = 0
        do {
            tx = (Math.floor(Math.random() * 5) - 2) * 40
            tz = (Math.floor(Math.random() * 5) - 2) * 40
        } while (Math.abs(tx - this.car.getPosition().x) < 40 && Math.abs(tz - this.car.getPosition().z) < 40)

        const geo = new THREE.CylinderGeometry(4, 4, 0.5, 32)
        const mat = new THREE.MeshBasicMaterial({ color: 0xFFDD00, transparent: true, opacity: 0.5 })
        this.dropoffMarker = new THREE.Mesh(geo, mat)
        this.dropoffMarker.position.set(tx, 0.25, tz)
        this.scene.add(this.dropoffMarker)
    }

    update() {
        this.updateUI()
        const carPos = this.car.getPosition()

        // State Machine
        if (this.state === 'idle') {
            if (this.pickupMarker) {
                // Check distance
                if (carPos.distanceTo(this.pickupMarker.position) < 5) {
                    // Picked up!
                    this.scene.remove(this.pickupMarker)
                    this.pickupMarker = null
                    
                    this.state = 'delivering'
                    this.timer = 60 // 60 seconds
                    
                    // Activate cargo
                    if (this.world.cargoSystem) {
                        this.world.cargoSystem.createCargo()
                    }

                    this.showMessage(`🚨 DELIVERY STARTED!<br><span style="font-size:24px">Don't drop the cargo!</span>`, '#FFDD00')
                    this.spawnDropoff()
                }
            }
        } 
        else if (this.state === 'delivering') {
            // Update Timer
            this.timer -= this.experience.time.delta / 1000
            
            // Check if constraint broke -> Drop
            if (this.world.cargoSystem && !this.world.cargoSystem.isActive) {
                this.state = 'failed'
                this.money = Math.max(0, this.money - 50)
                if (this.dropoffMarker) this.scene.remove(this.dropoffMarker)
                this.showMessage('💥 CARGO DROPPED!<br><span style="font-size:24px">Penalty: -$50</span>', '#FF3D00')
                setTimeout(() => this.spawnPickup(), 3000)
                return
            }

            // Check Dropoff collision
            if (this.dropoffMarker && carPos.distanceTo(this.dropoffMarker.position) < 5) {
                this.state = 'success'
                this.money += 100 + Math.floor(this.timer)
                this.scene.remove(this.dropoffMarker)
                
                // Clear cargo
                if (this.world.cargoSystem) {
                    this.world.cargoSystem.dropCargo()
                    // Need to hide mesh too
                    if(this.world.cargoSystem.cargoMesh) {
                        this.world.cargoSystem.cargoMesh.visible = false
                    }
                }

                this.showMessage('✅ PERFECT DELIVERY!<br><span style="font-size:24px">Money earned!</span>', '#4ADE80')
                setTimeout(() => this.spawnPickup(), 3000)
            }

            // Time out condition
            if (this.timer <= 0) {
                this.state = 'failed'
                this.money = Math.max(0, this.money - 20)
                if (this.dropoffMarker) this.scene.remove(this.dropoffMarker)
                
                if (this.world.cargoSystem) {
                    this.world.cargoSystem.dropCargo()
                }

                this.showMessage('⏰ OUT OF TIME!', '#FF3D00')
                setTimeout(() => this.spawnPickup(), 3000)
            }
        }
    }
}
