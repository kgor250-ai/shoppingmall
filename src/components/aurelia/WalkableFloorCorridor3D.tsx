'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { Store3DData } from '@/data/mall3dData'
import { getCategoryInteriorTemplate, VERIFIED_LOCAL_ASSETS } from '@/lib/assets'
import { getMarbleFloorTexture, getStoreFasciaTexture } from '@/lib/mall3dTextures'
import { MallFloorCode } from '@/data/mallCanonical'

export const CORRIDOR_INNER_R = 6.8
export const CORRIDOR_OUTER_R = 14.5
export const FLOOR_HEIGHT_STEP = 5.0

export interface StoreBayPlacement {
  store: Store3DData
  /** Shopfront wall center position on corridor perimeter */
  x: number
  z: number
  /** Inward rotation around Y */
  rotY: number
  /** Angular slot in radians (0 = -Z) */
  theta: number
  /** Portal floor mat center (walkable threshold just inside corridor) */
  portalX: number
  portalZ: number
  /** Recommended spawn/viewpoint spot on corridor looking directly into the shopfront */
  approachX: number
  approachZ: number
  approachYaw: number
}

function useLocalTexture(url: string): THREE.Texture | null {
  const [tex, setTex] = useState<THREE.Texture | null>(null)
  useEffect(() => {
    let active = true
    const loader = new THREE.TextureLoader()
    loader.load(
      url,
      (loaded) => {
        if (!active) {
          loaded.dispose()
          return
        }
        loaded.colorSpace = THREE.SRGBColorSpace
        loaded.anisotropy = 4
        setTex(loaded)
      },
      undefined,
      () => {
        if (active) setTex(null)
      }
    )
    return () => {
      active = false
    }
  }, [url])
  return tex
}

/**
 * Computes consistent 3D shopfront bays & walk-in doorway coordinates for any floor.
 */
export function computeFloorStorePlacements(
  floorId: MallFloorCode,
  storesOnFloor: Store3DData[]
): StoreBayPlacement[] {
  const isBasement = floorId === 'P1' || floorId === 'P2'

  if (isBasement) {
    const count = Math.max(1, storesOnFloor.length)
    const span = Math.min(24, count * 8.2)
    return storesOnFloor.map((store, idx) => {
      const offset = count === 1 ? 0 : -span / 2 + (idx / (count - 1)) * span
      const x = offset
      const z = -10.2
      return {
        store,
        x,
        z,
        rotY: 0,
        theta: 0,
        portalX: x,
        portalZ: z + 1.65,
        approachX: x,
        approachZ: z + 5.2,
        approachYaw: 0,
      }
    })
  }

  // Upper Gallery Atrium: place storefronts evenly around northern horseshoe arc (-108° .. +108°)
  const count = storesOnFloor.length
  if (count === 0) return []
  const maxHalfArc = count <= 4 ? THREE.MathUtils.degToRad(84) : count <= 6 ? THREE.MathUtils.degToRad(108) : THREE.MathUtils.degToRad(132)

  return storesOnFloor.map((store, idx) => {
    const theta =
      count === 1 ? 0 : -maxHalfArc + (idx / (count - 1)) * (maxHalfArc * 2)
    const x = Math.sin(theta) * CORRIDOR_OUTER_R
    const z = -Math.cos(theta) * CORRIDOR_OUTER_R
    const rotY = -theta

    const portalR = CORRIDOR_OUTER_R - 1.45
    const portalX = Math.sin(theta) * portalR
    const portalZ = -Math.cos(theta) * portalR

    const approachR = CORRIDOR_OUTER_R - 4.4
    const approachX = Math.sin(theta) * approachR
    const approachZ = -Math.cos(theta) * approachR
    const approachYaw = -theta // Camera faces outward (-sin(-theta), -cos(-theta)) = (sin(theta), -cos(theta)) toward shop!

    return {
      store,
      x,
      z,
      rotY,
      theta,
      portalX,
      portalZ,
      approachX,
      approachZ,
      approachYaw,
    }
  })
}

interface WalkableFloorCorridor3DProps {
  floorId: MallFloorCode
  placements: StoreBayPlacement[]
  allStores: Store3DData[]
  playerPose: { x: number; z: number; yaw: number }
  selectedStoreId: string | null
  walkTarget: { x: number; z: number } | null
  onFloorClick: (x: number, z: number) => void
  onSelectStore: (store: Store3DData) => void
  onEnterStore: (store: Store3DData) => void
  onSwitchFloor: (nextFloor: MallFloorCode) => void
  wasDragRef: React.MutableRefObject<boolean>
  reducedMotion?: boolean
}

export function WalkableFloorCorridor3D({
  floorId,
  placements,
  playerPose,
  selectedStoreId,
  walkTarget,
  onFloorClick,
  onSelectStore,
  onEnterStore,
  onSwitchFloor,
  wasDragRef,
  reducedMotion = false,
}: WalkableFloorCorridor3DProps) {
  const isBasement = floorId === 'P1' || floorId === 'P2'

  if (isBasement) {
    return (
      <BasementConcourse3D
        floorId={floorId}
        placements={placements}
        playerPose={playerPose}
        selectedStoreId={selectedStoreId}
        walkTarget={walkTarget}
        onFloorClick={onFloorClick}
        onSelectStore={onSelectStore}
        onEnterStore={onEnterStore}
        onSwitchFloor={onSwitchFloor}
        wasDragRef={wasDragRef}
      />
    )
  }

  return (
    <UpperAtriumCorridor3D
      floorId={floorId}
      placements={placements}
      playerPose={playerPose}
      selectedStoreId={selectedStoreId}
      walkTarget={walkTarget}
      onFloorClick={onFloorClick}
      onSelectStore={onSelectStore}
      onEnterStore={onEnterStore}
      onSwitchFloor={onSwitchFloor}
      wasDragRef={wasDragRef}
      reducedMotion={reducedMotion}
    />
  )
}

function UpperAtriumCorridor3D({
  floorId,
  placements,
  playerPose,
  selectedStoreId,
  walkTarget,
  onFloorClick,
  onSelectStore,
  onEnterStore,
  onSwitchFloor,
  wasDragRef,
  reducedMotion,
}: Omit<WalkableFloorCorridor3DProps, 'allStores'>) {
  const floorOrder: Array<'G' | '1' | '2' | '3'> = ['G', '1', '2', '3']
  const activeIdx = Math.max(0, floorOrder.indexOf(floorId as 'G' | '1' | '2' | '3'))
  const chandelierRef = useRef<THREE.Group>(null)

  const marbleFloorTex = useMemo(() => getMarbleFloorTexture('cream'), [])

  useFrame((_, dt) => {
    if (chandelierRef.current && !reducedMotion) {
      chandelierRef.current.rotation.y += dt * 0.14
    }
  })

  // Ambient plants & travertine rest benches around the inner walkway overlook
  const walkwayBenches = useMemo(() => {
    return [-118, -55, 0, 55, 118].map((deg) => {
      const th = THREE.MathUtils.degToRad(deg)
      const r = 8.45
      return {
        x: Math.sin(th) * r,
        z: -Math.cos(th) * r,
        rotY: -th,
        hasPlanter: Math.abs(deg) > 10,
      }
    })
  }, [])

  // Vertical elevation helpers relative to current active floor (Y = 0)
  const getRelY = (idx: number) => (idx - activeIdx) * FLOOR_HEIGHT_STEP
  const skylightY = getRelY(3) + 5.6
  const groundRelY = getRelY(0)

  return (
    <group>
      {/* Daylight + Warm Champagne Architectural Atrium Lighting */}
      <ambientLight intensity={0.75} color="#fff7ec" />
      <hemisphereLight args={['#fff6e6', '#18141c', 0.65]} />
      <directionalLight position={[8, skylightY + 4, 10]} intensity={1.15} color="#fff1d8" />
      <pointLight position={[0, 3.8, 0]} intensity={26} distance={34} decay={1.35} color="#ffe3a8" />
      <pointLight position={[0, groundRelY + 3.2, 0]} intensity={18} distance={24} decay={1.4} color="#ffd98e" />

      {/* Current Active Walkable Gallery Marble Slab (Y = 0) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onClick={(e) => {
          if (wasDragRef.current) return
          e.stopPropagation()
          const r = Math.hypot(e.point.x, e.point.z)
          if (r >= CORRIDOR_INNER_R + 0.4 && r <= CORRIDOR_OUTER_R - 0.3) {
            onFloorClick(e.point.x, e.point.z)
          }
        }}
      >
        <ringGeometry args={[CORRIDOR_INNER_R, CORRIDOR_OUTER_R + 3.8, 72, 2]} />
        <meshStandardMaterial
          map={marbleFloorTex}
          roughness={0.18}
          metalness={0.22}
          envMapIntensity={0.85}
        />
      </mesh>

      {/* Gold Promenade Trim Bands on Walkable Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[CORRIDOR_INNER_R + 0.35, CORRIDOR_INNER_R + 0.48, 72]} />
        <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[CORRIDOR_OUTER_R - 2.35, CORRIDOR_OUTER_R - 2.24, 72]} />
        <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.2} />
      </mesh>

      {/* Click-to-Walk Target Indicator Ring */}
      {walkTarget && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[walkTarget.x, 0.025, walkTarget.z]}>
          <ringGeometry args={[0.26, 0.38, 28]} />
          <meshBasicMaterial color="#fae8c8" transparent opacity={0.85} />
        </mesh>
      )}

      {/* Curved Tempered Glass Atrium Balustrade & Champagne Gold Railings (on current floor) */}
      <mesh position={[0, 0.56, 0]}>
        <cylinderGeometry args={[CORRIDOR_INNER_R + 0.05, CORRIDOR_INNER_R + 0.05, 1.08, 72, 1, true]} />
        <meshPhysicalMaterial
          color="#d8ebff"
          transparent
          opacity={0.22}
          roughness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Top Metallic Champagne Handrail Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 1.12, 0]}>
        <torusGeometry args={[CORRIDOR_INNER_R + 0.06, 0.045, 12, 72]} />
        <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Railing Stanchion Posts */}
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i / 24) * Math.PI * 2
        return (
          <mesh
            key={i}
            position={[Math.sin(a) * (CORRIDOR_INNER_R + 0.06), 0.56, -Math.cos(a) * (CORRIDOR_INNER_R + 0.06)]}
          >
            <cylinderGeometry args={[0.03, 0.03, 1.12, 8]} />
            <meshStandardMaterial color="#c5a059" metalness={0.9} roughness={0.2} />
          </mesh>
        )
      })}

      {/* Outer Rotunda Envelope Wall behind store bays & window dioramas */}
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[CORRIDOR_OUTER_R + 3.8, CORRIDOR_OUTER_R + 3.8, 5.0, 64, 1, true]} />
        <meshStandardMaterial color="#16141a" roughness={0.65} side={THREE.BackSide} />
      </mesh>

      {/* Stacked Sibling Balcony Rings (Below and Above the Current Level!) */}
      {floorOrder.map((code, idx) => {
        if (idx === activeIdx) return null
        const y = getRelY(idx)
        return (
          <group key={code} position={[0, y, 0]}>
            {/* Gallery Slab */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[CORRIDOR_INNER_R, CORRIDOR_OUTER_R + 1.4, 56]} />
              <meshStandardMaterial color="#1d1a21" roughness={0.45} metalness={0.2} side={THREE.DoubleSide} />
            </mesh>
            {/* Luminous Under-Cornice Strip */}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
              <torusGeometry args={[CORRIDOR_INNER_R + 0.08, 0.07, 10, 64]} />
              <meshStandardMaterial
                color="#e6ca85"
                emissive="#d4af37"
                emissiveIntensity={0.65}
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>
            {/* Balcony Railing */}
            <mesh position={[0, 0.52, 0]}>
              <cylinderGeometry args={[CORRIDOR_INNER_R + 0.05, CORRIDOR_INNER_R + 0.05, 1.0, 56, 1, true]} />
              <meshPhysicalMaterial color="#d8e8ff" transparent opacity={0.18} side={THREE.DoubleSide} />
            </mesh>
            {/* Warm Glow Ring Representing Storefronts on Sibling Floors */}
            <mesh position={[0, 2.3, 0]}>
              <cylinderGeometry args={[CORRIDOR_OUTER_R + 0.5, CORRIDOR_OUTER_R + 0.5, 4.4, 48, 1, true]} />
              <meshStandardMaterial
                color="#1c1816"
                emissive="#ffdca8"
                emissiveIntensity={0.12}
                side={THREE.BackSide}
              />
            </mesh>
          </group>
        )
      })}

      {/* Ground Floor Central Atrium Well & Golden Fountain Sculpture (Visible looking down from Level 1–3, or right beside you on G!) */}
      <group position={[0, groundRelY, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
          <circleGeometry args={[CORRIDOR_INNER_R + 0.5, 56]} />
          <meshStandardMaterial color="#181519" roughness={0.25} metalness={0.3} />
        </mesh>
        {/* Illuminated Turquoise/Gold Fountain Basin */}
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[2.8, 3.1, 0.55, 40]} />
          <meshStandardMaterial color="#2a2420" roughness={0.25} metalness={0.4} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.48, 0]}>
          <circleGeometry args={[2.6, 36]} />
          <meshStandardMaterial
            color="#48cae4"
            emissive="#38bdf8"
            emissiveIntensity={0.45}
            roughness={0.08}
            metalness={0.6}
          />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <cylinderGeometry args={[0.18, 0.65, 2.1, 20]} />
          <meshStandardMaterial
            color="#f3e5ab"
            emissive="#d4af37"
            emissiveIntensity={0.45}
            metalness={0.92}
            roughness={0.15}
          />
        </mesh>
      </group>

      {/* Iconic Crystalline Cascade Atrium Chandelier Spanning Levels */}
      <group ref={chandelierRef} position={[0, groundRelY + 2.8, 0]}>
        {Array.from({ length: 16 }).map((_, idx) => {
          const t = idx / 15
          const cy = t * 14.5
          const radius = 0.75 + Math.sin(t * Math.PI * 2.5) * 0.55
          const angle = t * Math.PI * 6
          return (
            <group key={idx} position={[Math.sin(angle) * radius, cy, Math.cos(angle) * radius]}>
              <mesh>
                <octahedronGeometry args={[0.24, 0]} />
                <meshStandardMaterial
                  color="#fff3d1"
                  emissive="#f5d076"
                  emissiveIntensity={1.45}
                  metalness={0.9}
                  roughness={0.1}
                />
              </mesh>
            </group>
          )
        })}
      </group>

      {/* Overhead Architectural Skylight Dome (Always capping the top floor above!) */}
      <group position={[0, skylightY, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[CORRIDOR_INNER_R, CORRIDOR_OUTER_R + 3.9, 64]} />
          <meshStandardMaterial color="#121017" roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[CORRIDOR_INNER_R + 0.1, CORRIDOR_INNER_R + 0.1, 0.8, 48, 1, true]} />
          <meshStandardMaterial color="#c5a059" metalness={0.85} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.65, 0]}>
          <circleGeometry args={[CORRIDOR_INNER_R + 0.2, 48]} />
          <meshStandardMaterial
            color="#fff7e2"
            emissive="#ffebc2"
            emissiveIntensity={0.42}
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Travertine Promenade Benches & Indoor Trees along Walkway */}
      {walkwayBenches.map((b, i) => (
        <group key={i} position={[b.x, 0, b.z]} rotation={[0, b.rotY, 0]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <boxGeometry args={[1.9, 0.46, 0.62]} />
            <meshStandardMaterial color="#d8cfc0" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[1.95, 0.08, 0.66]} />
            <meshStandardMaterial color="#c5a059" metalness={0.88} roughness={0.2} />
          </mesh>
          {b.hasPlanter && (
            <group position={[1.45, 0, 0]}>
              <mesh position={[0, 0.32, 0]}>
                <cylinderGeometry args={[0.42, 0.36, 0.64, 16]} />
                <meshStandardMaterial color="#2a241f" roughness={0.4} metalness={0.25} />
              </mesh>
              <mesh position={[0, 1.1, 0]}>
                <cylinderGeometry args={[0.07, 0.09, 1.1, 10]} />
                <meshStandardMaterial color="#4a3728" roughness={0.8} />
              </mesh>
              <mesh position={[0, 1.85, 0]}>
                <dodecahedronGeometry args={[0.68, 1]} />
                <meshStandardMaterial color="#2d4c34" roughness={0.85} />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* South Panoramic Glass Elevator Core (Interactive Floor Teleporter right behind spawn at Z = +13.6) */}
      <group position={[0, 0, CORRIDOR_OUTER_R - 0.3]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 2.35, 0]}>
          <boxGeometry args={[4.4, 4.7, 1.4]} />
          <meshPhysicalMaterial
            color="#d8ecff"
            transparent
            opacity={0.24}
            roughness={0.08}
            metalness={0.15}
          />
        </mesh>
        <mesh position={[0, 3.9, 0.72]}>
          <boxGeometry args={[4.2, 0.9, 0.12]} />
          <meshStandardMaterial
            map={getStoreFasciaTexture('PANORAMIC ELEVATORS', `LEVEL ${floorId}`, 'LEVELS G – 3 & P1/P2', '#d4af37')}
            emissive="#ffffff"
            emissiveMap={getStoreFasciaTexture('PANORAMIC ELEVATORS', `LEVEL ${floorId}`, 'LEVELS G – 3 & P1/P2', '#d4af37')}
            emissiveIntensity={0.5}
          />
        </mesh>
        {Math.hypot(playerPose.x - 0, playerPose.z - (CORRIDOR_OUTER_R - 2.2)) < 4.8 && (
          <Html position={[0, 2.15, 0.95]} center>
            <div className="bg-[#0b0a10]/95 border border-[#c5a059] rounded-2xl p-2 shadow-2xl flex items-center gap-1.5 backdrop-blur-xl">
              <span className="text-[10px] uppercase tracking-wider text-[#c5a059] font-bold px-1.5">
                Lift:
              </span>
              {(['3', '2', '1', 'G', 'P1', 'P2'] as MallFloorCode[]).map((fl) => (
                <button
                  key={fl}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onSwitchFloor(fl)
                  }}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                    fl === floorId
                      ? 'bg-[#c5a059] text-black'
                      : 'bg-white/10 text-white hover:bg-[#c5a059]/30'
                  }`}
                >
                  {fl === 'G' ? 'G' : fl.startsWith('P') ? fl : `L${fl}`}
                </button>
              ))}
            </div>
          </Html>
        )}
      </group>

      {/* REAL-WORLD STOREFRONTS AROUND THE GALLERY CURVE */}
      {placements.map((placement) => (
        <StorefrontBay3D
          key={placement.store.id}
          placement={placement}
          playerPose={playerPose}
          isSelected={selectedStoreId === placement.store.id}
          onSelect={() => onSelectStore(placement.store)}
          onEnter={() => onEnterStore(placement.store)}
          wasDragRef={wasDragRef}
        />
      ))}
    </group>
  )
}

function StorefrontBay3D({
  placement,
  playerPose,
  isSelected,
  onSelect,
  onEnter,
  wasDragRef,
}: {
  placement: StoreBayPlacement
  playerPose: { x: number; z: number; yaw: number }
  isSelected: boolean
  onSelect: () => void
  onEnter: () => void
  wasDragRef: React.MutableRefObject<boolean>
}) {
  const { store, x, z, rotY, portalX, portalZ } = placement
  const [hovered, setHovered] = useState(false)

  const theme = useMemo(
    () => getCategoryInteriorTemplate(store.category, store.id, store.image),
    [store.category, store.id, store.image]
  )
  const fasciaTex = useMemo(
    () => getStoreFasciaTexture(store.name, store.shopNumber, store.category, theme.accentHex),
    [store.name, store.shopNumber, store.category, theme.accentHex]
  )

  const interiorTex = useLocalTexture(theme.defaultInteriorImage || VERIFIED_LOCAL_ASSETS.atriumPanorama)
  const distToDoor = Math.hypot(playerPose.x - portalX, playerPose.z - portalZ)
  const showDoorPrompt = hovered || isSelected || distToDoor < 5.6

  return (
    <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
      {/* Flanking Travertine & Champagne Brass Columns */}
      <mesh position={[-3.75, 2.25, 0.1]}>
        <boxGeometry args={[0.55, 4.5, 0.55]} />
        <meshStandardMaterial color="#25201c" roughness={0.38} metalness={0.25} />
      </mesh>
      <mesh position={[3.75, 2.25, 0.1]}>
        <boxGeometry args={[0.55, 4.5, 0.55]} />
        <meshStandardMaterial color="#25201c" roughness={0.38} metalness={0.25} />
      </mesh>

      {/* Recessed Illuminated Boutique Interior Diorama Visible Through Storefront Glass */}
      <group position={[0, 0, -1.65]}>
        {/* Interior Back Diorama Wall showing Real Store Theme Visuals */}
        <mesh position={[0, 1.85, -1.2]}>
          <planeGeometry args={[7.1, 3.6]} />
          <meshStandardMaterial
            map={interiorTex}
            color={interiorTex ? '#ffffff' : '#26201a'}
            emissive="#ffffff"
            emissiveMap={interiorTex}
            emissiveIntensity={interiorTex ? 0.42 : 0.05}
            roughness={0.3}
          />
        </mesh>
        {/* Warm Interior Boutique Flooring visible through window */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.4]}>
          <planeGeometry args={[7.1, 3.4]} />
          <meshStandardMaterial color="#1a1715" roughness={0.22} metalness={0.3} />
        </mesh>
        {/* Warm Window Display Plinths visible inside left & right glass */}
        {[-2.35, 2.35].map((wx) => (
          <group key={wx} position={[wx, 0, 0.55]}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.45, 0.5, 0.9, 20]} />
              <meshStandardMaterial color="#14131a" roughness={0.25} metalness={0.5} />
            </mesh>
            <mesh position={[0, 0.94, 0]}>
              <cylinderGeometry args={[0.48, 0.48, 0.06, 20]} />
              <meshStandardMaterial
                color={theme.accentHex}
                emissive={theme.accentHex}
                emissiveIntensity={0.45}
                metalness={0.9}
              />
            </mesh>
            <mesh position={[0, 1.38, 0]}>
              <boxGeometry args={[0.42, 0.62, 0.42]} />
              <meshStandardMaterial color={theme.accentHex} metalness={0.75} roughness={0.2} />
            </mesh>
          </group>
        ))}
        {/* Interior Ceiling Glow */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.35, 0.2]}>
          <planeGeometry args={[6.6, 2.8]} />
          <meshStandardMaterial
            color="#fff0d4"
            emissive="#ffe0a3"
            emissiveIntensity={0.55}
          />
        </mesh>
      </group>

      {/* Left & Right Floor-to-Ceiling Display Glass Panes */}
      <mesh position={[-2.32, 1.55, 0.05]}>
        <boxGeometry args={[2.35, 3.1, 0.07]} />
        <meshPhysicalMaterial
          color="#d8ecff"
          transparent
          opacity={0.24}
          roughness={0.05}
          metalness={0.1}
        />
      </mesh>
      <mesh position={[2.32, 1.55, 0.05]}>
        <boxGeometry args={[2.35, 3.1, 0.07]} />
        <meshPhysicalMaterial
          color="#d8ecff"
          transparent
          opacity={0.24}
          roughness={0.05}
          metalness={0.1}
        />
      </mesh>

      {/* Open Center Doorway Brushed Gold Portal Frame */}
      <mesh position={[-1.12, 1.55, 0.08]}>
        <boxGeometry args={[0.1, 3.1, 0.14]} />
        <meshStandardMaterial color={theme.accentHex} metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[1.12, 1.55, 0.08]}>
        <boxGeometry args={[0.1, 3.1, 0.14]} />
        <meshStandardMaterial color={theme.accentHex} metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0, 3.08, 0.08]}>
        <boxGeometry args={[2.34, 0.1, 0.14]} />
        <meshStandardMaterial color={theme.accentHex} metalness={0.92} roughness={0.18} />
      </mesh>

      {/* Illuminated Architectural Fascia Sign Above Storefront */}
      <mesh
        position={[0, 3.85, 0.18]}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
        onClick={(e) => {
          if (wasDragRef.current) return
          e.stopPropagation()
          onSelect()
        }}
      >
        <planeGeometry args={[6.8, 1.38]} />
        <meshStandardMaterial
          map={fasciaTex}
          emissive="#ffffff"
          emissiveMap={fasciaTex}
          emissiveIntensity={hovered || isSelected ? 0.85 : 0.6}
          roughness={0.22}
        />
      </mesh>

      {/* Interactive Walk-In Threshold Pad & Clickable Entrance Hitbox */}
      <mesh
        position={[0, 1.45, 0.16]}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
        onClick={(e) => {
          if (wasDragRef.current) return
          e.stopPropagation()
          onEnter()
        }}
      >
        <planeGeometry args={[2.1, 2.9]} />
        <meshBasicMaterial
          color={theme.accentHex}
          transparent
          opacity={hovered ? 0.18 : 0.06}
        />
      </mesh>

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 1.35]}
        onPointerOver={() => {
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
        onClick={(e) => {
          if (wasDragRef.current) return
          e.stopPropagation()
          onEnter()
        }}
      >
        <planeGeometry args={[2.4, 1.35]} />
        <meshStandardMaterial
          color={theme.accentHex}
          emissive={theme.accentHex}
          emissiveIntensity={hovered || isSelected ? 0.78 : 0.35}
          transparent
          opacity={0.45}
        />
      </mesh>

      {/* Floating Eye-Level Enter Prompt when Approaching or Highlighted */}
      {showDoorPrompt && (
        <Html position={[0, 2.25, 0.55]} center>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onEnter()
            }}
            className="px-3.5 py-1.5 rounded-full bg-[#0a090e]/95 border border-[#d4af37] text-[#fae8c8] text-[11px] font-semibold tracking-wide shadow-[0_8px_28px_rgba(0,0,0,0.9)] whitespace-nowrap hover:bg-[#d4af37] hover:text-black transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span>Enter {store.name}</span>
            <span className="text-[#d4af37]">→</span>
          </button>
        </Html>
      )}
    </group>
  )
}

function BasementConcourse3D({
  floorId,
  placements,
  playerPose,
  selectedStoreId,
  walkTarget,
  onFloorClick,
  onSelectStore,
  onEnterStore,
  onSwitchFloor,
  wasDragRef,
}: Omit<WalkableFloorCorridor3DProps, 'allStores' | 'reducedMotion'>) {
  const isP1 = floorId === 'P1'
  const garageTex = useMemo(() => getMarbleFloorTexture('garage'), [])
  const accent = isP1 ? '#38bdf8' : '#818cf8'

  return (
    <group>
      <ambientLight intensity={0.65} color="#eef6ff" />
      <hemisphereLight args={['#e0f2fe', '#090b12', 0.6]} />
      <pointLight position={[-8, 3.3, 0]} intensity={16} distance={22} decay={1.5} color={accent} />
      <pointLight position={[8, 3.3, 0]} intensity={16} distance={22} decay={1.5} color={accent} />
      <pointLight position={[0, 3.4, -5]} intensity={16} distance={20} decay={1.5} color="#fff4db" />

      {/* Epoxy Garage Floor (Clickable to walk) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -1.2]}
        onClick={(e) => {
          if (wasDragRef.current) return
          e.stopPropagation()
          onFloorClick(e.point.x, e.point.z)
        }}
      >
        <planeGeometry args={[34, 28]} />
        <meshStandardMaterial map={garageTex} roughness={0.22} metalness={0.35} />
      </mesh>

      {walkTarget && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[walkTarget.x, 0.025, walkTarget.z]}>
          <ringGeometry args={[0.26, 0.38, 28]} />
          <meshBasicMaterial color={accent} transparent opacity={0.85} />
        </mesh>
      )}

      {/* Concrete Coffered Garage Ceiling with LED Light Strips */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.85, -1.2]}>
        <planeGeometry args={[34, 28]} />
        <meshStandardMaterial color="#0e1017" roughness={0.7} />
      </mesh>
      {[-6, 0, 6].map((zLine) => (
        <mesh key={zLine} position={[0, 3.82, zLine]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[28, 0.25]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.1} />
        </mesh>
      ))}

      {/* Back & Side Perimeter Concrete Walls (with clearance behind recessed bays) */}
      <mesh position={[0, 1.9, -13.9]}>
        <boxGeometry args={[34, 3.85, 0.4]} />
        <meshStandardMaterial color="#12151f" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.9, 11.5]}>
        <boxGeometry args={[34, 3.85, 0.4]} />
        <meshStandardMaterial color="#12151f" roughness={0.6} />
      </mesh>
      <mesh position={[-16.5, 1.9, -1.2]}>
        <boxGeometry args={[0.4, 3.85, 28]} />
        <meshStandardMaterial color="#12151f" roughness={0.6} />
      </mesh>
      <mesh position={[16.5, 1.9, -1.2]}>
        <boxGeometry args={[0.4, 3.85, 28]} />
        <meshStandardMaterial color="#12151f" roughness={0.6} />
      </mesh>

      {/* Painted Luxury EV / Valet Parking Bays along West/East Side Lanes */}
      {[-12.2, 12.2].map((bx, sideIdx) => (
        <group key={bx} position={[bx, 0, -1]}>
          {[-4.2, 0.5, 5.2].map((bz, idx) => (
            <group key={bz} position={[0, 0, bz]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
                <planeGeometry args={[4.4, 2.5]} />
                <meshStandardMaterial color="#171b26" roughness={0.4} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1.25]}>
                <planeGeometry args={[4.4, 0.07]} />
                <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.65} />
              </mesh>
              {/* Stylized Luxury EV Sedan Silhouette in alternate bays */}
              {(idx + sideIdx) % 2 === 0 && (
                <group position={[0, 0.52, 0]}>
                  <mesh castShadow>
                    <boxGeometry args={[3.4, 0.65, 1.65]} />
                    <meshStandardMaterial color="#191b22" metalness={0.85} roughness={0.18} />
                  </mesh>
                  <mesh position={[0.15, 0.48, 0]}>
                    <boxGeometry args={[1.9, 0.42, 1.45]} />
                    <meshPhysicalMaterial color="#0b0d14" roughness={0.08} metalness={0.4} />
                  </mesh>
                  {/* Headlight lightbar */}
                  <mesh position={[sideIdx === 0 ? 1.71 : -1.71, 0.08, 0]}>
                    <boxGeometry args={[0.04, 0.08, 1.4]} />
                    <meshStandardMaterial color="#ffffff" emissive={accent} emissiveIntensity={1.6} />
                  </mesh>
                </group>
              )}
              {/* 250kW EV Charger Totem (P1) or Climate Vault Column (P2) */}
              <mesh position={[sideIdx === 0 ? -2.4 : 2.4, 1.0, 0]}>
                <boxGeometry args={[0.35, 2.0, 0.45]} />
                <meshStandardMaterial color="#202534" metalness={0.7} roughness={0.25} />
              </mesh>
              <mesh position={[sideIdx === 0 ? -2.21 : 2.21, 1.35, 0]}>
                <boxGeometry args={[0.04, 0.6, 0.25]} />
                <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.1} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Elevator Core back up to Mall Levels at South Wall */}
      <group position={[0, 0, 10.6]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 1.9, 0]}>
          <boxGeometry args={[4.4, 3.8, 0.8]} />
          <meshPhysicalMaterial color="#cbe6ff" transparent opacity={0.22} roughness={0.1} />
        </mesh>
        {Math.hypot(playerPose.x - 0, playerPose.z - 8.5) < 4.5 && (
          <Html position={[0, 2.0, 0.75]} center>
            <div className="bg-[#0a0b12]/95 border border-[#c5a059] rounded-2xl p-2 shadow-2xl flex items-center gap-1.5 backdrop-blur-xl">
              <span className="text-[10px] uppercase tracking-wider text-[#c5a059] font-bold px-1">
                Elevator Up:
              </span>
              {(['G', '1', '2', '3', 'P1', 'P2'] as MallFloorCode[]).map((fl) => (
                <button
                  key={fl}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onSwitchFloor(fl)
                  }}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                    fl === floorId
                      ? 'bg-[#c5a059] text-black'
                      : 'bg-white/10 text-white hover:bg-[#c5a059]/30'
                  }`}
                >
                  {fl === 'G' ? 'G' : fl.startsWith('P') ? fl : `L${fl}`}
                </button>
              ))}
            </div>
          </Html>
        )}
      </group>

      {/* Basement Facility Service Portals along North Wall */}
      {placements.map((placement) => (
        <StorefrontBay3D
          key={placement.store.id}
          placement={placement}
          playerPose={playerPose}
          isSelected={selectedStoreId === placement.store.id}
          onSelect={() => onSelectStore(placement.store)}
          onEnter={() => onEnterStore(placement.store)}
          wasDragRef={wasDragRef}
        />
      ))}
    </group>
  )
}
