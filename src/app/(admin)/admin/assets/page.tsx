import prisma from '@/lib/prisma'
import { connection } from 'next/server'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { AssetManagerClient } from '@/components/AssetManagerClient'

export const dynamic = 'force-dynamic'

export default async function AdminAssetsPage() {
  await connection()
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') {
    redirect('/login?from=/admin/assets')
  }

  const [assets, stores, floors, products] = await Promise.all([
    prisma.mallAsset.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.store.findMany({
      select: { id: true, name: true, storeNumber: true },
      orderBy: { name: 'asc' },
    }),
    prisma.floor.findMany({
      select: { code: true, name: true },
      orderBy: { number: 'asc' },
    }),
    prisma.product.findMany({
      select: { id: true, name: true, sku: true, storeId: true },
      orderBy: { name: 'asc' },
    }),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Mall & Store Asset Management</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure mall architecture renders, floor imagery, store entrances, interiors, lookbooks, videos, and fallback assets.
        </p>
      </div>
      <AssetManagerClient
        role="ADMIN"
        assets={assets}
        stores={stores}
        floors={floors}
        products={products}
      />
    </div>
  )
}

