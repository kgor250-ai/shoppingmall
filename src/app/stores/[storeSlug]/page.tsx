import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Clock, MapPin, Sparkles, ArrowRight, Tag } from 'lucide-react'
import { AureliaTopNav } from '@/components/aurelia/AureliaTopNav'
import { FICTIONAL_MAISONS, EDITORIAL_PRODUCTS } from '@/data/aureliaEcosystem'
import {
  buildCanonicalArchitecturalStores,
  normalizeFloorCode,
  resolveStoreCatalogItems,
} from '@/data/mallCanonical'
import { getCategoryInteriorTemplate, resolveStoreMediaAssets } from '@/lib/assets'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export default async function StorePage({
  params,
}: {
  params: Promise<{ storeSlug: string }>
}) {
  const { storeSlug } = await params
  const slug = decodeURIComponent(storeSlug).toLowerCase()

  const maison =
    FICTIONAL_MAISONS.find((m) => m.slug === slug || m.mappedHotspotId === slug) || null
  const canonicalList = buildCanonicalArchitecturalStores()
  const canonicalStore =
    canonicalList.find((s) => s.id === (maison?.mappedHotspotId || slug)) || null

  const dbStore = !canonicalStore
    ? await prisma.store.findUnique({
        where: { id: storeSlug },
        include: { category: true },
      })
    : null

  if (!maison && !canonicalStore && !dbStore) {
    notFound()
  }

  const effectiveStore = canonicalStore || {
    id: dbStore!.id,
    name: dbStore!.name,
    category: (dbStore!.category?.name || 'FASHION').toUpperCase() as any,
    floorId: normalizeFloorCode(dbStore!.floor),
    wing: (dbStore!.wing || 'Central Atrium') as any,
    shopNumber: dbStore!.storeNumber,
    modelPosition: [0, 0, 0] as [number, number, number],
    description: dbStore!.description || `Welcome to ${dbStore!.name} at Aurelia Mall.`,
    image: dbStore!.interiorImageUrl || dbStore!.logoUrl || '/aurelia/atelier.jpg',
    rating: 4.8,
    reviewCount: 0,
    hours: '10:00 AM – 10:00 PM',
    currentOffers: [],
    tags: [dbStore!.category?.name || 'Boutique'],
  }

  const [dbProductsRaw, dbAssetsRaw] = await Promise.all([
    prisma.product.findMany({
      where: { storeId: effectiveStore.id, status: 'ACTIVE' },
      include: { category: true, store: { select: { name: true } } },
    }),
    prisma.mallAsset.findMany({
      where: {
        isActive: true,
        OR: [
          { scope: 'STORE', refId: effectiveStore.id },
          { scope: 'PRODUCT' },
        ],
      },
    }),
  ])

  const dbProducts = dbProductsRaw.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    sellingPrice: p.sellingPrice,
    currentStock: p.currentStock,
    minimumStock: p.minimumStock,
    unit: p.unit,
    description: p.description,
    categoryName: p.category?.name || 'General',
    storeName: p.store?.name || effectiveStore.name,
    storeId: p.storeId,
    imageUrl: p.imageUrl,
    sizes: p.sizes,
    colors: p.colors,
    specs: p.specs,
  }))

  const media = resolveStoreMediaAssets(
    effectiveStore.id,
    effectiveStore.category,
    maison?.interiorImage || effectiveStore.image,
    dbAssetsRaw
  )
  const theme = getCategoryInteriorTemplate(effectiveStore.category, effectiveStore.id)
  const resolvedCatalog = resolveStoreCatalogItems(
    effectiveStore,
    dbProducts,
    media.customProductImages
  )

  const matchingEditorial = EDITORIAL_PRODUCTS.filter(
    (ep) => ep.storeSlug === maison?.slug || ep.storeId === effectiveStore.id
  )

  const displayName = maison ? maison.name : effectiveStore.name
  const displayFloor = effectiveStore.floorId === 'G' ? 'Ground Floor' : `Level ${effectiveStore.floorId}`

  return (
    <div className="min-h-screen bg-[#070709] text-[#fbf8f3]">
      <AureliaTopNav />

      {/* Store Cinematic Hero Interior */}
      <section className="relative h-[58vh] min-h-[420px] w-full overflow-hidden border-b border-white/10">
        <img
          src={maison?.interiorImage || media.interiorImage}
          alt={displayName}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/45 to-black/50" />

        <div className="absolute top-6 left-4 sm:left-10 z-20 flex items-center gap-3">
          <Link
            href={`/mall/floor/${effectiveStore.floorId}`}
            className="px-4 py-2 rounded-full bg-black/70 hover:bg-[#c5a059] text-[#fbf8f3] hover:text-[#08080a] border border-white/20 text-xs font-semibold uppercase tracking-wider backdrop-blur-md transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to {displayFloor}</span>
          </Link>
        </div>

        <div className="absolute bottom-8 left-4 right-4 sm:left-10 sm:right-10 max-w-5xl z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/70 border border-[#c5a059]/50 text-[10px] uppercase tracking-[0.26em] text-[#e6ca85] mb-3 backdrop-blur-md">
            <Sparkles className="h-3 w-3" />
            <span>
              {theme.title} · {maison ? 'Aurelia Signature Maison' : effectiveStore.category}
            </span>
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-light text-[#fbf8f3] tracking-wide">
            {displayName}
          </h1>
          <p className="text-sm sm:text-base text-[#e8e2d8]/80 max-w-2xl mt-2">
            {maison?.description || effectiveStore.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-white/75 mt-5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#c5a059]" />
              {displayFloor} · {effectiveStore.wing} · Suite {effectiveStore.shopNumber}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#c5a059]" />
              {maison?.hours || effectiveStore.hours}
            </span>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 space-y-12">
        {/* Departments & Contextual Actions */}
        {maison && (
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              {maison.departments.map((dept) => (
                <span
                  key={dept}
                  className="px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs text-[#e8e2d8]/85"
                >
                  {dept}
                </span>
              ))}
            </div>
            {effectiveStore.category === 'FASHION' && (
              <Link
                href="/fashion-studio"
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#08080a] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
              >
                <span>Style in Fashion Studio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {effectiveStore.category === 'DINING' && (
              <Link
                href="/dining"
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#08080a] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
              >
                <span>Reserve a Table (Free)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {theme.kind === 'CINEMA' && (
              <Link
                href="/cinema"
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#08080a] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
              >
                <span>Select Cinema Seats</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {theme.kind === 'GAMING' && (
              <Link
                href="/gaming"
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#08080a] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
              >
                <span>Reserve Arena Slot</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {(theme.kind === 'PARKING' || theme.kind === 'LUGGAGE') && (
              <Link
                href="/parking"
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#08080a] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
              >
                <span>Reserve Bay / Locker</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        )}

        {/* Editorial Multi-Angle Collection Showcase */}
        {matchingEditorial.length > 0 && (
          <section className="space-y-5">
            <div>
              <span className="text-[11px] uppercase tracking-[0.26em] text-[#c5a059]">
                Editorial Capsule · Multi-Angle Gallery
              </span>
              <h2 className="font-serif text-3xl text-[#fbf8f3] mt-1">
                Featured Pieces
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {matchingEditorial.map((ep) => (
                <Link
                  key={ep.id}
                  href={`/products/${ep.slug}`}
                  className="group rounded-2xl border border-[#c5a059]/30 hover:border-[#c5a059] bg-[#0c0b10] overflow-hidden transition-all"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden bg-black/50 relative">
                    <img
                      src={ep.gallery[0]?.url}
                      alt={ep.name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] uppercase tracking-wider text-[#e6ca85]">
                      {ep.gallery.length} Views
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <div className="text-[10px] uppercase tracking-widest text-[#c5a059]">
                      {ep.collection}
                    </div>
                    <h3 className="font-serif text-lg text-[#fbf8f3] group-hover:text-[#e6ca85]">
                      {ep.name}
                    </h3>
                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                      <span className="font-serif text-base text-[#e6ca85]">
                        ₹{ep.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[11px] text-emerald-400">
                        {ep.stockCount} in stock
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Store Catalog Items (DB + Verified Catalog) */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#fbf8f3]">
              Complete Store Catalogue ({resolvedCatalog.items.length})
            </h2>
          </div>

          {resolvedCatalog.items.length === 0 ? (
            <div className="p-10 rounded-2xl border border-white/10 bg-white/[0.02] text-center">
              <Tag className="h-6 w-6 text-[#c5a059] mx-auto mb-2" />
              <p className="text-sm text-white/75">
                No individual items cataloged here yet. Use the contextual booking experience above or explore neighboring suites.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {resolvedCatalog.items.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${encodeURIComponent(item.id)}`}
                  className="group rounded-2xl border border-white/10 hover:border-[#c5a059]/60 bg-[#0d0c12] overflow-hidden transition-all flex flex-col justify-between"
                >
                  <div className="h-52 w-full overflow-hidden bg-black/50 relative">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/75 border border-white/15 text-[10px] uppercase tracking-wider text-[#e6ca85]">
                      {item.subCategory || item.category}
                    </span>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <h3 className="font-serif text-base text-[#fbf8f3] line-clamp-1 group-hover:text-[#e6ca85]">
                      {item.name}
                    </h3>
                    <div className="flex items-center justify-between text-xs pt-1.5">
                      <span className="font-serif text-sm text-[#e6ca85] font-semibold">
                        ₹{Number(item.price).toLocaleString('en-IN')}
                      </span>
                      <span className="text-[11px] text-emerald-400">
                        {typeof item.currentStock === 'number'
                          ? `${item.currentStock} ${item.unit || 'pcs'} left`
                          : item.availability}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

