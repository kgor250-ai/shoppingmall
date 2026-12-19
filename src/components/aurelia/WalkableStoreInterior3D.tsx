'use client'

import React, { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { Html } from '@react-three/drei'
import { Store3DData } from '@/data/mall3dData'
import { InspectableCatalogItem } from '@/data/mallCanonical'
import { InteriorThemeConfig } from '@/lib/assets'
import {
  getMarbleFloorTexture,
  getPlacardTexture,
  getStoreFasciaTexture,
  useSafeTextureUrl,
} from '@/lib/mall3dTextures'
import { formatINR } from '@/lib/currency'

function useSafeLoadedTexture(url: string): THREE.Texture | null {
  const [tex, setTex] = useState<THREE.Texture | null>(null)

  useEffect(() => {
    let mounted = true
    const loader = new THREE.TextureLoader()
    loader.load(
      url,
      (loaded) => {
        if (!mounted) {
          loaded.dispose()
          return
        }
        loaded.colorSpace = THREE.SRGBColorSpace
        loaded.anisotropy = 4
        setTex(loaded)
      },
      undefined,
      () => {
        if (mounted) setTex(null)
      }
    )
    return () => {
      mounted = false
    }
  }, [url])

  return tex
}

export interface ProductStationLayout {
  item: InspectableCatalogItem
  x: number
  z: number
  rotY: number
}

export const INTERIOR_STATION_SLOTS: Array<{ x: number; z: number; rotY: number }> = [
  { x: -3.9, z: 1.8, rotY: Math.PI / 5 },
  { x: 3.9, z: 1.8, rotY: -Math.PI / 5 },
  { x: -3.9, z: -1.1, rotY: Math.PI / 4 },
  { x: 3.9, z: -1.1, rotY: -Math.PI / 4 },
  { x: -3.7, z: -3.9, rotY: Math.PI / 6 },
  { x: 3.7, z: -3.9, rotY: -Math.PI / 6 },
  { x: -1.5, z: -4.4, rotY: 0 },
  { x: 1.5, z: -4.4, rotY: 0 },
]

export function getStoreInteriorStations(
  items: InspectableCatalogItem[]
): ProductStationLayout[] {
  return items.slice(0, INTERIOR_STATION_SLOTS.length).map((item, idx) => ({
    item,
    ...INTERIOR_STATION_SLOTS[idx],
  }))
}

interface WalkableStoreInterior3DProps {
  store: Store3DData
  items: InspectableCatalogItem[]
  theme: InteriorThemeConfig
  interiorImageUrl: string
  playerPose: { x: number; z: number; yaw: number }
  selectedStationId: string | null
  onFloorClick: (x: number, z: number) => void
  onInspectItem: (item: InspectableCatalogItem) => void
  onExitToCorridor: () => void
  wasDragRef: React.MutableRefObject<boolean>
}

export function WalkableStoreInterior3D({
  store,
  items,
  theme,
  interiorImageUrl,
  playerPose,
  selectedStationId,
  onFloorClick,
  onInspectItem,
  onExitToCorridor,
  wasDragRef,
}: WalkableStoreInterior3DProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [hoveredExit, setHoveredExit] = useState(false)

  const floorVariant = useMemo(() => {
    if (theme.kind === 'ELECTRONICS' || theme.kind === 'GAMING') return 'slate'
    if (theme.kind === 'PARKING' || theme.kind === 'LUGGAGE') return 'garage'
    if (theme.kind === 'JEWELLERY' || theme.kind === 'CINEMA') return 'obsidian'
    return 'cream'
  }, [theme.kind])

  const floorTex = useMemo(() => getMarbleFloorTexture(floorVariant), [floorVariant])
  const fasciaTex = useMemo(
    () => getStoreFasciaTexture(store.name, store.shopNumber, store.category, theme.accentHex),
    [store.name, store.shopNumber, store.category, theme.accentHex]
  )

  const muralPath = useSafeTextureUrl(interiorImageUrl, theme.defaultInteriorImage)
  const muralTex = useSafeLoadedTexture(muralPath)

  const stations = useMemo(() => getStoreInteriorStations(items), [items])

  const exitDistance = Math.hypot(playerPose.x - 0, playerPose.z - 6.75)
  const showExitPrompt = hoveredExit || exitDistance < 2.6

  const wallColor = useMemo(() => {
    switch (theme.kind) {
      case 'FASHION':
      case 'FOOTWEAR':
        return '#1b1815'
      case 'ELECTRONICS':
        return '#141821'
      case 'DINING':
        return '#1d1510'
      case 'CINEMA':
        return '#170f19'
      case 'GAMING':
        return '#131024'
      case 'PARKING':
      case 'LUGGAGE':
        return '#131720'
      default:
        return '#16141a'
    }
  }, [theme.kind])

  return (
    <group>
      {/* Warm boutique interior lighting */}
      <ambientLight intensity={0.68} color="#fff7eb" />
      <hemisphereLight args={['#fff5e4', '#16131a', 0.55]} />
      <pointLight position={[0, 4.1, 1.5]} intensity={18} distance={18} decay={1.6} color="#fff1dc" />
      <pointLight position={[0, 4.0, -4.5]} intensity={20} distance={16} decay={1.5} color={theme.accentHex} />
      <pointLight position={[-4.5, 3.6, -1]} intensity={10} distance={12} decay={1.7} color="#ffe8cc" />
      <pointLight position={[4.5, 3.6, -1]} intensity={10} distance={12} decay={1.7} color="#ffe8cc" />

      {/* Walkable Polished Marble / Slate Floor (Click anywhere to walk there) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onClick={(e) => {
          if (wasDragRef.current) return
          e.stopPropagation()
          onFloorClick(e.point.x, e.point.z)
        }}
      >
        <planeGeometry args={[16.2, 15.6]} />
        <meshStandardMaterial
          map={floorTex}
          roughness={0.2}
          metalness={0.22}
          envMapIntensity={0.85}
        />
      </mesh>

      {/* Center aisle plush runner or inlaid brass trim */}
      {theme.kind === 'CINEMA' || theme.kind === 'FASHION' || theme.kind === 'JEWELLERY' ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0.6]}>
          <planeGeometry args={[2.5, 11.4]} />
          <meshStandardMaterial
            color={theme.kind === 'CINEMA' ? '#4a1220' : '#1b1712'}
            roughness={0.75}
            metalness={0.1}
          />
        </mesh>
      ) : null}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.3, 0.012, 0.6]}>
        <planeGeometry args={[0.04, 11.4]} />
        <meshStandardMaterial color={theme.accentHex} metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.3, 0.012, 0.6]}>
        <planeGeometry args={[0.04, 11.4]} />
        <meshStandardMaterial color={theme.accentHex} metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Coffered Luxury Ceiling + Illuminated Recessed Skylight */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.65, 0]}>
        <planeGeometry args={[16.2, 15.6]} />
        <meshStandardMaterial color="#0e0d12" roughness={0.6} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.62, -0.5]}>
        <planeGeometry args={[7.2, 8.6]} />
        <meshStandardMaterial
          color="#fff4de"
          emissive="#ffe4b5"
          emissiveIntensity={0.48}
          roughness={0.2}
        />
      </mesh>

      {/* Back Wall + Illuminated Brand Marquee + High-Res Store Editorial Mural */}
      <mesh position={[0, 2.35, -7.5]} receiveShadow>
        <boxGeometry args={[16.2, 4.7, 0.35]} />
        <meshStandardMaterial color={wallColor} roughness={0.48} metalness={0.18} />
      </mesh>

      {/* Brand Fascia Sign on Back Feature Wall */}
      <mesh position={[0, 3.65, -7.28]}>
        <planeGeometry args={[7.4, 1.45]} />
        <meshStandardMaterial
          map={fasciaTex}
          emissive="#ffffff"
          emissiveMap={fasciaTex}
          emissiveIntensity={0.55}
          roughness={0.25}
        />
      </mesh>

      {/* Backlit Editorial Lookbook / Interior Visual Backdrop */}
      <group position={[0, 1.55, -7.28]}>
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[6.9, 2.45, 0.08]} />
          <meshStandardMaterial color={theme.accentHex} metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[6.65, 2.25]} />
          <meshStandardMaterial
            map={muralTex}
            color={muralTex ? '#ffffff' : '#241e1a'}
            emissive="#ffffff"
            emissiveMap={muralTex}
            emissiveIntensity={muralTex ? 0.32 : 0}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Left & Right Boutique Walls with Architectural Fluted Gold Columns */}
      <mesh position={[-7.8, 2.35, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[15.6, 4.7, 0.35]} />
        <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.15} />
      </mesh>
      <mesh position={[7.8, 2.35, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[15.6, 4.7, 0.35]} />
        <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.15} />
      </mesh>

      {[-5.2, -1.8, 1.6, 5.0].map((zPos) => (
        <React.Fragment key={zPos}>
          <mesh position={[-7.55, 2.35, zPos]}>
            <boxGeometry args={[0.18, 4.6, 0.28]} />
            <meshStandardMaterial color="#2a241d" roughness={0.35} metalness={0.35} />
          </mesh>
          <mesh position={[-7.45, 2.35, zPos]}>
            <boxGeometry args={[0.04, 4.5, 0.04]} />
            <meshStandardMaterial
              color={theme.accentHex}
              emissive={theme.accentHex}
              emissiveIntensity={0.45}
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[7.55, 2.35, zPos]}>
            <boxGeometry args={[0.18, 4.6, 0.28]} />
            <meshStandardMaterial color="#2a241d" roughness={0.35} metalness={0.35} />
          </mesh>
          <mesh position={[7.45, 2.35, zPos]}>
            <boxGeometry args={[0.04, 4.5, 0.04]} />
            <meshStandardMaterial
              color={theme.accentHex}
              emissive={theme.accentHex}
              emissiveIntensity={0.45}
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* Front Glass Wall & Walk-Out Exit Portal (Behind Spawn at Z = +7.4) */}
      <group position={[0, 0, 7.45]}>
        {/* Left & Right Tempered Glass Window Wings */}
        <mesh position={[-4.8, 2.35, 0]}>
          <boxGeometry args={[6.0, 4.6, 0.08]} />
          <meshPhysicalMaterial
            color="#d8e8f8"
            transparent
            opacity={0.22}
            roughness={0.08}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[4.8, 2.35, 0]}>
          <boxGeometry args={[6.0, 4.6, 0.08]} />
          <meshPhysicalMaterial
            color="#d8e8f8"
            transparent
            opacity={0.22}
            roughness={0.08}
            metalness={0.1}
          />
        </mesh>
        {/* Top Transom */}
        <mesh position={[0, 4.05, 0]}>
          <boxGeometry args={[3.6, 1.3, 0.14]} />
          <meshStandardMaterial color="#181512" metalness={0.5} roughness={0.35} />
        </mesh>
        {/* Brass Doorway Frame */}
        <mesh position={[-1.82, 1.85, 0]}>
          <boxGeometry args={[0.14, 3.7, 0.2]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[1.82, 1.85, 0]}>
          <boxGeometry args={[0.14, 3.7, 0.2]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 3.65, 0]}>
          <boxGeometry args={[3.78, 0.14, 0.2]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Exit Welcome Threshold Pad (Walk over OR click to return to mall corridor) */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.025, -0.55]}
          onPointerOver={() => {
            setHoveredExit(true)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            setHoveredExit(false)
            document.body.style.cursor = 'auto'
          }}
          onClick={(e) => {
            if (wasDragRef.current) return
            e.stopPropagation()
            onExitToCorridor()
          }}
        >
          <planeGeometry args={[3.2, 1.4]} />
          <meshStandardMaterial
            color="#c5a059"
            emissive="#c5a059"
            emissiveIntensity={hoveredExit ? 0.75 : 0.35}
            transparent
            opacity={0.45}
          />
        </mesh>

        {showExitPrompt && (
          <Html position={[0, 2.25, -0.4]} center>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onExitToCorridor()
              }}
              className="px-3.5 py-1.5 rounded-full bg-[#0a0a0f]/95 border border-[#d4af37] text-[#fae8c8] text-[11px] font-semibold uppercase tracking-wider shadow-xl whitespace-nowrap hover:bg-[#d4af37] hover:text-black transition-colors cursor-pointer"
            >
              ← Step Out to Mall Corridor
            </button>
          </Html>
        )}
      </group>

      {/* Category-Specific Perimeter Architectural Fixtures */}
      <CategoryInteriorFixtures kind={theme.kind} accentHex={theme.accentHex} />

      {/* Interactive Product / Service Showcase Pedestals */}
      {stations.map(({ item, x, z, rotY }) => {
        const dist = Math.hypot(playerPose.x - x, playerPose.z - z)
        const isHighlighted =
          hoveredId === item.id || selectedStationId === item.id || dist < 2.65
        const priceLabel =
          item.price > 0 ? formatINR(item.price) : item.availability || 'Included Access'
        const placardTex = getPlacardTexture(
          item.name,
          item.subCategory || item.category,
          priceLabel,
          theme.accentHex
        )

        return (
          <group key={item.id} position={[x, 0, z]} rotation={[0, rotY, 0]}>
            {/* Sculpted Dark Marble Plinth */}
            <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.35, 0.96, 1.05]} />
              <meshStandardMaterial color="#17151c" roughness={0.25} metalness={0.45} />
            </mesh>

            {/* Champagne-Gold Rim Collar */}
            <mesh position={[0, 0.98, 0]}>
              <boxGeometry args={[1.4, 0.05, 1.1]} />
              <meshStandardMaterial
                color={theme.accentHex}
                emissive={theme.accentHex}
                emissiveIntensity={isHighlighted ? 0.85 : 0.25}
                metalness={0.92}
                roughness={0.18}
              />
            </mesh>

            {/* Tempered Display Vitrine Case */}
            <mesh position={[0, 1.42, 0]}>
              <boxGeometry args={[1.18, 0.82, 0.86]} />
              <meshPhysicalMaterial
                color="#f4f8ff"
                transparent
                opacity={0.2}
                roughness={0.05}
                metalness={0.1}
              />
            </mesh>

            {/* Eye-Friendly Display Showcase Screen Inside Vitrine */}
            <mesh
              position={[0, 1.42, 0.02]}
              onPointerOver={(e) => {
                e.stopPropagation()
                setHoveredId(item.id)
                document.body.style.cursor = 'pointer'
              }}
              onPointerOut={() => {
                setHoveredId(null)
                document.body.style.cursor = 'auto'
              }}
              onClick={(e) => {
                if (wasDragRef.current) return
                e.stopPropagation()
                onInspectItem(item)
              }}
            >
              <planeGeometry args={[1.06, 0.66]} />
              <meshStandardMaterial
                map={placardTex}
                emissive="#ffffff"
                emissiveMap={placardTex}
                emissiveIntensity={isHighlighted ? 0.8 : 0.45}
                roughness={0.2}
              />
            </mesh>

            {/* Warm Halo Ring on Floor */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
              <ringGeometry args={[0.88, 0.98, 32]} />
              <meshBasicMaterial
                color={theme.accentHex}
                transparent
                opacity={isHighlighted ? 0.78 : 0.18}
              />
            </mesh>

            {/* Floating Inspect Pill when Near or Hovered */}
            {isHighlighted && (
              <Html position={[0, 2.18, 0]} center>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onInspectItem(item)
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-[#0a090e]/95 border border-[#d4af37] text-[#fae8c8] text-[11px] font-semibold tracking-wide shadow-[0_6px_25px_rgba(0,0,0,0.85)] whitespace-nowrap hover:bg-[#d4af37] hover:text-black transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span className="max-w-[170px] truncate">{item.name}</span>
                  <span className="text-[#d4af37] font-bold">· {priceLabel}</span>
                </button>
              </Html>
            )}
          </group>
        )
      })}
    </group>
  )
}

function CategoryInteriorFixtures({
  kind,
  accentHex,
}: {
  kind: InteriorThemeConfig['kind']
  accentHex: string
}) {
  if (kind === 'FASHION' || kind === 'FOOTWEAR') {
    return (
      <group>
        {/* Left & Right Illuminated Brass Couture Garment Racks */}
        {[-6.55, 6.55].map((wallX) => (
          <group key={wallX} position={[wallX, 0, -0.8]}>
            <mesh position={[0, 1.95, 0]}>
              <boxGeometry args={[0.12, 0.06, 6.8]} />
              <meshStandardMaterial color={accentHex} metalness={0.9} roughness={0.18} />
            </mesh>
            {[-3.2, 3.2].map((pz) => (
              <mesh key={pz} position={[0, 1.0, pz]}>
                <cylinderGeometry args={[0.04, 0.04, 2.0, 12]} />
                <meshStandardMaterial color={accentHex} metalness={0.9} roughness={0.2} />
              </mesh>
            ))}
            {/* Tailored draped silhouettes on rail */}
            {[-2.2, -1.3, -0.4, 0.5, 1.4, 2.3].map((gz, i) => (
              <mesh key={gz} position={[0, 1.32, gz]} castShadow>
                <boxGeometry args={[0.38, 1.08, 0.48]} />
                <meshStandardMaterial
                  color={i % 3 === 0 ? '#18181f' : i % 3 === 1 ? '#e8dfd1' : '#43382c'}
                  roughness={0.7}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* Central Champagne Velvet Ottoman Bench */}
        <group position={[0, 0, -0.4]}>
          <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.05, 1.1, 0.48, 32]} />
            <meshStandardMaterial color="#2c241d" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[1.14, 1.14, 0.08, 32]} />
            <meshStandardMaterial color={accentHex} metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      </group>
    )
  }

  if (kind === 'ELECTRONICS') {
    return (
      <group>
        {/* Minimalist Anodized Demo Islands along outer walls */}
        {[-6.2, 6.2].map((xPos) => (
          <group key={xPos} position={[xPos, 0, -0.5]}>
            <mesh position={[0, 0.52, 0]} castShadow>
              <boxGeometry args={[1.15, 0.92, 6.2]} />
              <meshStandardMaterial color="#2b2622" roughness={0.38} metalness={0.2} />
            </mesh>
            {[-2.0, 0, 2.0].map((dz) => (
              <mesh key={dz} position={[0, 1.02, dz]} rotation={[-0.18, xPos < 0 ? 0.35 : -0.35, 0]}>
                <boxGeometry args={[0.38, 0.03, 0.56]} />
                <meshStandardMaterial
                  color="#101828"
                  emissive="#60a5fa"
                  emissiveIntensity={0.45}
                  metalness={0.85}
                  roughness={0.1}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    )
  }

  if (kind === 'DINING') {
    return (
      <group>
        {/* Left Espresso Chef Counter Bar */}
        <group position={[-6.1, 0, -1.2]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[1.3, 1.1, 7.2]} />
            <meshStandardMaterial color="#261b14" roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.13, 0]}>
            <boxGeometry args={[1.45, 0.08, 7.3]} />
            <meshStandardMaterial color="#ebe2d5" roughness={0.2} />
          </mesh>
        </group>

        {/* Right Bistro Marble Dining Tables + Warm Candle Glows */}
        {[-2.2, 1.4].map((tz) => (
          <group key={tz} position={[6.0, 0, tz]}>
            <mesh position={[0, 0.4, 0]}>
              <cylinderGeometry args={[0.08, 0.25, 0.78, 16]} />
              <meshStandardMaterial color={accentHex} metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.8, 0]}>
              <cylinderGeometry args={[0.85, 0.85, 0.06, 28]} />
              <meshStandardMaterial color="#e6dcd0" roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.96, 0]}>
              <cylinderGeometry args={[0.08, 0.1, 0.24, 16]} />
              <meshStandardMaterial
                color="#fff3d1"
                emissive="#fbbf24"
                emissiveIntensity={1.5}
              />
            </mesh>
          </group>
        ))}
      </group>
    )
  }

  if (kind === 'PARKING' || kind === 'LUGGAGE') {
    return (
      <group>
        {/* Executive Valet Reception Counter or Vault Lockers */}
        <group position={[-6.0, 0, -1.0]}>
          <mesh position={[0, 1.25, 0]} castShadow>
            <boxGeometry args={[1.2, 2.5, 7.4]} />
            <meshStandardMaterial color="#181c26" metalness={0.65} roughness={0.3} />
          </mesh>
          {[-2.4, -0.8, 0.8, 2.4].map((lz) => (
            <mesh key={lz} position={[0.64, 1.35, lz]}>
              <boxGeometry args={[0.04, 1.85, 1.35]} />
              <meshStandardMaterial color={accentHex} metalness={0.85} roughness={0.22} />
            </mesh>
          ))}
        </group>
      </group>
    )
  }

  // Default Beauty / Jewellery / Cinema / Gaming halo vitrine mirrors along walls
  return (
    <group>
      {[-6.6, 6.6].map((wx) => (
        <group key={wx} position={[wx, 1.75, -0.8]}>
          {[-2.6, 0, 2.6].map((pz) => (
            <mesh key={pz} position={[0, 0, pz]} rotation={[0, wx < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
              <torusGeometry args={[0.72, 0.045, 14, 40]} />
              <meshStandardMaterial
                color={accentHex}
                emissive={accentHex}
                emissiveIntensity={0.6}
                metalness={0.9}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}
