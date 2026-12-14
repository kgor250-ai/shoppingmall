import prisma from '@/lib/prisma'
import { connection } from 'next/server'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { AssetManagerClient } from '@/components/AssetManagerClient'

export const dynamic = 'force-dynamic'

export default async function StoreAssetsPage() {
  await connection()
  const session = await getSession()
  if (!session || session.role !== 'STORE_OWNER' || !session.storeId) {
    redirect('/login?from=/store/assets')
  }

  const storeProducts = await prisma.product.findMany({
    where: { storeId: session.storeId },
    select: { id: true, name: true, sku: true, storeId: true },
    orderBy: { name: 'asc' },
  })
  const productIds = storeProducts.map((p) => p.id)

  const [store, assets] = await Promise.all([
    prisma.store.findUnique({
      where: { id: session.storeId },
      select: { id: true, name: true, storeNumber: true },
    }),
    prisma.mallAsset.findMany({
      where: {
        OR: [
          { scope: 'STORE', refId: session.storeId },
          ...(productIds.length > 0 ? [{ scope: 'PRODUCT', refId: { in: productIds } }] : []),
        ],
      },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  if (!store) redirect('/login')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Store Media & Assets</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage entrance visuals, interior panoramas, lookbooks, entrance videos, and product images for {store.name}.
        </p>
      </div>
      <AssetManagerClient
        role="STORE_OWNER"
        assets={assets}
        stores={[store]}
        floors={[]}
        products={storeProducts}
        lockedStoreId={store.id}
      />
    </div>
  )
}

