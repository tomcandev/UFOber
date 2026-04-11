import * as THREE from 'three'
import * as CANNON from 'cannon-es'

export default class Floor {
    constructor(world) {
        this.world = world
        this.experience = world.experience
        this.scene = world.scene
        this.worldPhysics = this.experience.worldPhysics.instance
        
        this.floorColors = {
            grassColor: 0x44BB44, 
            roadColor: 0x555555,
        }
        
        this.createGround()
        this.setPhysics()
        this.addInvisibleWalls()
    }

    createGround() {
        // Main ground plane
        const groundGeometry = new THREE.PlaneGeometry(400, 400)
        const groundMaterial = new THREE.MeshToonMaterial({
            color: this.floorColors.grassColor
        })
        this.groundMesh = new THREE.Mesh(groundGeometry, groundMaterial)
        this.groundMesh.rotation.x = -Math.PI * 0.5
        this.groundMesh.receiveShadow = true
        this.scene.add(this.groundMesh)
    }

    setPhysics() {
        this.body = new CANNON.Body({
            type: CANNON.Body.STATIC,
            shape: new CANNON.Box(new CANNON.Vec3(200, 0.1, 200))
        })
        this.body.position.y = -0.1
        
        const material = new CANNON.Material('floorMaterial')
        material.friction = 0.5
        material.restitution = 0.1
        this.body.material = material
        
        this.worldPhysics.addBody(this.body)
    }

    addInvisibleWalls() {
        // CANNON.Box takes HALF-extents (half width, half height, half depth)
        // Ground is 400x400, so arena boundary is at ±200 on X and Z.
        const halfH = 8      // Wall half-height = 8 (full height = 16 units)
        const halfT = 8      // Wall half-thickness = 8 (full = 16 — thick enough to stop any speed)
        const halfL = 216    // Wall half-length = slightly beyond arena corners
        const edge  = 200    // Distance from centre to inside face of wall

        const wallConfigs = [
            // pos: centre of the wall body, halfExtents: [halfX, halfY, halfZ]
            { pos: [0,    halfH, -(edge + halfT)], ext: [halfL, halfH, halfT] }, // North
            { pos: [0,    halfH,  (edge + halfT)], ext: [halfL, halfH, halfT] }, // South
            { pos: [-(edge + halfT), halfH, 0],    ext: [halfT, halfH, halfL] }, // West
            { pos: [ (edge + halfT), halfH, 0],    ext: [halfT, halfH, halfL] }, // East
        ]

        const wallMaterial = new CANNON.Material('wallMaterial')
        wallMaterial.friction    = 0.1
        wallMaterial.restitution = 0.3
        this.wallMaterial = wallMaterial  // expose so wheels can register contact

        wallConfigs.forEach(cfg => {
            const wallBody = new CANNON.Body({
                type:  CANNON.Body.STATIC,
                shape: new CANNON.Box(new CANNON.Vec3(cfg.ext[0], cfg.ext[1], cfg.ext[2]))
            })
            wallBody.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2])
            wallBody.material = wallMaterial
            this.worldPhysics.addBody(wallBody)
        })
    }

    checkBoostPads(carPosition) {
        return null // Removed original boost pads feature for delivery iteration
    }
}
