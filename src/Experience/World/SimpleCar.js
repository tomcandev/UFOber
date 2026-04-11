import * as THREE from 'three'
import * as CANNON from 'cannon-es'
import SimpleCarModel from './SimpleCarModel.js'
import SimpleCarPhysics from './SimpleCarPhysics.js'

export default class SimpleCar {
    constructor(world) {
        this.world = world
        this.experience = world.experience
        this.scene = world.scene

        this.simpleCarModel = new SimpleCarModel(this)
        this.simpleCarPhysics = new SimpleCarPhysics(this)
        
        this.vehicle = this.simpleCarPhysics.vehicle

        // Add meshes to the scene (now that both model and physics are ready)
        this.scene.add(this.simpleCarModel.chassisMesh)
        this.scene.add(this.simpleCarModel.frontWheelMesh1)
        this.scene.add(this.simpleCarModel.frontWheelMesh2)
        this.scene.add(this.simpleCarModel.rearWheelMesh1)
        this.scene.add(this.simpleCarModel.rearWheelMesh2)

        this.time = this.experience.time

        this.frontWheelMesh1 = this.simpleCarModel.frontWheelMesh1
        this.frontWheelMesh2 = this.simpleCarModel.frontWheelMesh2
        this.rearWheelMesh1 = this.simpleCarModel.rearWheelMesh1
        this.rearWheelMesh2 = this.simpleCarModel.rearWheelMesh2
        this.chassisMesh = this.simpleCarModel.chassisMesh
        
        // For camera tracking
        this.forwardDirection = new THREE.Vector3(0, 0, 1)
        this.tempQuat = new THREE.Quaternion()
    }
    
    // Get the car's forward direction for camera
    getForwardDirection() {
        if (!this.chassisMesh) return this.forwardDirection
        
        // Get forward direction from chassis rotation
        this.tempQuat.copy(this.chassisMesh.quaternion)
        this.forwardDirection.set(0, 0, 1)
        this.forwardDirection.applyQuaternion(this.tempQuat)
        this.forwardDirection.y = 0
        this.forwardDirection.normalize()
        
        return this.forwardDirection
    }
    
    // Get car position
    getPosition() {
        if (!this.chassisMesh) return new THREE.Vector3(5, 0, 0)
        return this.chassisMesh.position.clone()
    }
    
    // Update car color from settings
    updateColor(colorHex) {
        if (!colorHex || !this.chassisMesh) return

        this.chassisMesh.traverse((child) => {
            if (child.isMesh && child.material) {
                // Handle both single material and array of materials
                const materials = Array.isArray(child.material) ? child.material : [child.material]
                
                materials.forEach(mat => {
                    if (mat.color) {
                        const currentHex = mat.color.getHex()
                        // Check if it's a bright color (not black/gray for windows/details)
                        if (currentHex > 0x333333) {
                            mat.color.set(colorHex)
                            if (mat.emissive) {
                                mat.emissive.set(colorHex)
                                mat.emissiveIntensity = 0.1
                            }
                        }
                    }
                })
            }
        })
    }
    
    // Reset car position
    resetPosition() {
        const chassis = this.vehicle.chassisBody
        if (chassis) {
            // Stop all motion first
            chassis.velocity.setZero()
            chassis.angularVelocity.setZero()
            
            // Reset position - on the starting road near center
            chassis.position.set(0, 1.5, 8)
            
            // Reset rotation to face forward (along the +Z road)
            chassis.quaternion.set(0, 0, 0, 1)
            
            // Wake up the body
            chassis.wakeUp()
        }
        
        // Reset wheels
        if (this.vehicle.wheelBodies && this.simpleCarPhysics.wheelLocalPositions) {
            this.vehicle.wheelBodies.forEach((wheel, index) => {
                wheel.velocity.setZero()
                wheel.angularVelocity.setZero()

                // Correctly teleport wheel to its local offset relative to the new chassis position
                const localPos = this.simpleCarPhysics.wheelLocalPositions[index]
                if (localPos) {
                    const worldPos = new CANNON.Vec3()
                    chassis.pointToWorldFrame(localPos, worldPos)
                    wheel.position.copy(worldPos)
                    wheel.quaternion.copy(chassis.quaternion)
                }
                
                wheel.wakeUp()
            })
        }
    }

    update() {
        if (this.simpleCarPhysics) {
            this.simpleCarPhysics.update()
        }

        if (this.chassisMesh) {
            this.simpleCarModel.updateMeshPosition(this.chassisMesh, this.vehicle.chassisBody)
        }

        if (this.frontWheelMesh1) {
            this.simpleCarModel.updateMeshPosition(this.frontWheelMesh1, this.vehicle.wheelBodies[2])
        }

        if (this.frontWheelMesh2) {
            this.simpleCarModel.updateMeshPosition(this.frontWheelMesh2, this.vehicle.wheelBodies[3])
        }

        if (this.rearWheelMesh1) {
            this.simpleCarModel.updateMeshPosition(this.rearWheelMesh1, this.vehicle.wheelBodies[0])
        }

        if (this.rearWheelMesh2) {
            this.simpleCarModel.updateMeshPosition(this.rearWheelMesh2, this.vehicle.wheelBodies[1])
        }

        // Safety net: auto-reset if car escapes the arena
        // Walls are at ±200 (inside face). Ground is at y=0.
        // Trigger if car goes below y=-3 (fell through floor) or beyond ±205 (past walls).
        const chassis = this.vehicle?.chassisBody
        if (chassis && !this._resetCooldown) {
            const p = chassis.position
            if (p.y < -3 || Math.abs(p.x) > 205 || Math.abs(p.z) > 205) {
                console.warn(`Car out of bounds at (${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}) — resetting`)
                this.resetPosition()
                // Cooldown prevents multiple resets in consecutive frames
                this._resetCooldown = true
                setTimeout(() => { this._resetCooldown = false }, 1000)
            }
        }
        
        // Update camera to follow car
        if (!this.experience.camera.testingMode && this.chassisMesh) {
            this.experience.camera.followTarget(
                this.chassisMesh.position,
                this.getForwardDirection()
            )
        }
    }
}