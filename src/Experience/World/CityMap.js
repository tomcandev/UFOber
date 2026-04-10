import * as THREE from 'three'
import * as CANNON from 'cannon-es'
/**
 * CityMap — Procedural Australian-style city with:
 *   • 4-way intersections
 *   • Roundabouts (clockwise traffic flow)
 *   • T-junctions
 *   • Buildings placed only in valid blocks
 */
export default class CityMap {
    constructor(world) {
        this.world = world
        this.scene = world.scene
        this.worldPhysics = world.experience.worldPhysics.instance

        // Grid parameters — 7x7 grid of intersections
        this.gridSize = 7
        this.blockSize = 40
        this.roadWidth = 14
        this.halfRoad = this.roadWidth / 2

        this.buildingColors = [
            0xFFB3BA, 0xBAE1FF, 0xFFFFBA, 0xB5EAD7, 0xFFDFBA,
            0xE8D5F5, 0xFFC3A0, 0xD5AAFF
        ]

        // Materials (shared for perf)
        this.roadMat = new THREE.MeshToonMaterial({ color: 0x555555 })
        this.lineMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
        this.yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xFFDD00 })
        this.grassMat = new THREE.MeshToonMaterial({ color: 0x44BB44 })
        this.curbMat = new THREE.MeshToonMaterial({ color: 0xCCCCCC })

        // Store intersection data for traffic lights
        this.intersections = []

        this.generateGrid()
        this.generateCity()
    }

    /** 
     * Generate a 2D matrix of intersection types.
     * 0 = empty, 1 = 4-way, 2 = roundabout, 3 = T-junction (N missing),
     * 4 = T-junction (E missing), 5 = T-junction (S missing), 6 = T-junction (W missing)
     */
    generateGrid() {
        this.grid = []
        const half = Math.floor(this.gridSize / 2)

        for (let row = 0; row < this.gridSize; row++) {
            this.grid[row] = []
            for (let col = 0; col < this.gridSize; col++) {
                const isEdgeRow = (row === 0 || row === this.gridSize - 1)
                const isEdgeCol = (col === 0 || col === this.gridSize - 1)

                // Corners are T-junctions
                if (isEdgeRow && isEdgeCol) {
                    // Pick the T variant that removes the outer arm
                    if (row === 0 && col === 0) this.grid[row][col] = 3 // missing N+W → use T-N
                    else if (row === 0 && col === this.gridSize - 1) this.grid[row][col] = 4
                    else if (row === this.gridSize - 1 && col === 0) this.grid[row][col] = 6
                    else this.grid[row][col] = 5
                }
                // Place roundabouts at specific landmark positions
                else if (
                    (row === half && col === half) ||  // center roundabout
                    (row === 1 && col === half) ||     // north roundabout
                    (row === this.gridSize - 2 && col === half) // south roundabout
                ) {
                    this.grid[row][col] = 2 // roundabout
                }
                // Edges get T-junctions
                else if (isEdgeRow || isEdgeCol) {
                    if (row === 0) this.grid[row][col] = 3      // top edge: no road going north
                    else if (row === this.gridSize - 1) this.grid[row][col] = 5 // bottom: no south
                    else if (col === 0) this.grid[row][col] = 6  // left: no west
                    else this.grid[row][col] = 4                 // right: no east
                }
                // Interior = standard 4-way
                else {
                    this.grid[row][col] = 1
                }
            }
        }
    }

    /** Convert grid row/col to world position */
    gridToWorld(row, col) {
        const half = Math.floor(this.gridSize / 2)
        return {
            x: (col - half) * this.blockSize,
            z: (row - half) * this.blockSize
        }
    }

    generateCity() {
        this.createRoadSegments()
        this.createRoundabouts()
        this.createBuildings()
    }

    createRoadSegments() {
        const half = Math.floor(this.gridSize / 2)

        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const type = this.grid[row][col]
                if (type === 0) continue

                const pos = this.gridToWorld(row, col)

                // Draw intersection pad (square of road at the node)
                const padSize = this.roadWidth
                const pad = new THREE.Mesh(
                    new THREE.PlaneGeometry(padSize, padSize),
                    this.roadMat
                )
                pad.rotation.x = -Math.PI / 2
                pad.position.set(pos.x, 0.05, pos.z)
                pad.receiveShadow = true
                this.scene.add(pad)

                // Store 4-way intersections for traffic lights
                if (type === 1) {
                    this.intersections.push({ x: pos.x, z: pos.z, type: 'fourway' })
                }

                // Draw road segments to adjacent nodes
                // North segment (row-1)
                if (type !== 3 && row > 0 && this.grid[row - 1][col] !== 0) {
                    this.drawRoadSegment(pos.x, pos.z, 'north')
                }
                // East segment (col+1)
                if (type !== 4 && col < this.gridSize - 1 && this.grid[row][col + 1] !== 0) {
                    this.drawRoadSegment(pos.x, pos.z, 'east')
                }
                // South segment (row+1) — only draw from this node to avoid duplication
                // (Already handled by the southern node's "north" draw)
                // West — same logic
            }
        }
    }

    drawRoadSegment(x, z, direction) {
        const segLen = this.blockSize - this.roadWidth // length between intersection pads

        let roadGeo, rx, rz, dashDir
        if (direction === 'north') {
            roadGeo = new THREE.PlaneGeometry(this.roadWidth, segLen)
            rx = x
            rz = z - this.roadWidth / 2 - segLen / 2
            dashDir = 'vertical'
        } else if (direction === 'east') {
            roadGeo = new THREE.PlaneGeometry(segLen, this.roadWidth)
            rx = x + this.roadWidth / 2 + segLen / 2
            rz = z
            dashDir = 'horizontal'
        } else if (direction === 'south') {
            roadGeo = new THREE.PlaneGeometry(this.roadWidth, segLen)
            rx = x
            rz = z + this.roadWidth / 2 + segLen / 2
            dashDir = 'vertical'
        } else { // west
            roadGeo = new THREE.PlaneGeometry(segLen, this.roadWidth)
            rx = x - this.roadWidth / 2 - segLen / 2
            rz = z
            dashDir = 'horizontal'
        }

        const road = new THREE.Mesh(roadGeo, this.roadMat)
        road.rotation.x = -Math.PI / 2
        road.position.set(rx, 0.05, rz)
        road.receiveShadow = true
        this.scene.add(road)

        // Dashed center line (left-hand traffic: drive on the LEFT, line divides traffic)
        this.drawCenterDashes(rx, rz, segLen, dashDir)

        // Edge lines (solid white on both sides)
        this.drawEdgeLines(rx, rz, segLen, dashDir)
    }

    drawCenterDashes(cx, cz, length, direction) {
        const dashLen = 2
        const gapLen = 2
        const totalStep = dashLen + gapLen
        const count = Math.floor(length / totalStep)
        const startOffset = -(count * totalStep) / 2

        for (let i = 0; i < count; i++) {
            const offset = startOffset + i * totalStep + dashLen / 2
            let dx, dz
            if (direction === 'vertical') {
                dx = cx
                dz = cz + offset
                const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.3, dashLen), this.lineMat)
                dash.rotation.x = -Math.PI / 2
                dash.position.set(dx, 0.06, dz)
                this.scene.add(dash)
            } else {
                dx = cx + offset
                dz = cz
                const dash = new THREE.Mesh(new THREE.PlaneGeometry(dashLen, 0.3), this.lineMat)
                dash.rotation.x = -Math.PI / 2
                dash.position.set(dx, 0.06, dz)
                this.scene.add(dash)
            }
        }
    }

    drawEdgeLines(cx, cz, length, direction) {
        const offset = this.roadWidth / 2 - 0.5
        if (direction === 'vertical') {
            // Left edge
            const lineL = new THREE.Mesh(new THREE.PlaneGeometry(0.2, length), this.lineMat)
            lineL.rotation.x = -Math.PI / 2
            lineL.position.set(cx - offset, 0.06, cz)
            this.scene.add(lineL)
            // Right edge
            const lineR = new THREE.Mesh(new THREE.PlaneGeometry(0.2, length), this.lineMat)
            lineR.rotation.x = -Math.PI / 2
            lineR.position.set(cx + offset, 0.06, cz)
            this.scene.add(lineR)
        } else {
            const lineT = new THREE.Mesh(new THREE.PlaneGeometry(length, 0.2), this.lineMat)
            lineT.rotation.x = -Math.PI / 2
            lineT.position.set(cx, 0.06, cz - offset)
            this.scene.add(lineT)
            const lineB = new THREE.Mesh(new THREE.PlaneGeometry(length, 0.2), this.lineMat)
            lineB.rotation.x = -Math.PI / 2
            lineB.position.set(cx, 0.06, cz + offset)
            this.scene.add(lineB)
        }
    }

    createRoundabouts() {
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] !== 2) continue

                const pos = this.gridToWorld(row, col)
                this.buildRoundabout(pos.x, pos.z)
                this.intersections.push({ x: pos.x, z: pos.z, type: 'roundabout' })
            }
        }
    }

    buildRoundabout(x, z) {
        // Central grassy island
        const islandRadius = 5
        const islandGeo = new THREE.CylinderGeometry(islandRadius, islandRadius, 0.3, 32)
        const island = new THREE.Mesh(islandGeo, this.grassMat)
        island.position.set(x, 0.15, z)
        island.receiveShadow = true
        this.scene.add(island)

        // Curb ring around island
        const curbGeo = new THREE.TorusGeometry(islandRadius + 0.3, 0.25, 8, 32)
        const curb = new THREE.Mesh(curbGeo, this.curbMat)
        curb.rotation.x = -Math.PI / 2
        curb.position.set(x, 0.3, z)
        this.scene.add(curb)

        // Outer ring marking (dashed yellow circle showing traffic direction)
        const outerRadius = this.roadWidth / 2 - 1
        const arrowCount = 8
        for (let i = 0; i < arrowCount; i++) {
            const angle = (i / arrowCount) * Math.PI * 2
            const ax = x + Math.cos(angle) * outerRadius
            const az = z + Math.sin(angle) * outerRadius

            // Small triangle arrow pointing clockwise
            const arrowShape = new THREE.Shape()
            arrowShape.moveTo(0, 0.4)
            arrowShape.lineTo(0.25, -0.2)
            arrowShape.lineTo(-0.25, -0.2)
            arrowShape.lineTo(0, 0.4)
            const arrowGeo = new THREE.ShapeGeometry(arrowShape)
            const arrow = new THREE.Mesh(arrowGeo, this.yellowLineMat)
            arrow.rotation.x = -Math.PI / 2
            arrow.rotation.z = -angle - Math.PI / 2 // point clockwise
            arrow.position.set(ax, 0.07, az)
            this.scene.add(arrow)
        }

        // "ROUNDABOUT" sign post
        this.createRoundaboutSign(x + islandRadius + 2, z)

        // Physics collider for the island (cylinder)
        const islandShape = new CANNON.Cylinder(islandRadius, islandRadius, 1.5, 16)
        const islandBody = new CANNON.Body({ mass: 0, shape: islandShape })
        islandBody.position.set(x, 0.75, z)
        this.worldPhysics.addBody(islandBody)
    }

    createRoundaboutSign(x, z) {
        const poleGeo = new THREE.CylinderGeometry(0.1, 0.1, 3, 8)
        const poleMat = new THREE.MeshToonMaterial({ color: 0x888888 })
        const pole = new THREE.Mesh(poleGeo, poleMat)
        pole.position.set(x, 1.5, z)
        pole.castShadow = true
        this.scene.add(pole)

        // Blue circular sign with arrows
        const signGeo = new THREE.CircleGeometry(0.8, 16)
        const signMat = new THREE.MeshToonMaterial({ color: 0x2255CC, side: THREE.DoubleSide })
        const sign = new THREE.Mesh(signGeo, signMat)
        sign.position.set(x, 3.2, z)
        sign.castShadow = true
        this.scene.add(sign)

        // White arrow ring on the sign
        const arrowRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.4, 0.06, 8, 16),
            new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
        )
        arrowRing.position.set(x, 3.2, z + 0.01)
        this.scene.add(arrowRing)
    }

    createBuildings() {
        const half = Math.floor(this.gridSize / 2)
        const buildingArea = this.blockSize - this.roadWidth

        // Buildings go in the "cells" between intersections
        for (let row = 0; row < this.gridSize - 1; row++) {
            for (let col = 0; col < this.gridSize - 1; col++) {
                // Center of the block between 4 adjacent intersections
                const tl = this.gridToWorld(row, col)
                const br = this.gridToWorld(row + 1, col + 1)
                const cx = (tl.x + br.x) / 2
                const cz = (tl.z + br.z) / 2

                // Skip the block where the car spawns (near 55, 5)
                if (Math.abs(cx - 55) < this.blockSize / 2 && Math.abs(cz - 5) < this.blockSize / 2) continue
                // Skip the immediate origin block too for breathing room
                if (Math.abs(cx) < this.blockSize / 2 && Math.abs(cz) < this.blockSize / 2) continue

                // Generate 1-3 sub-buildings per block
                const numBuildings = 1 + Math.floor(Math.random() * 3)
                for (let b = 0; b < numBuildings; b++) {
                    const height = 5 + Math.random() * 18
                    const color = this.buildingColors[Math.floor(Math.random() * this.buildingColors.length)]
                    const w = (buildingArea * 0.3) + Math.random() * (buildingArea * 0.3)
                    const d = (buildingArea * 0.3) + Math.random() * (buildingArea * 0.3)

                    const ox = (Math.random() - 0.5) * (buildingArea * 0.3)
                    const oz = (Math.random() - 0.5) * (buildingArea * 0.3)

                    const bldgGeo = new THREE.BoxGeometry(w, height, d)
                    const bldgMat = new THREE.MeshToonMaterial({ color })
                    const bldgMesh = new THREE.Mesh(bldgGeo, bldgMat)
                    bldgMesh.position.set(cx + ox, height / 2, cz + oz)
                    bldgMesh.castShadow = true
                    bldgMesh.receiveShadow = true
                    this.scene.add(bldgMesh)

                    // Physics
                    const shape = new CANNON.Box(new CANNON.Vec3(w / 2, height / 2, d / 2))
                    const body = new CANNON.Body({ mass: 0, shape })
                    body.position.set(cx + ox, height / 2, cz + oz)
                    const mat = new CANNON.Material('building')
                    mat.restitution = 0.0
                    body.material = mat
                    this.worldPhysics.addBody(body)
                }
            }
        }
    }
}
