'use client'

import React, { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export const HUMAN_EYE_HEIGHT = 1.68

export type WalkBounds =
  | {
      mode: 'ring'
      minRadius: number
      maxRadius: number
      minAngleRad?: number
      maxAngleRad?: number
    }
  | {
      mode: 'box'
      minX: number
      maxX: number
      minZ: number
      maxZ: number
    }

export interface SpawnPose {
  key: string
  x: number
  z: number
  yaw: number
  animate?: boolean
}

export interface PortalTrigger {
  id: string
  x: number
  z: number
  radius: number
}

export interface ExternalMoveInput {
  forward: number
  strafe: number
  turn: number
}

interface FirstPersonRigProps {
  spawnPose: SpawnPose
  bounds: WalkBounds
  walkTarget: { x: number; z: number } | null
  onClearWalkTarget: () => void
  onPoseUpdate?: (pose: { x: number; z: number; yaw: number }) => void
  portals?: PortalTrigger[]
  onEnterPortal?: (portalId: string) => void
  onInteractNearest?: () => void
  externalInputRef: React.MutableRefObject<ExternalMoveInput>
  disabled?: boolean
  reducedMotion?: boolean
  pointerLockRequested?: boolean
  onPointerLockChange?: (locked: boolean) => void
  wasDragRef?: React.MutableRefObject<boolean>
}

function normalizeAngle(a: number): number {
  while (a > Math.PI) a -= Math.PI * 2
  while (a < -Math.PI) a += Math.PI * 2
  return a
}

export function FirstPersonRig({
  spawnPose,
  bounds,
  walkTarget,
  onClearWalkTarget,
  onPoseUpdate,
  portals = [],
  onEnterPortal,
  onInteractNearest,
  externalInputRef,
  disabled = false,
  reducedMotion = false,
  pointerLockRequested = false,
  onPointerLockChange,
  wasDragRef,
}: FirstPersonRigProps) {
  const { camera, gl } = useThree()

  const posRef = useRef(new THREE.Vector3(spawnPose.x, HUMAN_EYE_HEIGHT, spawnPose.z))
  const yawRef = useRef(spawnPose.yaw)
  const pitchRef = useRef(-0.02)
  const walkPhaseRef = useRef(0)
  const lastEmitTimeRef = useRef(0)
  const portalCooldownUntilRef = useRef(0)
  const keysRef = useRef<Set<string>>(new Set())
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number; totalDist: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
    totalDist: 0,
  })
  const transitionGoalRef = useRef<{ x: number; z: number; yaw: number } | null>(null)
  const lastSpawnKeyRef = useRef<string>('')

  // Handle spawn or smooth teleport transitions
  useEffect(() => {
    if (lastSpawnKeyRef.current === spawnPose.key) return
    lastSpawnKeyRef.current = spawnPose.key
    portalCooldownUntilRef.current = performance.now() + 1800

    if (spawnPose.animate && !reducedMotion) {
      transitionGoalRef.current = { x: spawnPose.x, z: spawnPose.z, yaw: spawnPose.yaw }
    } else {
      transitionGoalRef.current = null
      posRef.current.set(spawnPose.x, HUMAN_EYE_HEIGHT, spawnPose.z)
      yawRef.current = spawnPose.yaw
      pitchRef.current = -0.02
      camera.position.copy(posRef.current)
      camera.rotation.set(pitchRef.current, yawRef.current, 0, 'YXZ')
      onPoseUpdate?.({ x: spawnPose.x, z: spawnPose.z, yaw: spawnPose.yaw })
    }
  }, [spawnPose, camera, onPoseUpdate, reducedMotion])

  // Keyboard controls (WASD, Arrows, E to interact)
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (disabled) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      const code = e.code
      if (code === 'KeyE') {
        e.preventDefault()
        onInteractNearest?.()
        return
      }
      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'ShiftLeft' ||
        code === 'ShiftRight'
      ) {
        if (code.startsWith('Arrow')) e.preventDefault()
        keysRef.current.add(code)
      }
    }

    const up = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code)
    }

    const clearKeys = () => keysRef.current.clear()

    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clearKeys)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clearKeys)
    }
  }, [disabled, onInteractNearest])

  // Optional Pointer Lock & Drag Look on WebGL canvas
  useEffect(() => {
    const canvas = gl.domElement
    if (!canvas) return

    if (pointerLockRequested && !disabled && document.pointerLockElement !== canvas) {
      canvas.requestPointerLock?.()
    } else if (!pointerLockRequested && document.pointerLockElement === canvas) {
      document.exitPointerLock?.()
    }

    const onLockChange = () => {
      onPointerLockChange?.(document.pointerLockElement === canvas)
    }

    const onPointerDown = (e: PointerEvent) => {
      if (disabled) return
      if (wasDragRef) wasDragRef.current = false
      if (document.pointerLockElement === canvas) return
      dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY, totalDist: 0 }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (disabled) return
      if (document.pointerLockElement === canvas) {
        yawRef.current -= e.movementX * 0.0024
        pitchRef.current = Math.max(
          -0.65,
          Math.min(0.65, pitchRef.current - e.movementY * 0.0022)
        )
        return
      }
      if (!dragRef.current.active) return
      const dx = e.clientX - dragRef.current.lastX
      const dy = e.clientY - dragRef.current.lastY
      dragRef.current.lastX = e.clientX
      dragRef.current.lastY = e.clientY
      dragRef.current.totalDist += Math.hypot(dx, dy)
      if (dragRef.current.totalDist > 6 && wasDragRef) {
        wasDragRef.current = true
      }
      // Intuitive look sensitivity
      yawRef.current += dx * 0.0038
      pitchRef.current = Math.max(-0.62, Math.min(0.62, pitchRef.current + dy * 0.0028))
    }

    const onPointerUp = () => {
      dragRef.current.active = false
    }

    document.addEventListener('pointerlockchange', onLockChange)
    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    return () => {
      document.removeEventListener('pointerlockchange', onLockChange)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [gl, disabled, pointerLockRequested, onPointerLockChange, wasDragRef])

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)

    if (disabled) return

    // 1. Handle smooth animated transition (e.g. Quick-Teleport to a storefront)
    if (transitionGoalRef.current) {
      const g = transitionGoalRef.current
      const alpha = 1 - Math.exp(-8 * dt)
      posRef.current.x = THREE.MathUtils.lerp(posRef.current.x, g.x, alpha)
      posRef.current.z = THREE.MathUtils.lerp(posRef.current.z, g.z, alpha)
      const angleDiff = normalizeAngle(g.yaw - yawRef.current)
      yawRef.current = yawRef.current + angleDiff * alpha
      pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, -0.02, alpha)

      camera.position.set(posRef.current.x, HUMAN_EYE_HEIGHT, posRef.current.z)
      camera.rotation.set(pitchRef.current, yawRef.current, 0, 'YXZ')

      if (
        Math.hypot(posRef.current.x - g.x, posRef.current.z - g.z) < 0.08 &&
        Math.abs(angleDiff) < 0.03
      ) {
        posRef.current.set(g.x, HUMAN_EYE_HEIGHT, g.z)
        yawRef.current = g.yaw
        transitionGoalRef.current = null
        onPoseUpdate?.({ x: posRef.current.x, z: posRef.current.z, yaw: yawRef.current })
      }
      return
    }

    const keys = keysRef.current
    const ext = externalInputRef.current

    let moveForward = ext.forward
    let moveStrafe = ext.strafe
    let turnYaw = ext.turn

    if (keys.has('KeyW') || keys.has('ArrowUp')) moveForward += 1
    if (keys.has('KeyS') || keys.has('ArrowDown')) moveForward -= 1
    if (keys.has('KeyD')) moveStrafe += 1
    if (keys.has('KeyA')) moveStrafe -= 1
    if (keys.has('ArrowLeft')) turnYaw += 1
    if (keys.has('ArrowRight')) turnYaw -= 1

    const isSprinting = keys.has('ShiftLeft') || keys.has('ShiftRight')
    const walkSpeed = isSprinting ? 6.2 : 4.1

    if (turnYaw !== 0) {
      yawRef.current += turnYaw * 1.9 * dt
    }

    let movedThisFrame = false

    // Cancel floor click-to-walk if manual keyboard movement is used
    if ((Math.abs(moveForward) > 0.01 || Math.abs(moveStrafe) > 0.01) && walkTarget) {
      onClearWalkTarget()
    }

    if (Math.abs(moveForward) > 0.01 || Math.abs(moveStrafe) > 0.01) {
      const len = Math.hypot(moveForward, moveStrafe) || 1
      const nf = moveForward / Math.max(1, len)
      const ns = moveStrafe / Math.max(1, len)

      const sinY = Math.sin(yawRef.current)
      const cosY = Math.cos(yawRef.current)
      const dx = (-sinY * nf + cosY * ns) * walkSpeed * dt
      const dz = (-cosY * nf - sinY * ns) * walkSpeed * dt

      posRef.current.x += dx
      posRef.current.z += dz
      movedThisFrame = true
    } else if (walkTarget) {
      const toX = walkTarget.x - posRef.current.x
      const toZ = walkTarget.z - posRef.current.z
      const dist = Math.hypot(toX, toZ)
      if (dist < 0.28) {
        onClearWalkTarget()
      } else {
        const step = Math.min(dist, walkSpeed * dt)
        posRef.current.x += (toX / dist) * step
        posRef.current.z += (toZ / dist) * step
        movedThisFrame = true

        // Gently turn head toward walk destination unless user is dragging mouse
        if (!dragRef.current.active) {
          const desiredYaw = Math.atan2(-toX, -toZ)
          const diff = normalizeAngle(desiredYaw - yawRef.current)
          yawRef.current += diff * Math.min(1, 5.5 * dt)
        }
      }
    }

    // Apply physical collision bounds
    if (bounds.mode === 'ring') {
      const r = Math.hypot(posRef.current.x, posRef.current.z) || 0.001
      let theta = Math.atan2(posRef.current.x, -posRef.current.z) // 0 = North (-Z)
      const clampedR = Math.max(bounds.minRadius, Math.min(bounds.maxRadius, r))
      if (bounds.minAngleRad !== undefined && bounds.maxAngleRad !== undefined) {
        theta = Math.max(bounds.minAngleRad, Math.min(bounds.maxAngleRad, theta))
      }
      posRef.current.x = Math.sin(theta) * clampedR
      posRef.current.z = -Math.cos(theta) * clampedR
    } else {
      posRef.current.x = Math.max(bounds.minX, Math.min(bounds.maxX, posRef.current.x))
      posRef.current.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, posRef.current.z))
    }

    // Subtle eye-level walking cadence
    let eyeY = HUMAN_EYE_HEIGHT
    if (movedThisFrame && !reducedMotion) {
      walkPhaseRef.current += dt * (isSprinting ? 11.5 : 8.5)
      eyeY = HUMAN_EYE_HEIGHT + Math.sin(walkPhaseRef.current) * 0.026
    } else {
      walkPhaseRef.current = 0
    }

    camera.position.set(posRef.current.x, eyeY, posRef.current.z)
    camera.rotation.set(pitchRef.current, yawRef.current, 0, 'YXZ')

    // Throttled UI pose updates (~10Hz)
    const now = performance.now()
    if (now - lastEmitTimeRef.current > 95) {
      lastEmitTimeRef.current = now
      onPoseUpdate?.({
        x: posRef.current.x,
        z: posRef.current.z,
        yaw: yawRef.current,
      })

      // Check portal walk-through threshold
      if (now > portalCooldownUntilRef.current && portals.length > 0 && onEnterPortal) {
        for (const p of portals) {
          if (Math.hypot(posRef.current.x - p.x, posRef.current.z - p.z) <= p.radius) {
            portalCooldownUntilRef.current = now + 2200
            onEnterPortal(p.id)
            break
          }
        }
      }
    }
  })

  return null
}
