import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getMall3DData } from '@/actions/mallLayout'

export async function GET(req: NextRequest) {
  try {
    const storeId = req.nextUrl.searchParams.get('storeId')

    if (storeId) {
      const [products, assets] = await Promise.all([
        prisma.product.findMany({
          where: { storeId, status: 'ACTIVE' },
          include: { category: true, store: { select: { name: true } } },
        }),
        prisma.mallAsset.findMany({
          where: {
            isActive: true,
            OR: [
              { scope: 'STORE', refId: storeId },
              { scope: 'MALL' },
            ],
          },
          orderBy: { createdAt: 'desc' },
        }),
      ])

      return NextResponse.json({
        products: products.map((p) => ({
          id: p.id,
          name: p.name,
          sku: p.sku,
          sellingPrice: p.sellingPrice,
          currentStock: p.currentStock,
          minimumStock: p.minimumStock,
          unit: p.unit,
          description: p.description,
          categoryName: p.category?.name || 'General',
          storeName: p.store?.name || 'Store',
          storeId: p.storeId,
          imageUrl: p.imageUrl,
          sizes: p.sizes,
          colors: p.colors,
          specs: p.specs,
        })),
        assets,
      })
    }

    const data = await getMall3DData()
    return NextResponse.json(data)
  } catch (error) {
    console.error('GET /api/mall/explore error:', error)
    return NextResponse.json(
      { floors: [], stores: [], products: [], assets: [] },
      { status: 200 }
    )
  }
}

