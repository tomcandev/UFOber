import * as THREE from 'three'
import * as CANNON from 'cannon-es'
export default class CargoSystem {
    constructor(world) {
        this.world = world
        this.scene = world.scene
        this.worldPhysics = world.experience.worldPhysics.instance
        this.simpleCar = world.simpleCar

        this.cargoMesh = null
        this.cargoBody = null
        this.constraint = null

        this.isActive = false
        this.tiltAngle = 0
        this.maxTilt = 0.5 // radians

        // NOTE: Do NOT auto-create cargo on init.
        // GameManager.spawnPickup() will call createCargo() when player picks up delivery.
    }

    createCargo() {
        if (this.isActive) return
        if (!this.simpleCar?.vehicle?.chassisBody) return

        // Clean up any previous orphaned body
        if (this.cargoBody) {
            this.worldPhysics.removeBody(this.cargoBody)
            this.cargoBody = null
        }
        if (this.cargoMesh) {
            this.scene.remove(this.cargoMesh)
            this.cargoMesh = null
        }
        // 1. Visual Object
        const geometry = new THREE.BoxGeometry(1.2, 1.8, 1.2)
        const material = new THREE.MeshToonMaterial({ 
            color: 0xff3366, 
            emissive: 0xaa1133, 
            emissiveIntensity: 0.2 
        })
        this.cargoMesh = new THREE.Mesh(geometry, material)
        this.scene.add(this.cargoMesh)

        // 2. Physics Body
        const shape = new CANNON.Box(new CANNON.Vec3(0.6, 0.9, 0.6))
        this.cargoBody = new CANNON.Body({
            mass: 5, // heavy enough to be affected by inertia
            shape: shape,
            linearDamping: 0.5,
            angularDamping: 0.8
        })

        // Position it explicitly on the roof
        const carBody = this.simpleCar.vehicle.chassisBody
        const roofOffset = new CANNON.Vec3(0, 1.3, 0)
        
        // Transform the roof offset to world coordinates securely
        const worldPos = new CANNON.Vec3()
        carBody.pointToWorldFrame(roofOffset, worldPos)
        
        this.cargoBody.position.copy(worldPos)
        this.cargoBody.quaternion.copy(carBody.quaternion)
        
        this.worldPhysics.addBody(this.cargoBody)

        // 3. Connect via Constraint
        // A point-to-point constraint between the roof center and the cargo bottom center
        const pivotCar = new CANNON.Vec3(0, 0.7, 0) // Relative to car center
        const pivotCargo = new CANNON.Vec3(0, -0.9, 0) // Relative to cargo center

        this.constraint = new CANNON.PointToPointConstraint(
            carBody, pivotCar, 
            this.cargoBody, pivotCargo
        )
        this.worldPhysics.addConstraint(this.constraint)

        this.isActive = true
    }

    dropCargo() {
        if (!this.isActive) return

        console.log("CARGO DROPPED!")
        // Break the constraint
        if(this.constraint) {
            this.worldPhysics.removeConstraint(this.constraint)
            this.constraint = null
        }
        
        this.isActive = false
    }

    update() {
        if (!this.isActive || !this.cargoBody || !this.cargoMesh) return

        // Sync mesh with physics
        this.cargoMesh.position.copy(this.cargoBody.position)
        this.cargoMesh.quaternion.copy(this.cargoBody.quaternion)

        // Calculate tilt
        const carUp = new THREE.Vector3(0, 1, 0)
        carUp.applyQuaternion(this.simpleCar.vehicle.chassisBody.quaternion)
        
        const cargoUp = new THREE.Vector3(0, 1, 0)
        cargoUp.applyQuaternion(this.cargoBody.quaternion)

        // Angle between car's up vector and cargo's up vector
        this.tiltAngle = carUp.angleTo(cargoUp)

        // Artificial Spring Restoring Force
        // If it starts tilting, push it back towards standing straight with the car
        if (this.tiltAngle > 0.01) {
            // Restore torque using cross product
            const restoreAxis = new THREE.Vector3().crossVectors(cargoUp, carUp).normalize()
            // The further it tilts, the stronger the spring pushes back
            const torqueStrength = this.tiltAngle * 100 
            const torque = new CANNON.Vec3(
                restoreAxis.x * torqueStrength,
                restoreAxis.y * torqueStrength,
                restoreAxis.z * torqueStrength
            )
            this.cargoBody.applyTorque(torque)
        }

        // Falling Threshold
        if (this.tiltAngle > this.maxTilt) {
            this.dropCargo()
        }
    }
}
