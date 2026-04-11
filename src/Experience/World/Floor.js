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
        const wallHeight = 15
        const arenaSize = 190
        const wallThickness = 10  // Thick walls to prevent tunneling at high speed
        
        const wallConfigs = [
            { pos: [0, wallHeight/2, -arenaSize], size: [200 + wallThickness, wallHeight, wallThickness] },
            { pos: [0, wallHeight/2, arenaSize], size: [200 + wallThickness, wallHeight, wallThickness] },
            { pos: [-arenaSize, wallHeight/2, 0], size: [wallThickness, wallHeight, 200 + wallThickness] },
            { pos: [arenaSize, wallHeight/2, 0], size: [wallThickness, wallHeight, 200 + wallThickness] }
        ]
        
        const wallMaterial = new CANNON.Material('wallMaterial')
        wallMaterial.friction = 0.3
        wallMaterial.restitution = 0.2
        
        wallConfigs.forEach(config => {
            const wallBody = new CANNON.Body({
                type: CANNON.Body.STATIC,
                shape: new CANNON.Box(new CANNON.Vec3(config.size[0], config.size[1], config.size[2]))
            })
            wallBody.position.set(config.pos[0], config.pos[1], config.pos[2])
            wallBody.material = wallMaterial
            this.worldPhysics.addBody(wallBody)
        })
    }

    checkBoostPads(carPosition) {
        return null // Removed original boost pads feature for delivery iteration
    }
}
