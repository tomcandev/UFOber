import * as THREE from 'three'
import * as CANNON from 'cannon-es'

export default class Obstacles {
    constructor(world) {
        this.world = world
        this.scene = world.scene
        this.worldPhysics = world.experience.worldPhysics.instance
        this.cityMap = world.cityMap

        // Materials
        this.bumpMat = new THREE.MeshToonMaterial({ color: 0xFFD700 }) // Yellow speed bump
        this.woodMat = new THREE.MeshToonMaterial({ color: 0x8B4513 }) // Brown table
        this.appleMat = new THREE.MeshToonMaterial({ color: 0xFF3333 }) // Red Apple
        this.orangeMat = new THREE.MeshToonMaterial({ color: 0xFF9900 }) // Orange

        // Shared Geometries
        this.appleGeo = new THREE.SphereGeometry(0.3, 8, 8)

        // Generate
        this.dynamicFruits = []
        this.createSpeedBumps()
        this.createFruitStands()
    }

    createSpeedBumps() {
        const carStartX = 55, carStartZ = 5 // Car spawn position from SimpleCarPhysics
        let count = 0
        const maxBumps = 3

        for (let row = 1; row < this.cityMap.gridSize - 1; row++) {
            for (let col = 1; col < this.cityMap.gridSize - 1; col++) {
                if (count >= maxBumps) return

                if (this.cityMap.grid[row][col] === 1 && Math.random() > 0.55) {
                    const pos = this.cityMap.gridToWorld(row, col)
                    const isVertical = Math.random() > 0.5

                    // Place bump midway between intersections (not ON the intersection)
                    const bx = isVertical ? pos.x : pos.x + 20
                    const bz = isVertical ? pos.z + 20 : pos.z

                    // Skip if within 15 units of car spawn
                    if (Math.abs(bx - carStartX) < 15 && Math.abs(bz - carStartZ) < 15) continue

                    // Flat box geometry visible bump (yellow stripe)
                    const bumpW = isVertical ? this.cityMap.roadWidth : 0.8
                    const bumpD = isVertical ? 0.8 : this.cityMap.roadWidth
                    const bumpMesh = new THREE.Mesh(
                        new THREE.BoxGeometry(bumpW, 0.3, bumpD),
                        this.bumpMat
                    )
                    bumpMesh.position.set(bx, 0.15, bz)
                    bumpMesh.castShadow = true
                    bumpMesh.receiveShadow = true
                    this.scene.add(bumpMesh)

                    // Physics (static box sitting on ground)
                    const shape = new CANNON.Box(new CANNON.Vec3(bumpW / 2, 0.15, bumpD / 2))
                    const body = new CANNON.Body({ mass: 0, shape })
                    body.position.set(bx, 0.15, bz)
                    this.worldPhysics.addBody(body)
                    count++
                }
            }
        }
    }

    createFruitStands() {
        let count = 0
        const maxStands = 4

        for (let row = 1; row < this.cityMap.gridSize - 1; row++) {
            for (let col = 1; col < this.cityMap.gridSize - 1; col++) {
                if (count >= maxStands) return
                
                if (this.cityMap.grid[row][col] !== 0 && Math.random() > 0.7) {
                    const pos = this.cityMap.gridToWorld(row, col)
                    
                    // Offset to the sidewalk (corner of the intersection)
                    const sx = pos.x + 10
                    const sz = pos.z + 10
                    
                    this.buildStand(sx, sz)
                    count++
                }
            }
        }
    }

    buildStand(x, z) {
        const tableW = 3
        const tableH = 1.2
        const tableD = 1.5

        // Mesh
        const tableMesh = new THREE.Mesh(new THREE.BoxGeometry(tableW, tableH, tableD), this.woodMat)
        tableMesh.position.set(x, tableH / 2, z)
        tableMesh.castShadow = true
        this.scene.add(tableMesh)

        // Physics Table (Static)
        const tableShape = new CANNON.Box(new CANNON.Vec3(tableW/2, tableH/2, tableD/2))
        const tableBody = new CANNON.Body({ mass: 0, shape: tableShape })
        tableBody.position.copy(tableMesh.position)
        this.worldPhysics.addBody(tableBody)

        // Fruits (Dynamic!)
        for (let i = 0; i < 6; i++) {
            const isApple = Math.random() > 0.5
            const fx = x - 1 + Math.random() * 2
            const fz = z - 0.5 + Math.random() * 1
            const fy = tableH + 0.3 + (i * 0.4) // Stack them slightly

            const fMesh = new THREE.Mesh(this.appleGeo, isApple ? this.appleMat : this.orangeMat)
            fMesh.position.set(fx, fy, fz)
            fMesh.castShadow = true
            this.scene.add(fMesh)

            // Dynamic sphere physics body
            const fShape = new CANNON.Sphere(0.3)
            const fBody = new CANNON.Body({ 
                mass: 1, 
                shape: fShape,
                linearDamping: 0.4,
                angularDamping: 0.4
            })
            fBody.position.copy(fMesh.position)
            this.worldPhysics.addBody(fBody)

            this.dynamicFruits.push({ mesh: fMesh, body: fBody })
        }
    }

    update() {
        // Sync dynamic fruits visual mesh with cannon body
        for (const fruit of this.dynamicFruits) {
            fruit.mesh.position.copy(fruit.body.position)
            fruit.mesh.quaternion.copy(fruit.body.quaternion)
        }
    }
}
