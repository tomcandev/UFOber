import * as THREE from 'three'

/**
 * ParkingLots — Creates a few parking areas around the city with
 * three styles: parallel (dọc), perpendicular (ngang), and diagonal (chéo).
 * Each lot is placed off the road on a sidewalk/block area.
 */
export default class ParkingLots {
    constructor(world) {
        this.world = world
        this.scene = world.scene
        this.cityMap = world.cityMap

        // Materials
        this.asphaltMat = new THREE.MeshStandardMaterial({ 
            color: 0x3a3a3a, roughness: 0.9, metalness: 0.05 
        })
        this.lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
        this.yellowMat = new THREE.MeshBasicMaterial({ color: 0xFFDD00 })
        this.blueMat = new THREE.MeshStandardMaterial({ 
            color: 0x2266CC, roughness: 0.7, metalness: 0.1 
        })

        this.createParkingLots()
    }

    createParkingLots() {
        // Each spot has a deterministic style to guarantee all 3 types appear
        const spots = this.pickLocations()
        spots.forEach(spot => {
            this.buildLot(spot.x, spot.z, spot.style, spot.rotation || 0)
        })
    }

    pickLocations() {
        // 3 lots per side × 4 sides = 12 lots total.
        // Each side gets all 3 styles spread across columns/rows 1, 3, 5.

        const styleCycle = ['perpendicular', 'parallel', 'diagonal']

        const spots = []

        // === NORTH (above row 0, facing south) ===
        ;[1, 3, 5].forEach((col, i) => {
            const pos = this.cityMap.gridToWorld(-0.55, col)
            spots.push({ x: pos.x, z: pos.z, rotation: 0,         style: styleCycle[i] })
        })

        // === SOUTH (below row 6, facing north) ===
        ;[1, 3, 5].forEach((col, i) => {
            const pos = this.cityMap.gridToWorld(6.55, col)
            spots.push({ x: pos.x, z: pos.z, rotation: Math.PI,   style: styleCycle[i] })
        })

        // === WEST (left of col 0, facing east) ===
        ;[1, 3, 5].forEach((row, i) => {
            const pos = this.cityMap.gridToWorld(row, -0.55)
            spots.push({ x: pos.x, z: pos.z, rotation: -Math.PI/2, style: styleCycle[i] })
        })

        // === EAST (right of col 6, facing west) ===
        ;[1, 3, 5].forEach((row, i) => {
            const pos = this.cityMap.gridToWorld(row, 6.55)
            spots.push({ x: pos.x, z: pos.z, rotation: Math.PI/2,  style: styleCycle[i] })
        })

        return spots
    }

    /**
     * Build a single parking lot at (x, z) with a given style.
     * @param {number} x   World X
     * @param {number} z   World Z
     * @param {string} style  'parallel' | 'perpendicular' | 'diagonal'
     * @param {number} rot  Rotation around Y axis
     */
    buildLot(x, z, style, rot) {
        const group = new THREE.Group()
        group.position.set(x, 0, z)
        group.rotation.y = rot

        // Config per style
        let slotW, slotD, angle, numSlots, lotW, lotD

        switch (style) {
            case 'parallel':
                // Parallel (ghép ngang): cars parked nose-to-tail along the curb
                slotW = 6.5 // Length of a parallel parking space
                slotD = 2.8 // Width of a parallel parking space
                angle = 0
                numSlots = 3
                break
            case 'perpendicular':
                // Perpendicular (ghép dọc): cars parked side-by-side
                slotW = 3.0
                slotD = 5.5
                angle = 0
                numSlots = 5
                break
            case 'diagonal':
                // Diagonal (chéo): side-by-side at an angle
                slotW = 3.2
                slotD = 5.5
                angle = Math.PI / 6 // 30 degrees
                numSlots = 4
                break
        }

        // Total lot dimensions
        lotW = numSlots * slotW + 2 // extra margin
        lotD = slotD + 4 // driving lane behind parking

        // Asphalt pad
        const padGeo = new THREE.PlaneGeometry(lotW, lotD)
        const pad = new THREE.Mesh(padGeo, this.asphaltMat)
        pad.rotation.x = -Math.PI / 2
        pad.position.y = 0.04
        pad.receiveShadow = true
        group.add(pad)

        // Parking sign post
        this.addParkingSign(group, -lotW / 2 + 1, lotD / 2 - 1)

        // Draw individual slots
        const startX = -(numSlots * slotW) / 2
        const slotZ = -lotD / 2 + slotD / 2 + 0.5 // push towards back

        for (let i = 0; i <= numSlots; i++) {
            const sx = startX + i * slotW

            if (style === 'parallel') {
                // Parallel: side separator lines + back wall. Road side is OPEN.
                if (i < numSlots) {
                    this.drawLine(group, sx,          slotZ - slotD / 2, sx,          slotZ + slotD / 2, 0.08) // left side
                    if (i === numSlots - 1) {
                        this.drawLine(group, sx + slotW, slotZ - slotD / 2, sx + slotW, slotZ + slotD / 2, 0.08) // right edge
                    }
                    // Back wall (deep end, away from road)
                    this.drawLine(group, sx, slotZ - slotD / 2, sx + slotW, slotZ - slotD / 2, 0.08)
                }
            } else if (style === 'perpendicular') {
                // Perpendicular: vertical separators + back wall. Road side is OPEN.
                this.drawLine(group, sx, slotZ - slotD / 2, sx, slotZ + slotD / 2, 0.08)
                // Back wall once (deep end)
                if (i === 0) {
                    this.drawLine(group, startX, slotZ - slotD / 2, startX + numSlots * slotW, slotZ - slotD / 2, 0.08)
                }
            } else {
                // Diagonal: angled separators + back wall. Road side is OPEN.
                if (i < numSlots) {
                    const dx = Math.sin(angle) * slotD
                    const x1 = sx
                    const z1 = slotZ - slotD / 2
                    const x2 = sx + dx
                    const z2 = slotZ + slotD / 2
                    this.drawLine(group, x1, z1, x2, z2, 0.08)
                    if (i === numSlots - 1) {
                        const rx = sx + slotW
                        this.drawLine(group, rx, z1, rx + dx, z2, 0.08)
                    }
                }
                // Back wall once (deep end, away from road)
                if (i === 0) {
                    this.drawLine(group, startX, slotZ - slotD / 2, startX + numSlots * slotW, slotZ - slotD / 2, 0.08)
                }
            }
        }

        // Style label (small text on the ground — a colored marker)
        const markerColors = { parallel: 0x4488FF, perpendicular: 0x44CC44, diagonal: 0xFFAA22 }
        const markerGeo = new THREE.PlaneGeometry(lotW - 1, 0.3)
        const markerMat = new THREE.MeshBasicMaterial({ color: markerColors[style] || 0xffffff })
        const marker = new THREE.Mesh(markerGeo, markerMat)
        marker.rotation.x = -Math.PI / 2
        marker.position.set(0, 0.055, slotZ - slotD / 2 - 0.5)
        group.add(marker)

        this.scene.add(group)
    }

    /**
     * Draw a white line on the ground between two XZ points.
     */
    drawLine(parent, x1, z1, x2, z2, width) {
        const dx = x2 - x1
        const dz = z2 - z1
        const len = Math.sqrt(dx * dx + dz * dz)
        const angle = Math.atan2(dx, dz)

        const geo = new THREE.PlaneGeometry(width, len)
        const mesh = new THREE.Mesh(geo, this.lineMat)
        mesh.rotation.x = -Math.PI / 2
        mesh.rotation.z = -angle
        mesh.position.set((x1 + x2) / 2, 0.055, (z1 + z2) / 2)
        parent.add(mesh)
    }

    /**
     * A small 🅿️ sign post at the corner of the lot.
     */
    addParkingSign(parent, x, z) {
        // Pole
        const poleGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.5, 8)
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.6, roughness: 0.4 })
        const pole = new THREE.Mesh(poleGeo, poleMat)
        pole.position.set(x, 1.75, z)
        pole.castShadow = true
        parent.add(pole)

        // Blue square sign
        const signGeo = new THREE.BoxGeometry(1.2, 1.2, 0.08)
        const sign = new THREE.Mesh(signGeo, this.blueMat)
        sign.position.set(x, 3.8, z)
        sign.castShadow = true
        parent.add(sign)

        // White "P" (just a white rectangle as a simplified P)
        const pGeo = new THREE.PlaneGeometry(0.6, 0.8)
        const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
        const pMesh = new THREE.Mesh(pGeo, pMat)
        pMesh.position.set(x, 3.8, z + 0.05)
        parent.add(pMesh)

        // P letter back face
        const pBack = new THREE.Mesh(pGeo, pMat)
        pBack.position.set(x, 3.8, z - 0.05)
        parent.add(pBack)
    }
}
