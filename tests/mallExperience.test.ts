import { describe, test } from 'node:test'
import assert from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'
import {
  ARCHITECTURAL_HOTSPOTS,
  MALL_FLOORS,
  buildCanonicalArchitecturalStores,
  normalizeFloorCode,
  resolveStoreCatalogItems,
} from '../src/data/mallCanonical'
import {
  EDITORIAL_PRODUCTS,
  FICTIONAL_MAISONS,
  STUDIO_LOOK_PRESETS,
} from '../src/data/aureliaEcosystem'
import { getCategoryInteriorTemplate, VERIFIED_LOCAL_ASSETS } from '../src/lib/assets'
import prisma from '../src/lib/prisma'

describe('Aurelia Mall 2.5D Experience & Data Integrity', () => {
  test('All 6 canonical floors exist with accurate basement separation', () => {
    const codes = MALL_FLOORS.map((f) => f.code)
    assert.deepStrictEqual(codes, ['3', '2', '1', 'G', 'P1', 'P2'])
    const basements = MALL_FLOORS.filter((f) => f.isBasement).map((f) => f.code)
    assert.deepStrictEqual(basements, ['P1', 'P2'])
  })

  test('All architectural hotspots have valid normalized coordinates and strict floor codes', () => {
    assert.ok(ARCHITECTURAL_HOTSPOTS.length >= 20)
    for (const h of ARCHITECTURAL_HOTSPOTS) {
      assert.ok(h.x >= 0 && h.x <= 100, `${h.id} x out of range`)
      assert.ok(h.y >= 0 && h.y <= 100, `${h.id} y out of range`)
      assert.ok(['3', '2', '1', 'G', 'P1', 'P2'].includes(h.floorId), `${h.id} invalid floor`)
    }
    // Verify parking hotspots strictly belong to P1 or P2
    const parkingIds = [
      'vip-valet-lounge',
      'ev-supercharger-hub',
      'prestige-car-spa',
      'long-stay-valet',
      'porter-luggage-vault',
    ]
    for (const id of parkingIds) {
      const h = ARCHITECTURAL_HOTSPOTS.find((item) => item.id === id)
      assert.ok(h && (h.floorId === 'P1' || h.floorId === 'P2'), `${id} must be on P1 or P2`)
    }
  })

  test('Store catalog mapping resolves real category-accurate products without leakage', () => {
    const stores = buildCanonicalArchitecturalStores()

    // Electronics aliases resolve real products
    const samsung = stores.find((s) => s.id === 'samsung-experience')!
    const samsungCatalog = resolveStoreCatalogItems(samsung)
    assert.ok(samsungCatalog.items.length > 0, 'Samsung should resolve verified products')
    assert.ok(
      samsungCatalog.items.every((i) => i.category === 'ELECTRONICS'),
      'Samsung should only contain electronics'
    )

    const croma = stores.find((s) => s.id === 'croma-electronics')!
    const cromaCatalog = resolveStoreCatalogItems(croma)
    assert.ok(cromaCatalog.items.length > 0, 'Croma should resolve verified products')

    // Tommy Hilfiger resolves verified brand item
    const tommy = stores.find((s) => s.id === 'tommy-hilfiger')!
    const tommyCatalog = resolveStoreCatalogItems(tommy)
    assert.ok(tommyCatalog.items.length > 0, 'Tommy Hilfiger should resolve verified product')

    // Parking & luggage services NEVER get fashion or food items
    for (const srvId of ['vip-valet-lounge', 'porter-luggage-vault', 'prestige-car-spa']) {
      const srvStore = stores.find((s) => s.id === srvId)!
      const srvCatalog = resolveStoreCatalogItems(srvStore)
      assert.ok(
        srvCatalog.items.every((i) => i.category === 'SERVICE'),
        `${srvId} must only contain SERVICE items`
      )
    }

    // Cinema resolves movies + cinema passes
    const pvr = stores.find((s) => s.id === 'pvr-cinemas')!
    const pvrCatalog = resolveStoreCatalogItems(pvr)
    assert.ok(pvrCatalog.movies.length > 0, 'PVR must resolve movies')
    assert.ok(pvrCatalog.items.length > 0, 'PVR must resolve cinema tickets/items')
  })

  test('Legacy floor strings normalize cleanly to canonical floor codes', () => {
    assert.strictEqual(normalizeFloorCode('Ground Floor'), 'G')
    assert.strictEqual(normalizeFloorCode('1st Floor'), '1')
    assert.strictEqual(normalizeFloorCode('2nd Floor'), '2')
    assert.strictEqual(normalizeFloorCode('3rd Floor'), '3')
    assert.strictEqual(normalizeFloorCode('Basement'), 'P1')
    assert.strictEqual(normalizeFloorCode('P2'), 'P2')
  })

  test('Interior templates map to verified local assets without nonexistent paths', () => {
    const fashionTheme = getCategoryInteriorTemplate('FASHION', 'zara-flagship')
    assert.strictEqual(fashionTheme.defaultInteriorImage, VERIFIED_LOCAL_ASSETS.fashionAtelier)
    const luggageTheme = getCategoryInteriorTemplate('SERVICE', 'porter-luggage-vault')
    assert.strictEqual(luggageTheme.kind, 'LUGGAGE')
    const parkingTheme = getCategoryInteriorTemplate('SERVICE', 'vip-valet-lounge')
    assert.strictEqual(parkingTheme.kind, 'PARKING')
  })

  test('SQLite database has all 6 active Floor records and normalized Store floors', async () => {
    const floors = await prisma.floor.findMany({ where: { status: 'ACTIVE' } })
    assert.ok(floors.length >= 6, 'Expected at least 6 active floors in DB')
    const stores = await prisma.store.findMany()
    for (const s of stores) {
      assert.ok(
        ['G', '1', '2', '3', 'P1', 'P2'].includes(s.floor),
        `DB Store ${s.name} has unnormalized floor: ${s.floor}`
      )
    }
    const productsWithSlug = await prisma.product.count({ where: { slug: { not: null } } })
    const totalProducts = await prisma.product.count()
    assert.strictEqual(productsWithSlug, totalProducts, 'Every DB product must have a populated slug')
  })

  test('Verified local generated assets exist on disk and Editorial Products have multi-angle galleries', () => {
    const publicRoot = path.resolve(process.cwd(), 'public')
    for (const [key, relPath] of Object.entries(VERIFIED_LOCAL_ASSETS)) {
      if (relPath.startsWith('/')) {
        const diskPath = path.join(publicRoot, relPath.replace(/^\//, ''))
        assert.ok(fs.existsSync(diskPath), `Missing local asset for ${key}: ${diskPath}`)
      }
    }
    assert.ok(FICTIONAL_MAISONS.length >= 10, 'Expected fictional maison ecosystem entries')
    assert.ok(EDITORIAL_PRODUCTS.length >= 5, 'Expected editorial showcase products')
    assert.ok(STUDIO_LOOK_PRESETS.length >= 4, 'Expected curated studio look presets')
    for (const p of EDITORIAL_PRODUCTS) {
      assert.ok(p.gallery.length >= 1, `${p.name} must have verified imagery`)
      if (p.category === 'FASHION') {
        assert.ok(p.gallery.length >= 2, `${p.name} fashion item must have multi-angle imagery`)
      }
      for (const img of p.gallery) {
        if (img.url.startsWith('/')) {
          const diskPath = path.join(publicRoot, img.url.replace(/^\//, ''))
          assert.ok(fs.existsSync(diskPath), `Missing gallery image for ${p.name}: ${diskPath}`)
        }
      }
      assert.strictEqual(
        p.discountPercent,
        p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0,
        `${p.name} discount math mismatch`
      )
    }
  })
})

