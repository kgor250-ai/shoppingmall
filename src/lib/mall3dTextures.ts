'use client'

import * as THREE from 'three'

const textureCache = new Map<string, THREE.Texture>()

/**
 * Generates a tileable luxury veined marble texture (ivory travertine or obsidian noir)
 * on an offscreen canvas with subtle champagne-gold veins and architectural tile joints.
 */
export function getMarbleFloorTexture(
  variant: 'cream' | 'obsidian' | 'slate' | 'garage' = 'cream'
): THREE.CanvasTexture {
  const key = `marble:${variant}`
  const existing = textureCache.get(key)
  if (existing) return existing as THREE.CanvasTexture

  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (ctx) {
    const palettes: Record<
      typeof variant,
      { base: string; tileAlt: string; vein1: string; vein2: string; grout: string }
    > = {
      cream: {
        base: '#231f1b',
        tileAlt: '#28231e',
        vein1: 'rgba(212, 175, 55, 0.16)',
        vein2: 'rgba(248, 240, 224, 0.10)',
        grout: 'rgba(212, 175, 55, 0.22)',
      },
      obsidian: {
        base: '#121116',
        tileAlt: '#16141b',
        vein1: 'rgba(212, 175, 55, 0.18)',
        vein2: 'rgba(255, 255, 255, 0.06)',
        grout: 'rgba(197, 160, 89, 0.18)',
      },
      slate: {
        base: '#181c24',
        tileAlt: '#1c212b',
        vein1: 'rgba(147, 197, 253, 0.16)',
        vein2: 'rgba(255, 255, 255, 0.07)',
        grout: 'rgba(147, 197, 253, 0.18)',
      },
      garage: {
        base: '#13161c',
        tileAlt: '#161a21',
        vein1: 'rgba(56, 189, 248, 0.10)',
        vein2: 'rgba(255, 255, 255, 0.04)',
        grout: 'rgba(197, 160, 89, 0.16)',
      },
    }

    const pal = palettes[variant]
    ctx.fillStyle = pal.base
    ctx.fillRect(0, 0, size, size)

    // Subtle 2x2 architectural slab tiling
    const half = size / 2
    ctx.fillStyle = pal.tileAlt
    ctx.fillRect(0, 0, half, half)
    ctx.fillRect(half, half, half, half)

    // Organic marble veining
    const drawVeins = (count: number, stroke: string, width: number) => {
      ctx.strokeStyle = stroke
      ctx.lineWidth = width
      for (let i = 0; i < count; i++) {
        ctx.beginPath()
        let x = ((i * 97) % size)
        let y = 0
        ctx.moveTo(x, y)
        for (let step = 1; step <= 8; step++) {
          x += Math.sin(i * 1.7 + step * 0.9) * 32
          y = (step / 8) * size
          ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
    }

    drawVeins(7, pal.vein1, 1.8)
    drawVeins(9, pal.vein2, 1.1)

    // Subtle brass inlay tile seams
    ctx.strokeStyle = pal.grout
    ctx.lineWidth = 2
    ctx.strokeRect(1, 1, size - 2, size - 2)
    ctx.beginPath()
    ctx.moveTo(half, 0)
    ctx.lineTo(half, size)
    ctx.moveTo(0, half)
    ctx.lineTo(size, half)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(variant === 'cream' ? 14 : 6, variant === 'cream' ? 14 : 6)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  textureCache.set(key, tex)
  return tex
}

/**
 * Generates an illuminated boutique fascia sign (obsidian panel + gold border + bold serif brand title).
 */
export function getStoreFasciaTexture(
  storeName: string,
  shopNumber: string,
  category: string,
  accentHex = '#d4af37'
): THREE.CanvasTexture {
  const key = `fascia:${storeName}:${shopNumber}:${accentHex}`
  const existing = textureCache.get(key)
  if (existing) return existing as THREE.CanvasTexture

  const width = 1024
  const height = 256
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (ctx) {
    // Rich obsidian gradient backdrop
    const grad = ctx.createLinearGradient(0, 0, width, height)
    grad.addColorStop(0, '#09090d')
    grad.addColorStop(0.5, '#17141d')
    grad.addColorStop(1, '#08080c')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, width, height)

    // Champagne-gold inner architectural border
    ctx.strokeStyle = accentHex
    ctx.lineWidth = 5
    ctx.strokeRect(10, 10, width - 20, height - 20)

    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(18, 18, width - 36, height - 36)

    // Top tiny subtitle (Suite + Category)
    ctx.fillStyle = accentHex
    ctx.font = '600 22px system-ui, -apple-system, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(
      `SUITE ${shopNumber.toUpperCase()}  •  ${category.toUpperCase()}`,
      width / 2,
      64
    )

    // Primary luminous brand title
    const upperName = storeName.toUpperCase()
    const fontSize = upperName.length > 22 ? 52 : upperName.length > 14 ? 64 : 76
    ctx.shadowColor = accentHex
    ctx.shadowBlur = 18
    ctx.fillStyle = '#fbf8f3'
    ctx.font = `700 ${fontSize}px Georgia, "Times New Roman", serif`
    ctx.fillText(upperName, width / 2, 152, width - 84)
    ctx.shadowBlur = 0
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  textureCache.set(key, tex)
  return tex
}

/**
 * Generates an eye-level store directory / interior product placard canvas texture.
 */
export function getPlacardTexture(
  title: string,
  subtitle: string,
  priceText: string,
  accentHex = '#d4af37'
): THREE.CanvasTexture {
  const key = `placard:${title}:${priceText}:${accentHex}`
  const existing = textureCache.get(key)
  if (existing) return existing as THREE.CanvasTexture

  const width = 512
  const height = 256
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.fillStyle = '#0d0c12'
    ctx.fillRect(0, 0, width, height)

    ctx.strokeStyle = accentHex
    ctx.lineWidth = 4
    ctx.strokeRect(8, 8, width - 16, height - 16)

    ctx.fillStyle = accentHex
    ctx.font = '700 22px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(subtitle.toUpperCase().slice(0, 34), width / 2, 56)

    ctx.fillStyle = '#fbf8f3'
    ctx.font = '600 32px Georgia, serif'
    const clipped = title.length > 26 ? `${title.slice(0, 24)}…` : title
    ctx.fillText(clipped, width / 2, 128, width - 48)

    ctx.fillStyle = '#f3e5ab'
    ctx.font = '700 30px system-ui, sans-serif'
    ctx.fillText(priceText, width / 2, 194)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  textureCache.set(key, tex)
  return tex
}

/**
 * Safe image texture loader that prefers same-origin local assets so WebGL never fails with black screens.
 */
export function useSafeTextureUrl(
  rawUrl: string | undefined,
  fallbackUrl: string
): string {
  if (!rawUrl || !rawUrl.trim()) return fallbackUrl
  if (rawUrl.startsWith('/')) return rawUrl
  // Keep local verified fallback for third-party images inside WebGL CanvasTexture/TextureLoader
  // to guarantee zero CORS-tainted canvas exceptions in WebGL.
  return fallbackUrl
}
