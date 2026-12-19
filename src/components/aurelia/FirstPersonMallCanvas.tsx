'use client'

import React from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Store3DData } from '@/data/mall3dData'
import { InspectableCatalogItem, MallFloorCode } from '@/data/mallCanonical'
import { InteriorThemeConfig } from '@/lib/assets'
import {
  ExternalMoveInput,
  FirstPersonRig,
  PortalTrigger,
  SpawnPose,
  WalkBounds,
} from './FirstPersonRig'
import { StoreBayPlacement, WalkableFloorCorridor3D } from './WalkableFloorCorridor3D'
import { WalkableStoreInterior3D } from './WalkableStoreInterior3D'

export interface FirstPersonMallCanvasProps {
  floorId: MallFloorCode
  enteredStore: Store3DData | null
  placements: StoreBayPlacement[]
  allStores: Store3DData[]
  spawnPose: SpawnPose
  bounds: WalkBounds
  walkTarget: { x: number; z: number } | null
  onClearWalkTarget: () => void
  onFloorClick: (x: number, z: number) => void
  playerPose: { x: number; z: number; yaw: number }
  onPoseUpdate: (pose: { x: number; z: number; yaw: number }) => void
  portals: PortalTrigger[]
  onEnterPortal: (portalId: string) => void
  onInteractNearest: () => void
  externalInputRef: React.MutableRefObject<ExternalMoveInput>
  wasDragRef: React.MutableRefObject<boolean>
  selectedStoreId: string | null
  onSelectStore: (store: Store3DData) => void
  onEnterStore: (store: Store3DData) => void
  onSwitchFloor: (floor: MallFloorCode) => void
  // Interior-specific props
  storeItems: InspectableCatalogItem[]
  storeTheme: InteriorThemeConfig | null
  storeInteriorImage: string
  selectedStationId: string | null
  onInspectItem: (item: InspectableCatalogItem) => void
  onExitToCorridor: () => void
  // Controls state
  controlsDisabled: boolean
  reducedMotion: boolean
  pointerLockRequested: boolean
  onPointerLockChange: (locked: boolean) => void
}

export default function FirstPersonMallCanvas({
  floorId,
  enteredStore,
  placements,
  allStores,
  spawnPose,
  bounds,
  walkTarget,
  onClearWalkTarget,
  onFloorClick,
  playerPose,
  onPoseUpdate,
  portals,
  onEnterPortal,
  onInteractNearest,
  externalInputRef,
  wasDragRef,
  selectedStoreId,
  onSelectStore,
  onEnterStore,
  onSwitchFloor,
  storeItems,
  storeTheme,
  storeInteriorImage,
  selectedStationId,
  onInspectItem,
  onExitToCorridor,
  controlsDisabled,
  reducedMotion,
  pointerLockRequested,
  onPointerLockChange,
}: FirstPersonMallCanvasProps) {
  return (
    <Canvas
      camera={{ fov: 62, near: 0.1, far: 160, position: [spawnPose.x, 1.68, spawnPose.z] }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      className="w-full h-full block"
    >
      <color attach="background" args={[floorId === 'P1' || floorId === 'P2' ? '#070910' : '#09080c']} />
      <fog
        attach="fog"
        args={[floorId === 'P1' || floorId === 'P2' ? '#070910' : '#09080c', 22, 68]}
      />

      {/* Offline Procedural Luxury Reflections (Zero External HDR Requests) */}
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 2, 0, 0]}>
          <Lightformer
            form="ring"
            intensity={2.4}
            color="#fff2d6"
            scale={[18, 18, 1]}
            position={[0, 0, 12]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#d4af37"
            scale={[14, 4, 1]}
            position={[0, 6, 8]}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#b8d4ff"
            scale={[12, 6, 1]}
            position={[0, -6, 6]}
          />
        </group>
      </Environment>

      <FirstPersonRig
        spawnPose={spawnPose}
        bounds={bounds}
        walkTarget={walkTarget}
        onClearWalkTarget={onClearWalkTarget}
        onPoseUpdate={onPoseUpdate}
        portals={portals}
        onEnterPortal={onEnterPortal}
        onInteractNearest={onInteractNearest}
        externalInputRef={externalInputRef}
        disabled={controlsDisabled}
        reducedMotion={reducedMotion}
        pointerLockRequested={pointerLockRequested}
        onPointerLockChange={onPointerLockChange}
        wasDragRef={wasDragRef}
      />

      {enteredStore && storeTheme ? (
        <WalkableStoreInterior3D
          key={`interior-${enteredStore.id}`}
          store={enteredStore}
          items={storeItems}
          theme={storeTheme}
          interiorImageUrl={storeInteriorImage}
          playerPose={playerPose}
          selectedStationId={selectedStationId}
          onFloorClick={onFloorClick}
          onInspectItem={onInspectItem}
          onExitToCorridor={onExitToCorridor}
          wasDragRef={wasDragRef}
        />
      ) : (
        <WalkableFloorCorridor3D
          key={`corridor-${floorId}`}
          floorId={floorId}
          placements={placements}
          allStores={allStores}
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
      )}
    </Canvas>
  )
}
