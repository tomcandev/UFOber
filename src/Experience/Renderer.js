import * as THREE from "three"

export default class Renderer {
    constructor(experience) {
        this.experience = experience
        this.canvas = this.experience.canvas
        this.sizes = this.experience.sizes
        this.scene = this.experience.scene
        this.camera = this.experience.camera

        this.setInstance()
    }

    setInstance() {
        this.instance = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            physicallyCorrectLights: true,
            shadowMap: {
                enabled: true,
                type: THREE.PCFSoftShadowMap
            },
            toneMapping: THREE.CineonToneMapping
        })

        this.instance.setSize(this.sizes.width, this.sizes.height)
        this.instance.setPixelRatio(this.sizes.devicePixelRatio)
        this.instance.setClearColor('#211d20')
        this.instance.autoClear = false
    }

    resize() {
        this.instance.setSize(this.sizes.width, this.sizes.height)
        this.instance.setPixelRatio(this.sizes.devicePixelRatio)
    }

    update() {
        if (!this.camera?.instance) return

        // Main Screen Render
        this.instance.setViewport(0, 0, this.sizes.width, this.sizes.height)
        this.instance.setScissorTest(false)
        this.instance.clear()
        this.instance.render(this.scene, this.camera.instance)

        // Minimap Render (Top Right)
        if (this.camera.minimapCamera) {
            const mapSize = 250 // Size of minimap in pixels
            const margin = 20
            const x = this.sizes.width - mapSize - margin
            const y = this.sizes.height - mapSize - margin // WebGL Y is from bottom
            
            this.instance.setViewport(x, y, mapSize, mapSize)
            this.instance.setScissor(x, y, mapSize, mapSize)
            this.instance.setScissorTest(true)
            
            // Clear only the deep buffer so minimap objects render properly
            this.instance.clearDepth() 
            this.instance.render(this.scene, this.camera.minimapCamera)
        }
    }
}