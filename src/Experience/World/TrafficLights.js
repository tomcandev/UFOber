import * as THREE from 'three'

/**
 * TrafficLights — Places cycling Red/Yellow/Green light poles
 * at 4-way intersections from the CityMap grid.
 * Lights alternate between N/S (vertical) and E/W (horizontal) directions.
 */
export default class TrafficLights {
    constructor(world) {
        this.world = world
        this.scene = world.scene
        this.cityMap = world.cityMap

        // Timing
        this.cycleDuration = 8 // seconds per phase
        this.yellowDuration = 2
        this.elapsed = 0

        // Current phase: 0 = NS green, 1 = NS yellow, 2 = EW green, 3 = EW yellow
        this.phase = 0
        this.phaseTime = 0

        // Light meshes per intersection
        this.lightGroups = [] // { nsLights: [r,y,g], ewLights: [r,y,g] }

        this.createAllLights()
    }

    createAllLights() {
        const fourWays = this.cityMap.intersections.filter(i => i.type === 'fourway')

        fourWays.forEach(intersection => {
            // Only place lights at ~40% of intersections to reduce clutter
            if (Math.random() > 0.4) return

            const group = this.createLightPoles(intersection.x, intersection.z)
            this.lightGroups.push(group)
        })

        // Set initial state
        this.updateLightColors()
    }

    createLightPoles(x, z) {
        const offset = 9 // Moved to the corner (road half-width is 7)
        const poleHeight = 4.5

        // Use offsets on BOTH axes to move poles to the corners (sidewalks)
        const nsLights = this.createSinglePole(x - offset, z - offset, poleHeight, 0) 
        const ewLights = this.createSinglePole(x + offset, z + offset, poleHeight, Math.PI / 2) 

        return { nsLights, ewLights }
    }

    createSinglePole(x, z, height, rotationY) {
        const group = new THREE.Group()

        // Pole
        const poleGeo = new THREE.CylinderGeometry(0.12, 0.12, height, 8)
        const poleMat = new THREE.MeshToonMaterial({ color: 0x333333 })
        const pole = new THREE.Mesh(poleGeo, poleMat)
        pole.position.set(0, height / 2, 0)
        pole.castShadow = true
        group.add(pole)

        // Housing box for 3 lights
        const housingGeo = new THREE.BoxGeometry(0.6, 1.8, 0.4)
        const housingMat = new THREE.MeshToonMaterial({ color: 0x222222 })
        const housing = new THREE.Mesh(housingGeo, housingMat)
        housing.position.set(0, height + 0.2, 0)
        group.add(housing)

        // 3 light bulbs: Red (top), Yellow (mid), Green (bottom)
        const lightRadius = 0.18
        const lightGeo = new THREE.SphereGeometry(lightRadius, 12, 12)

        const redMat = new THREE.MeshToonMaterial({ color: 0x330000 })
        const yellowMat = new THREE.MeshToonMaterial({ color: 0x332200 })
        const greenMat = new THREE.MeshToonMaterial({ color: 0x003300 })

        const redLight = new THREE.Mesh(lightGeo, redMat)
        redLight.position.set(0, height + 0.7, 0.22)
        group.add(redLight)

        const yellowLight = new THREE.Mesh(lightGeo, yellowMat)
        yellowLight.position.set(0, height + 0.2, 0.22)
        group.add(yellowLight)

        const greenLight = new THREE.Mesh(lightGeo, greenMat)
        greenLight.position.set(0, height - 0.3, 0.22)
        group.add(greenLight)

        group.position.set(x, 0, z)
        group.rotation.y = rotationY
        this.scene.add(group)

        return { red: redLight, yellow: yellowLight, green: greenLight }
    }

    updateLightColors() {
        this.lightGroups.forEach(({ nsLights, ewLights }) => {
            // Reset all to dim
            this.setDim(nsLights)
            this.setDim(ewLights)

            switch (this.phase) {
                case 0: // NS green
                    nsLights.green.material.color.setHex(0x00FF00)
                    nsLights.green.material.emissive = new THREE.Color(0x00FF00)
                    ewLights.red.material.color.setHex(0xFF0000)
                    ewLights.red.material.emissive = new THREE.Color(0xFF0000)
                    break
                case 1: // NS yellow (about to turn red)
                    nsLights.yellow.material.color.setHex(0xFFDD00)
                    nsLights.yellow.material.emissive = new THREE.Color(0xFFDD00)
                    ewLights.red.material.color.setHex(0xFF0000)
                    ewLights.red.material.emissive = new THREE.Color(0xFF0000)
                    break
                case 2: // EW green
                    ewLights.green.material.color.setHex(0x00FF00)
                    ewLights.green.material.emissive = new THREE.Color(0x00FF00)
                    nsLights.red.material.color.setHex(0xFF0000)
                    nsLights.red.material.emissive = new THREE.Color(0xFF0000)
                    break
                case 3: // EW yellow
                    ewLights.yellow.material.color.setHex(0xFFDD00)
                    ewLights.yellow.material.emissive = new THREE.Color(0xFFDD00)
                    nsLights.red.material.color.setHex(0xFF0000)
                    nsLights.red.material.emissive = new THREE.Color(0xFF0000)
                    break
            }
        })
    }

    setDim(lights) {
        lights.red.material.color.setHex(0x330000)
        lights.red.material.emissive = new THREE.Color(0x000000)
        lights.yellow.material.color.setHex(0x332200)
        lights.yellow.material.emissive = new THREE.Color(0x000000)
        lights.green.material.color.setHex(0x003300)
        lights.green.material.emissive = new THREE.Color(0x000000)
    }

    update(deltaMs) {
        this.phaseTime += deltaMs / 1000

        const isYellowPhase = (this.phase === 1 || this.phase === 3)
        const phaseDuration = isYellowPhase ? this.yellowDuration : this.cycleDuration

        if (this.phaseTime >= phaseDuration) {
            this.phaseTime = 0
            this.phase = (this.phase + 1) % 4
            this.updateLightColors()
        }
    }
}
