import * as CANNON from 'cannon-es'
import * as THREE from 'three'
import { APP_CONSTANTS } from '../../Constants.js'

export default class SimpleCarController {
    constructor(world) {
        this.world = world
        this.experience = world.experience
        this.simpleCar = world.simpleCar
        this.maxSteerVal = Math.PI / 6.5  // Tighter steering for better control
        // Positive drive force should map to "forward" with ArrowUp/W
        this.maxForce = 65

        // Get Nintendo colors from the car model
        this.nintendoColors = this.simpleCar.simpleCarModel.getNintendoColors();

        // Jump counter
        this.jumpCount = 0
        this.maxJumps = 2
        this.isGrounded = true
        this.groundCheckInterval = null
        
        // Control feel
        this.steerSensitivity = 0.06 // More responsive steering
        this.jumpImpulse = 450 // Scaled for higher mass
        this.boostForce = 1150 // Scaled for higher mass

        this.setSteering()
        this.setupGroundDetection()
    }

    setupGroundDetection() {
        // Check if the car is on the ground every 100ms
        this.groundCheckInterval = setInterval(() => {
            // Get the chassis position
            const position = this.simpleCar.vehicle.chassisBody.position;

            // Ray starting from slightly above the car's position
            const start = new CANNON.Vec3(position.x, position.y - 0.3, position.z);
            const end = new CANNON.Vec3(position.x, position.y - 1.5, position.z);

            // Perform the raycast
            const result = new CANNON.RaycastResult();
            this.experience.worldPhysics.instance.rayTest(start, end, result);

            // If the ray hit something, the car is grounded
            if (result.hasHit) {
                if (!this.isGrounded) {
                    this.isGrounded = true;
                    this.jumpCount = 0;
                }
            } else {
                this.isGrounded = false;
            }
        }, 100);
    }

    jumpCar() {
        if (this.jumpCount < this.maxJumps) {
            // Apply upward impulse - less bouncy
            this.simpleCar.vehicle.chassisBody.applyImpulse(
                new CANNON.Vec3(0, 450, 0),
                new CANNON.Vec3(0, 0, 0)
            )
            this.jumpCount++
            this.isGrounded = false;
        }
    }

    changeCarColor() {
        // Select random Nintendo-style color from our palette (excluding current color)
        let currentColor;
        if (this.simpleCar.chassisMesh && this.simpleCar.chassisMesh.children[0].material) {
            currentColor = this.simpleCar.chassisMesh.children[0].material.color.getHex();
        }

        let randomColor;
        do {
            randomColor = this.nintendoColors[Math.floor(Math.random() * this.nintendoColors.length)];
        } while (randomColor === currentColor && this.nintendoColors.length > 1);

        // Apply to main chassis
        if (this.simpleCar.chassisMesh && this.simpleCar.chassisMesh.children[0]) {
            const bodyMesh = this.simpleCar.chassisMesh.children[0];

            if (bodyMesh.material) {
                // Update main chassis
                bodyMesh.material.color.setHex(randomColor);
                bodyMesh.material.emissive = new THREE.Color(randomColor).multiplyScalar(0.15);
            }
        }

        // Add a little particle effect for fun
        this.createColorChangeEffect(this.simpleCar.chassisMesh.position);

        console.log('Color changed to Nintendo style!');
    }

    createColorChangeEffect(position) {
        // Create a simple particle system for color change effect
        const particleCount = 15;
        const particleGeometry = new THREE.SphereGeometry(0.2, 8, 8);

        for (let i = 0; i < particleCount; i++) {
            // Random Nintendo color for each particle
            const particleColor = this.nintendoColors[Math.floor(Math.random() * this.nintendoColors.length)];

            const particleMaterial = new THREE.MeshBasicMaterial({
                color: particleColor,
                transparent: true,
                opacity: 1
            });

            const particle = new THREE.Mesh(particleGeometry, particleMaterial);

            // Position particles around the car
            particle.position.copy(position);
            particle.position.x += (Math.random() - 0.5) * 3;
            particle.position.y += (Math.random()) * 3;
            particle.position.z += (Math.random() - 0.5) * 5;

            this.experience.scene.add(particle);

            // Animate the particle
            const duration = 0.7 + Math.random() * 0.5;
            const startTime = this.experience.time.elapsed;

            const animate = () => {
                const elapsedTime = (this.experience.time.elapsed - startTime) / 1000;
                if (elapsedTime < duration) {
                    particle.position.y += 0.05;
                    particle.material.opacity = 1 - (elapsedTime / duration);
                    requestAnimationFrame(animate);
                } else {
                    this.experience.scene.remove(particle);
                    particle.geometry.dispose();
                    particle.material.dispose();
                }
            };

            animate();
        }
    }

    turboBoost() {
        // Apply forward boost impulse
        const direction = new CANNON.Vec3()

        // Get the forward direction of the car
        this.simpleCar.vehicle.chassisBody.quaternion.vmult(
            new CANNON.Vec3(0, 0, 1),
            direction
        )

        // Slightly stronger boost (tad faster overall)
        direction.scale(1150, direction)

        // Apply the impulse
        this.simpleCar.vehicle.chassisBody.applyImpulse(
            direction,
            new CANNON.Vec3(0, 0, 0)
        )

        // Add a boost effect
        this.createBoostEffect(this.simpleCar.chassisMesh.position);
    }

    createBoostEffect(position) {
        // Create a boost trail effect
        const trailCount = 20;
        const trailGeometry = new THREE.SphereGeometry(0.2, 8, 8);

        for (let i = 0; i < trailCount; i++) {
            // Use flame colors for boost
            const trailColors = [0xFF5722, 0xFF9800, 0xFFEB3B];
            const trailColor = trailColors[Math.floor(Math.random() * trailColors.length)];

            const trailMaterial = new THREE.MeshBasicMaterial({
                color: trailColor,
                transparent: true,
                opacity: 0.8
            });

            const trail = new THREE.Mesh(trailGeometry, trailMaterial);

            // Get car direction and position behind it
            const direction = new THREE.Vector3();
            this.simpleCar.chassisMesh.getWorldDirection(direction);

            // Position behind car
            trail.position.copy(position);
            trail.position.x -= direction.x * (3 + Math.random() * 2);
            trail.position.y += 0.5;
            trail.position.z -= direction.z * (3 + Math.random() * 2);

            this.experience.scene.add(trail);

            // Animate the trail
            const duration = 0.5 + Math.random() * 0.3;
            const startTime = this.experience.time.elapsed;

            const animate = () => {
                const elapsedTime = (this.experience.time.elapsed - startTime) / 1000;
                if (elapsedTime < duration) {
                    trail.scale.multiplyScalar(0.95);
                    trail.material.opacity = 0.8 - (elapsedTime / duration);
                    requestAnimationFrame(animate);
                } else {
                    this.experience.scene.remove(trail);
                    trail.geometry.dispose();
                    trail.material.dispose();
                }
            };

            animate();
        }
    }

    // Called by mobile touch controls in GameManager
    setMobileInput({ forward = false, backward = false, left = false, right = false } = {}) {
        this.keys.forward  = forward
        this.keys.backward = backward
        this.keys.left     = left
        this.keys.right    = right
    }

    flipCarInPlace() {
        const chassis = this.simpleCar.vehicle.chassisBody
        
        // Stop motion
        chassis.velocity.setZero()
        chassis.angularVelocity.setZero()
        
        // Move slightly up so it doesn't clip into ground
        chassis.position.y += 2.0
        
        // Reset rotation but keep facing the same direction
        const euler = new CANNON.Vec3()
        chassis.quaternion.toEuler(euler)
        chassis.quaternion.setFromEuler(0, euler.y, 0)
        
        // Reset wheels
        if (this.simpleCar.vehicle.wheelBodies && this.simpleCar.simpleCarPhysics.wheelLocalPositions) {
            this.simpleCar.vehicle.wheelBodies.forEach((wheel, index) => {
                wheel.velocity.setZero()
                wheel.angularVelocity.setZero()

                // Reposition wheels relative to the new chassis position
                const localPos = this.simpleCar.simpleCarPhysics.wheelLocalPositions[index]
                if (localPos) {
                    const worldPos = new CANNON.Vec3()
                    chassis.pointToWorldFrame(localPos, worldPos)
                    wheel.position.copy(worldPos)
                    wheel.quaternion.copy(chassis.quaternion)
                }
            })
        }

        // Dropping cargo penalty for flipping is handled natively by balance physics!
    }

    setSteering() {
        // Track which keys are currently held; we apply forces in a preStep callback
        // so forces are applied at the RIGHT moment in the physics cycle (not cleared)
        this.keys = {
            forward:  false,
            backward: false,
            left:     false,
            right:    false
        }

        this.driveForce   = APP_CONSTANTS.CAR.DRIVE_FORCE
        this.brakeForce   = APP_CONSTANTS.CAR.BRAKE_FORCE

        // Apply forces in preStep — ONLY safe time to apply forces in cannon-es
        this.experience.worldPhysics.instance.addEventListener('preStep', () => {
            const chassis = this.simpleCar.vehicle.chassisBody
            if (!chassis) return

            // Get current speed to apply speed limiter
            const currentSpeed = chassis.velocity.length()

            // Drive: apply force along local +Z (forward for this chassis orientation)
            if (this.keys.forward && currentSpeed < APP_CONSTANTS.CAR.MAX_DRIVE_SPEED) {
                chassis.applyLocalForce(
                    new CANNON.Vec3(0, 0, this.driveForce),
                    new CANNON.Vec3(0, 0, 0)
                )
            }
            if (this.keys.backward) {
                chassis.applyLocalForce(
                    new CANNON.Vec3(0, 0, -this.brakeForce),
                    new CANNON.Vec3(0, 0, 0)
                )
            }

            // Steer: apply torque around local Y
            // SWAPPED left and right logic to fix inverted steering
            if (this.keys.right) {
                chassis.applyLocalForce(
                    new CANNON.Vec3(0, 0, -this.driveForce * APP_CONSTANTS.CAR.STEERING_FORCE_MULTIPLIER),
                    new CANNON.Vec3(-1.1, 0, 1.4)   // front-left wheel contact point
                )
                chassis.applyLocalForce(
                    new CANNON.Vec3(0, 0, this.driveForce * APP_CONSTANTS.CAR.STEERING_FORCE_MULTIPLIER),
                    new CANNON.Vec3(1.1, 0, 1.4)    // front-right wheel contact point
                )
            }
            if (this.keys.left) {
                chassis.applyLocalForce(
                    new CANNON.Vec3(0, 0, this.driveForce * APP_CONSTANTS.CAR.STEERING_FORCE_MULTIPLIER),
                    new CANNON.Vec3(-1.1, 0, 1.4)
                )
                chassis.applyLocalForce(
                    new CANNON.Vec3(0, 0, -this.driveForce * APP_CONSTANTS.CAR.STEERING_FORCE_MULTIPLIER),
                    new CANNON.Vec3(1.1, 0, 1.4)
                )
            }

            // Cap the turn speed (angular velocity) so it doesn't spin endlessly
            const maxTurnSpeed = APP_CONSTANTS.CAR.MAX_TURN_SPEED || 2.2
            if (chassis.angularVelocity.y > maxTurnSpeed) {
                chassis.angularVelocity.y = maxTurnSpeed
            } else if (chassis.angularVelocity.y < -maxTurnSpeed) {
                chassis.angularVelocity.y = -maxTurnSpeed
            }

            // ANTI-ROLL STABILIZER:
            // High speed turns tend to flip rigid bodies. We artificially dampen 
            // the roll (Z axis) and pitch (X axis) angular velocities to keep the car planted.
            chassis.angularVelocity.x *= 0.90
            chassis.angularVelocity.z *= 0.90
            
            // Artificial gravity pull when not grounded helps prevent flipping
            const upVector = new CANNON.Vec3(0, 1, 0)
            const carUp = new CANNON.Vec3(0, 1, 0)
            chassis.quaternion.vmult(upVector, carUp)
            
            // If the car is tilting but not completely flipped, gently pull it upright
            if (carUp.y > 0 && carUp.y < 0.95) {
                chassis.angularVelocity.x *= 0.8
                chassis.angularVelocity.z *= 0.8
            }
        })

        document.addEventListener('keydown', (event) => {
            switch (event.key) {
                case 'w': case 'ArrowUp':    this.keys.forward  = true; break
                case 's': case 'ArrowDown':  this.keys.backward = true; break
                case 'a': case 'ArrowLeft':  this.keys.left     = true; break
                case 'd': case 'ArrowRight': this.keys.right    = true; break
                case ' ':  this.jumpCar(); break
                case 'c':  this.changeCarColor(); break
                case 'b':  this.turboBoost(); break
                case 'r':  this.flipCarInPlace(); break
            }
        })

        document.addEventListener('keyup', (event) => {
            switch (event.key) {
                case 'w': case 'ArrowUp':    this.keys.forward  = false; break
                case 's': case 'ArrowDown':  this.keys.backward = false; break
                case 'a': case 'ArrowLeft':  this.keys.left     = false; break
                case 'd': case 'ArrowRight': this.keys.right    = false; break
            }
        })
    }
}
