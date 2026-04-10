import * as CANNON from 'cannon-es'

export default class SimpleCarPhysics {
    constructor(simpleCar) {
        this.simpleCar = simpleCar
        this.experience = simpleCar.experience

        // Wheel positions relative to chassis center
        this.wheelLocalPositions = [
            new CANNON.Vec3( 1.1, -0.05, -1.2),  // 0: rear right
            new CANNON.Vec3(-1.1, -0.05, -1.2),  // 1: rear left
            new CANNON.Vec3( 1.1, -0.05,  1.4),  // 2: front right
            new CANNON.Vec3(-1.1, -0.05,  1.4)   // 3: front left
        ]

        this.setPhysics()
    }

    setPhysics() {
        const physicsWorld = this.experience.worldPhysics.instance

        // ── Materials ──────────────────────────────────────────────────
        const groundMaterial = new CANNON.Material('ground')
        const wheelMaterial  = new CANNON.Material('wheel')

        // Register traction
        const contactMat = new CANNON.ContactMaterial(groundMaterial, wheelMaterial, {
            friction:    2.0,
            restitution: 0.0
        })
        physicsWorld.addContactMaterial(contactMat)

        // ── Chassis ────────────────────────────────────────────────────
        const chassisShape = new CANNON.Box(new CANNON.Vec3(1.05, 0.35, 1.65))
        const chassisBody  = new CANNON.Body({ mass: 1500 }) // increased mass
        chassisBody.addShape(chassisShape, new CANNON.Vec3(0, 0.4, 0)) // lower CoM
        chassisBody.position.set(0, 1.5, 8)
        chassisBody.allowSleep     = false
        chassisBody.linearDamping  = 0.1
        chassisBody.angularDamping = 0.5

        // ── Vehicle ────────────────────────────────────────────────────
        this.vehicle = new CANNON.RigidVehicle({ chassisBody })

        // ── Wheels ─────────────────────────────────────────────────────
        const wheelRadius = 0.52
        const down = new CANNON.Vec3(0, -1, 0)

        this.wheelLocalPositions.forEach((pos) => {
            const wheelBody = new CANNON.Body({
                mass: 50,
                material: wheelMaterial,
                shape: new CANNON.Sphere(wheelRadius)
            })
            wheelBody.allowSleep     = false
            wheelBody.linearDamping  = 0.01
            wheelBody.angularDamping = 0.01

            // Place wheel at correct world-space position before constraints are created
            const worldPos = new CANNON.Vec3()
            chassisBody.pointToWorldFrame(pos, worldPos)
            wheelBody.position.copy(worldPos)
            wheelBody.quaternion.copy(chassisBody.quaternion)

            this.vehicle.addWheel({
                body:      wheelBody,
                position:  pos.clone(),
                axis:      new CANNON.Vec3(1, 0, 0), // rolls along X → moves along Z
                direction: down
            })
        })

        // ── Add floor body material after floor is already created ──────
        // Floor was created in Floor.js with material 'floorMaterial'
        // We need a separate contact mat for wheel↔floor
        const floorBody = this.experience.world?.floor?.body
        if (floorBody?.material) {
            const floorContactMat = new CANNON.ContactMaterial(floorBody.material, wheelMaterial, {
                friction:    2.0,
                restitution: 0.0
            })
            physicsWorld.addContactMaterial(floorContactMat)
        }

        this.vehicle.addToWorld(physicsWorld)
    }

    update() {
        // Physics step handled by PhysicsWorld.js → world.fixedStep()
    }
}