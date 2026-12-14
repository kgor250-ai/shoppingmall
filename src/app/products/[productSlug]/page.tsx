import { notFound } from 'next/navigation'
import { AureliaTopNav } from '@/components/aurelia/AureliaTopNav'
import { EDITORIAL_PRODUCTS, EditorialProduct, FICTIONAL_MAISONS } from '@/data/aureliaEcosystem'
import { allProducts } from '@/data/products'
import prisma from '@/lib/prisma'
import { ProductDetailPageClient } from './ProductDetailPageClient'

export const dynamic = 'force-dynamic'

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ productSlug: string }>
}) {
  const { productSlug } = await params
  const key = decodeURIComponent(productSlug)

  let resolvedProduct: EditorialProduct | null =
    EDITORIAL_PRODUCTS.find((p) => p.slug === key || p.id === key) || null

  if (!resolvedProduct) {
    const staticProd = allProducts.find((p) => p.id === key)
    if (staticProd) {
      const maison = FICTIONAL_MAISONS.find((m) => m.mappedHotspotId === staticProd.storeId)
      resolvedProduct = {
        id: staticProd.id,
        slug: staticProd.id,
        name: staticProd.name,
        brand: maison?.name || staticProd.store,
        storeSlug: maison?.slug || staticProd.storeId,
        storeId: staticProd.storeId,
        category: staticProd.category,
        collection: staticProd.subCategory || staticProd.category,
        price: staticProd.price,
        mrp: staticProd.originalPrice || staticProd.price,
        discountPercent: staticProd.discount || 0,
        description: staticProd.description,
        material: staticProd.tags.join(' · ') || 'Curated Boutique Material',
        careInstructions: 'Follow boutique label care guidance.',
        sizes: staticProd.category === 'FASHION' ? ['S', 'M', 'L', 'XL'] : [],
        colors: [],
        specs: {
          Category: staticProd.subCategory,
          Availability: staticProd.availability,
        },
        gallery: [
          {
            url: staticProd.image,
            label: `${staticProd.name} Primary View`,
            angle: 'Front',
          },
        ],
        stockCount: staticProd.availability.toLowerCase().includes('out') ? 0 : 10,
        floorLabel: staticProd.floor,
      }
    }
  }

  if (!resolvedProduct) {
    const dbProd = await prisma.product.findFirst({
      where: { OR: [{ slug: key }, { id: key }] },
      include: { store: true, category: true },
    })
    if (dbProd) {
      resolvedProduct = {
        id: dbProd.id,
        slug: dbProd.slug || dbProd.id,
        name: dbProd.name,
        brand: dbProd.store.name,
        storeSlug: dbProd.storeId,
        storeId: dbProd.storeId,
        category: dbProd.category.name.toUpperCase(),
        collection: dbProd.category.name,
        price: dbProd.sellingPrice,
        mrp: dbProd.mrp || dbProd.sellingPrice,
        discountPercent: dbProd.discountPercent || 0,
        description: dbProd.description || `${dbProd.name} offered at ${dbProd.store.name}.`,
        material: dbProd.material || 'Verified Store Material',
        careInstructions: dbProd.careInstructions || 'Store standard care applies.',
        sizes: dbProd.sizes ? dbProd.sizes.split(',').map((s) => s.trim()).filter(Boolean) : [],
        colors: dbProd.colors
          ? dbProd.colors.split(',').map((c) => ({ name: c.trim(), hex: '#c5a059' }))
          : [],
        specs: {
          SKU: dbProd.sku,
          Unit: dbProd.unit,
        },
        gallery: [
          {
            url: dbProd.imageUrl || dbProd.store.interiorImageUrl || '/aurelia/atelier.jpg',
            label: dbProd.name,
            angle: 'Front',
          },
        ],
        stockCount: dbProd.currentStock,
        floorLabel: `Level ${dbProd.store.floor} · Suite ${dbProd.store.storeNumber}`,
      }
    }
  }

  if (!resolvedProduct) notFound()

  const related = EDITORIAL_PRODUCTS.filter((p) => p.id !== resolvedProduct!.id).slice(0, 4)

  return (
    <div className="min-h-screen bg-[#070709] text-[#fbf8f3]">
      <AureliaTopNav />
      <ProductDetailPageClient product={resolvedProduct} relatedProducts={related} />
    </div>
  )
}

