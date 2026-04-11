import * as THREE from 'three'

export default class SimpleCarModel {
    constructor(simpleCar) {
        this.simpleCar = simpleCar
        this.experience = simpleCar.experience
        this.scene = this.experience.scene

        // Nintendo-style vibrant colors
        this.nintendoColors = [
            0xFF0000, // Mario Red
            0x00AA00, // Luigi Green
            0x0066FF, // Toad Blue
            0xFFDD00, // Wario Yellow
            0xFF66AA, // Peach Pink
            0xFF6600  // DK Orange
        ]
        
        this.currentColorIndex = 0

        this.setModel()
    }

    setModel() {
        const color = this.nintendoColors[this.currentColorIndex]
        
        // Main chassis group
        this.chassisMesh = new THREE.Group()
        this.chassisMesh.position.set(5, 5, 0)

        this.chassisContainer = new THREE.Group()
        this.chassisContainer.position.y = 0.4
        this.chassisMesh.add(this.chassisContainer)

        // Premium Car Paint Material (Glossy & Sleek)
        const bodyMaterial = new THREE.MeshPhysicalMaterial({ 
            color: color,
            metalness: 0.6,
            roughness: 0.15,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05
        })

        // Matte Dark Carbon/Trim
        const darkMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x111111,
            metalness: 0.8,
            roughness: 0.6
        })

        // Glass Canopy Material
        const glassMaterial = new THREE.MeshPhysicalMaterial({ 
            color: 0x010101, 
            metalness: 0.9, 
            roughness: 0.0,
            envMapIntensity: 2.0,
            clearcoat: 1.0,
            transparent: true,
            opacity: 0.85
        })

        // === MINIMALIST SPORTS CAR DESIGN ===

        // 1. Sleek Main Chassis (Low profile)
        const chassisGeo = new THREE.BoxGeometry(1.85, 0.35, 3.2, 4, 4, 4)
        const chassisMesh = new THREE.Mesh(chassisGeo, bodyMaterial)
        chassisMesh.position.set(0, 0.18, 0.1) // Slightly pushed back
        chassisMesh.castShadow = true
        chassisMesh.receiveShadow = true
        this.chassisContainer.add(chassisMesh)

        // 2. Front Hood Slope (Wedge)
        const hoodGeo = new THREE.CylinderGeometry(0, 0.925, 0.8, 4, 1)
        hoodGeo.rotateY(Math.PI / 4) // Make the square base align via 45 deg rot
        hoodGeo.rotateX(-Math.PI / 2) // Lay it flat to create a wedge slope
        
        // Actually, a simpler way to make a sloped nose: a rotated box
        const noseGeo = new THREE.BoxGeometry(1.85, 0.35, 0.8)
        const noseMesh = new THREE.Mesh(noseGeo, bodyMaterial)
        noseMesh.position.set(0, 0.1, 1.8)
        noseMesh.rotation.x = -Math.PI / 16 // Slight slope down
        noseMesh.castShadow = true
        this.chassisContainer.add(noseMesh)

        // 3. Sleek Glass Teardrop Canopy
        const canopyGeo = new THREE.SphereGeometry(1, 32, 16)
        const canopyMesh = new THREE.Mesh(canopyGeo, glassMaterial)
        canopyMesh.scale.set(0.65, 0.35, 1.3) // Squished width, low height, long depth
        canopyMesh.position.set(0, 0.45, -0.1) // Shifted to cabin area
        canopyMesh.castShadow = true
        this.chassisContainer.add(canopyMesh)

        // 4. Side Skirts (Aero kit)
        const skirtGeo = new THREE.BoxGeometry(0.1, 0.15, 2.2)
        const skirtLeft = new THREE.Mesh(skirtGeo, darkMaterial)
        skirtLeft.position.set(-0.95, 0.05, 0)
        const skirtRight = new THREE.Mesh(skirtGeo, darkMaterial)
        skirtRight.position.set(0.95, 0.05, 0)
        this.chassisContainer.add(skirtLeft, skirtRight)

        // 5. Front Splitter (Carbon Lip)
        const lipGeo = new THREE.BoxGeometry(1.84, 0.05, 0.4)
        const lipMesh = new THREE.Mesh(lipGeo, darkMaterial)
        lipMesh.position.set(0, 0.02, 2.05)
        this.chassisContainer.add(lipMesh)

        // 6. Rear Diffuser (Carbon)
        const diffuserGeo = new THREE.BoxGeometry(1.84, 0.25, 0.3)
        const diffuserMesh = new THREE.Mesh(diffuserGeo, darkMaterial)
        diffuserMesh.position.set(0, 0.12, -1.55)
        this.chassisContainer.add(diffuserMesh)

        // 7. Cyberpunk Headlight (Neon Light Bar)
        const headLightGeo = new THREE.BoxGeometry(1.8, 0.04, 0.1)
        const headLightMat = new THREE.MeshStandardMaterial({ 
            color: 0xffffff,
            emissive: 0xffffff,
            emissiveIntensity: 4.0
        })
        const headLight = new THREE.Mesh(headLightGeo, headLightMat)
        headLight.position.set(0, 0.24, 2.15)
        headLight.rotation.x = -Math.PI / 16 // Match nose slope
        this.chassisContainer.add(headLight)

        // 8. Cyberpunk Tail Light (Neon Red Bar)
        const tailLightGeo = new THREE.BoxGeometry(1.7, 0.06, 0.1)
        const tailLightMat = new THREE.MeshStandardMaterial({ 
            color: 0xff0000,
            emissive: 0xff0000,
            emissiveIntensity: 3.5
        })
        const tailLight = new THREE.Mesh(tailLightGeo, tailLightMat)
        tailLight.position.set(0, 0.25, -1.65)
        this.chassisContainer.add(tailLight)

        // Allow color updates to both main chassis parts
        this.bodyMeshes = [chassisMesh, noseMesh]
        
        // Wheel positions - matching physics EXACTLY
        const wheelPositions = {
            frontLeft: { x: 1.1, y: -0.05, z: 1.4 },
            frontRight: { x: -1.1, y: -0.05, z: 1.4 },
            rearLeft: { x: 1.1, y: -0.05, z: -1.2 },
            rearRight: { x: -1.1, y: -0.05, z: -1.2 }
        }
        
        // All wheels same size (0.5 radius to match physics spheres)
        const startY = 5 // Temporary starting pos from setModel() legacy
        this.frontWheelMesh1 = this.createKartWheel(0.55, 0.45, color)
        this.frontWheelMesh1.position.set(
            5 + wheelPositions.frontLeft.x,
            startY + wheelPositions.frontLeft.y,
            wheelPositions.frontLeft.z
        )

        this.frontWheelMesh2 = this.createKartWheel(0.55, 0.45, color)
        this.frontWheelMesh2.position.set(
            5 + wheelPositions.frontRight.x,
            startY + wheelPositions.frontRight.y,
            wheelPositions.frontRight.z
        )

        // Rear wheels (same size as front)
        this.rearWheelMesh1 = this.createKartWheel(0.55, 0.45, color)
        this.rearWheelMesh1.position.set(
            5 + wheelPositions.rearLeft.x,
            startY + wheelPositions.rearLeft.y,
            wheelPositions.rearLeft.z
        )

        this.rearWheelMesh2 = this.createKartWheel(0.55, 0.45, color)
        this.rearWheelMesh2.position.set(
            5 + wheelPositions.rearRight.x,
            startY + wheelPositions.rearRight.y,
            wheelPositions.rearRight.z
        )
        
        // Store body material for color changes
        this.bodyMaterial = bodyMaterial
    }

    createKartWheel(radius, width, accentColor) {
        const wheelGroup = new THREE.Group()

        // Tire: Points along X natively
        const tireGeometry = new THREE.CylinderGeometry(radius, radius, width, 32)
        tireGeometry.rotateZ(Math.PI / 2)
        const tireMaterial = new THREE.MeshStandardMaterial({
            color: 0x0a0a0a,
            roughness: 0.9,
            metalness: 0.1
        })
        const tire = new THREE.Mesh(tireGeometry, tireMaterial)
        tire.castShadow = true
        wheelGroup.add(tire)

        // Rim: Points along X
        const rimGeometry = new THREE.CylinderGeometry(radius * 0.65, radius * 0.65, width + 0.02, 32)
        rimGeometry.rotateZ(Math.PI / 2)
        const rimMaterial = new THREE.MeshStandardMaterial({
            color: 0xcccccc,
            roughness: 0.2,
            metalness: 0.8
        })
        const rim = new THREE.Mesh(rimGeometry, rimMaterial)
        wheelGroup.add(rim)

        // Spokes: Star pattern in the YZ plane (around X axis)
        for (let i = 0; i < 5; i++) {
            const spokeGeometry = new THREE.BoxGeometry(width + 0.04, radius * 0.8, 0.08)
            const spokeMaterial = new THREE.MeshPhysicalMaterial({ 
                color: accentColor,
                metalness: 0.5,
                roughness: 0.2,
                clearcoat: 1.0 
            })
            const spoke = new THREE.Mesh(spokeGeometry, spokeMaterial)
            spoke.rotation.x = (i / 5) * Math.PI * 2
            rim.add(spoke)
        }

        // Center hub
        const hubGeometry = new THREE.CylinderGeometry(radius * 0.2, radius * 0.2, width + 0.1, 16)
        hubGeometry.rotateZ(Math.PI / 2)
        const hubMaterial = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8, roughness: 0.4 })
        const hub = new THREE.Mesh(hubGeometry, hubMaterial)
        wheelGroup.add(hub)

        return wheelGroup
    }

    updateMeshPosition(mesh, body) {
        mesh.position.copy(body.position)
        mesh.quaternion.copy(body.quaternion)
    }
    
    // Change car color
    setColor(color) {
        if (this.bodyMaterial) {
            this.bodyMaterial.color.set(color)
        }
    }
    
    // Cycle through colors
    cycleColor() {
        this.currentColorIndex = (this.currentColorIndex + 1) % this.nintendoColors.length
        this.setColor(this.nintendoColors[this.currentColorIndex])
        return this.nintendoColors[this.currentColorIndex]
    }

    getNintendoColors() {
        return this.nintendoColors
    }
}
