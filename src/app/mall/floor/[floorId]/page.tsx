import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Layers, MapPin, Clock } from 'lucide-react'
import { AureliaTopNav } from '@/components/aurelia/AureliaTopNav'
import {
  MALL_FLOORS,
  buildCanonicalArchitecturalStores,
  normalizeFloorCode,
} from '@/data/mallCanonical'
import { FICTIONAL_MAISONS } from '@/data/aureliaEcosystem'
import { FLOOR_IMAGE_ASSETS } from '@/lib/assets'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export default async function FloorDetailPage({
  params,
}: {
  params: Promise<{ floorId: string }>
}) {
  const { floorId } = await params
  const code = normalizeFloorCode(decodeURIComponent(floorId))
  const floorSpec = MALL_FLOORS.find((f) => f.code === code)
  if (!floorSpec) notFound()

  const canonicalStores = buildCanonicalArchitecturalStores().filter((s) => s.floorId === code)
  const dbStores = await prisma.store.findMany({
    where: { floor: code, status: 'ACTIVE' },
    include: { category: true },
  })

  const floorBanner = FLOOR_IMAGE_ASSETS[code] || FLOOR_IMAGE_ASSETS.ALL

  return (
    <div className="min-h-screen bg-[#070709] text-[#fbf8f3]">
      <AureliaTopNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-10">
        {/* Breadcrumb & Floor Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#c5a059] hover:text-[#e6ca85]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Full Mall Explorer</span>
          </Link>

          <div className="flex flex-wrap items-center gap-1.5">
            {MALL_FLOORS.map((f) => (
              <Link
                key={f.code}
                href={`/mall/floor/${f.code}`}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  f.code === code
                    ? 'bg-[#c5a059] text-[#08080a] border-[#c5a059] font-bold'
                    : 'bg-white/[0.03] text-white/75 border-white/10 hover:border-[#c5a059]/50'
                }`}
              >
                {f.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Architectural Floor Hero */}
        <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-[#0c0b10]">
          <div className="relative h-64 sm:h-80 w-full">
            <img
              src={floorBanner.image}
              alt={floorSpec.label}
              className="w-full h-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/45 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#c5a059] mb-2">
                <Layers className="h-3.5 w-3.5" />
                <span>{floorSpec.isBasement ? 'Subterranean Deck' : 'Circular Atrium Level'}</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl font-light text-[#fbf8f3]">
                {floorSpec.label}
              </h1>
              <p className="text-sm text-[#e8e2d8]/75 mt-1">{floorSpec.subtitle}</p>
            </div>
          </div>
        </div>

        {/* Architectural & Fictional Maisons on this Floor */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#fbf8f3]">
              Destinations on {floorSpec.label}
            </h2>
            <span className="text-xs text-white/50">
              {canonicalStores.length + dbStores.length} Stores & Services
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {canonicalStores.map((store) => {
              const maison = FICTIONAL_MAISONS.find((m) => m.mappedHotspotId === store.id)
              const targetSlug = maison?.slug || store.id
              return (
                <Link
                  key={store.id}
                  href={`/stores/${targetSlug}`}
                  className="group rounded-2xl border border-white/10 hover:border-[#c5a059]/60 bg-[#0d0c12] overflow-hidden transition-all flex flex-col justify-between"
                >
                  <div className="h-44 w-full overflow-hidden bg-black/50 relative">
                    <img
                      src={maison?.interiorImage || store.image}
                      alt={maison?.name || store.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/75 border border-white/15 text-[10px] uppercase tracking-wider text-[#e6ca85]">
                      {store.category}
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-lg text-[#fbf8f3] group-hover:text-[#e6ca85] transition-colors">
                        {maison ? `${maison.name}` : store.name}
                      </h3>
                      <span className="text-[11px] font-mono text-[#c5a059]">{store.shopNumber}</span>
                    </div>
                    <p className="text-xs text-white/60 line-clamp-2">
                      {maison?.tagline || store.description}
                    </p>
                    <div className="pt-2 flex items-center justify-between text-[11px] text-white/50 border-t border-white/5">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#c5a059]" /> {store.wing}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#c5a059] font-semibold">
                        Enter Store <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}

            {dbStores.map((db) => (
              <Link
                key={db.id}
                href={`/stores/${db.id}`}
                className="group rounded-2xl border border-white/10 hover:border-[#c5a059]/60 bg-[#0d0c12] p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-[#c5a059]">
                    {db.category.name} · {db.storeNumber}
                  </span>
                  <h3 className="font-serif text-lg text-[#fbf8f3] mt-1 group-hover:text-[#e6ca85]">
                    {db.name}
                  </h3>
                  <p className="text-xs text-white/60 mt-1 line-clamp-2">
                    {db.description || `Authorized boutique on ${floorSpec.label}.`}
                  </p>
                </div>
                <div className="flex items-center justify-between text-[11px] text-white/55 pt-2 border-t border-white/10">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[#c5a059]" /> 10:00 AM – 10:00 PM
                  </span>
                  <span className="text-[#c5a059] font-semibold inline-flex items-center gap-1">
                    Explore <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

