import * as CANNON from 'cannon-es'
import * as THREE from 'three'
import Environment from "./Environment.js";
import Floor from "./Floor.js";
import CityMap from "./CityMap.js";
import SimpleCar from "./SimpleCar.js";
import SimpleCarController from "./SimpleCarController.js";
import GameManager from "./GameManager.js";
import CargoSystem from "./CargoSystem.js";
import TrafficLights from "./TrafficLights.js";
import Obstacles from "./Obstacles.js";
import ParkingLots from "./ParkingLots.js";

export default class World {
    constructor(experience) {
        this.experience = experience
        this.scene = this.experience.scene

        // Setup the world
        this.floor = new Floor(this)
        this.cityMap = new CityMap(this)
        this.simpleCar = new SimpleCar(this)
        this.simpleCarController = new SimpleCarController(this)
        this.environment = new Environment(this)
        
        // Add game elements (coins, score, timer)
        this.gameManager = new GameManager(this)
        
        // Track last boost time to prevent spam
        this.lastBoostTime = 0

        // Add the cargo system on top of the car
        this.cargoSystem = new CargoSystem(this)

        // Traffic lights at 4-way intersections
        this.trafficLights = new TrafficLights(this)

        // Road hazards
        this.obstacles = new Obstacles(this)

        // Parking areas
        this.parkingLots = new ParkingLots(this)
    }

    update() {
        // Update game manager
        if (this.gameManager) {
            this.gameManager.update()
        }
        
        // Check for boost pads
        if (this.simpleCar?.chassisMesh && this.floor) {
            const boostPad = this.floor.checkBoostPads(this.simpleCar.chassisMesh.position)
            if (boostPad && Date.now() - this.lastBoostTime > 2000) {
                this.applyBoost()
                this.lastBoostTime = Date.now()
            }
        }

        // Update cargo physics and checking
        if (this.cargoSystem) {
            this.cargoSystem.update()
        }

        // Cycle traffic lights
        if (this.trafficLights) {
            this.trafficLights.update(this.experience.time.delta)
        }

        // Update dynamic fruits
        if (this.obstacles) {
            this.obstacles.update()
        }
    }
    
    applyBoost() {
        // Apply forward boost to the car
        const car = this.simpleCar
        if (!car?.vehicle?.chassisBody) return
        
        const forward = car.getForwardDirection()
        const boostForce = 80
        
        car.vehicle.chassisBody.applyImpulse(
            new CANNON.Vec3(forward.x * boostForce, 0, forward.z * boostForce),
            new CANNON.Vec3(0, 0, 0)
        )
        
        // Play boost sound in GameManager
        if (this.gameManager?.playSound) {
            this.gameManager.playSound(400, 0.1)
            setTimeout(() => this.gameManager.playSound(600, 0.1), 50)
            setTimeout(() => this.gameManager.playSound(800, 0.15), 100)
        }
    }
}