import * as CANNON from 'cannon-es'
// import CannonDebugger from 'cannon-es-debugger'

export default class PhysicsWorld {
    constructor(experience) {
        this.experience = experience
        this.scene = this.experience.scene
        this.setWorldPhysics()
    }

    setWorldPhysics() {
        this.instance = new CANNON.World()
        this.instance.gravity.set(0, -9.82, 0)
        this.instance.broadphase = new CANNON.SAPBroadphase(this.instance)
        this.instance.solver.iterations = 10

        // Default material - smooth, no bounce
        const defaultMaterial = new CANNON.Material('default')
        const defaultContactMaterial = new CANNON.ContactMaterial(defaultMaterial, defaultMaterial, {
            friction: 0.3,
            restitution: 0.0
        })
        this.instance.addContactMaterial(defaultContactMaterial)
        this.instance.defaultContactMaterial = defaultContactMaterial

        // Debugger disabled for cleaner visuals
        // Uncomment below to enable physics debug visualization
        // this.cannonDebugger = new CannonDebugger(this.scene, this.instance, {
        //     color: 0x00ff00,
        //     scale: 1,
        // })
        this.cannonDebugger = null
    }

    update() {
        // Provide elapsed delta time in seconds
        const dt = this.experience.time.delta / 1000
        this.instance.fixedStep(dt)
        
        if (this.cannonDebugger) {
            this.cannonDebugger.update()
        }
    }
}