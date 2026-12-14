'use server'

import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { normalizeFloorCode } from '@/data/mallCanonical'

export async function getMall3DData() {
  const [floors, stores, products, assets] = await Promise.all([
    prisma.floor.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { number: 'asc' },
    }),
    prisma.store.findMany({
      where: { status: { in: ['ACTIVE', 'MAINTENANCE'] } },
      include: { category: true, floorData: true },
    }),
    prisma.product.findMany({
      where: { status: 'ACTIVE' },
      include: { category: true, store: { select: { name: true } } },
    }),
    prisma.mallAsset.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  const formattedStores = stores.map((store) => {
    const floorCode = normalizeFloorCode(store.floorData?.code || store.floor)
    return {
      id: store.id,
      name: store.name,
      category: (store.category?.name || 'STORE').toUpperCase(),
      floorId: floorCode,
      modelPosition: [store.positionX || 0, store.positionY || 0, store.positionZ || 0] as [number, number, number],
      hotspotX: store.hotspotX ?? null,
      hotspotY: store.hotspotY ?? null,
      rating: 4.5,
      reviewCount: 0,
      status: store.status === 'ACTIVE' ? 'Open' : 'Maintenance',
      wing: store.wing || 'Central Atrium',
      shopNumber: store.storeNumber,
      description: store.description || `Welcome to ${store.name}.`,
      image: store.interiorImageUrl || store.logoUrl || '/aurelia/hero.jpg',
      entranceVideoUrl: store.entranceVideoUrl || null,
      interiorImageUrl: store.interiorImageUrl || null,
      panoramaImageUrl: store.panoramaImageUrl || null,
      hours: '10:00 AM - 10:00 PM',
      currentOffers: [],
      tags: [store.category?.name || 'Store'],
      isFromDatabase: true,
    }
  })

  const formattedProducts = products.map((p) => ({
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
  }))

  return { floors, stores: formattedStores, products: formattedProducts, assets }
}

export async function addFloor(formData: FormData) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') return { error: 'Unauthorized: Admin role required' }

  const code = formData.get('code') as string
  const name = formData.get('name') as string
  const numberStr = formData.get('number') as string
  const description = formData.get('description') as string
  const category = formData.get('category') as string
  const status = formData.get('status') as string

  if (!code || !name || !numberStr) {
    return { error: 'Missing required fields (code, name, number)' }
  }

  const number = parseInt(numberStr, 10)
  if (isNaN(number)) {
    return { error: 'Floor number must be a valid integer' }
  }

  try {
    const existing = await prisma.floor.findFirst({
      where: {
        OR: [{ code }, { number }]
      }
    })
    
    if (existing) {
      return { error: 'Floor code or number already exists' }
    }

    const floor = await prisma.floor.create({
      data: {
        code,
        name,
        number,
        description,
        category,
        status,
        elevation: number * 6.2, // Base elevation calculation
      }
    })
    
    revalidatePath('/admin/layout-management')
    return { success: true, floor }
  } catch (err: any) {
    return { error: err.message || 'Failed to add floor' }
  }
}

export async function deleteFloor(id: string) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') return { error: 'Unauthorized: Admin role required' }

  try {
    const floor = await prisma.floor.findUnique({
      where: { id },
      include: { stores: true }
    })
    
    if (!floor) return { error: 'Floor not found' }
    
    if (floor.stores.length > 0) {
      return { error: 'Cannot delete floor because it contains shops. Please move or delete them first.' }
    }
    
    await prisma.floor.delete({ where: { id } })
    revalidatePath('/admin/layout-management')
    return { success: true }
  } catch (err: any) {
    return { error: err.message || 'Failed to delete floor' }
  }
}

export async function addShopToLayout(formData: FormData) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') return { error: 'Unauthorized: Admin role required' }

  const name = formData.get('name') as string
  const storeNumber = formData.get('storeNumber') as string
  const floorId = formData.get('floorId') as string
  const categoryId = formData.get('categoryId') as string
  const brandName = formData.get('brandName') as string
  const description = formData.get('description') as string
  const shopSize = formData.get('shopSize') as string
  const positionX = formData.get('positionX') as string
  const positionZ = formData.get('positionZ') as string
  const wing = formData.get('wing') as string
  const status = formData.get('status') as string
  
  if (!name || !storeNumber || !floorId || !categoryId) {
    return { error: 'Missing required fields' }
  }
  
  try {
    const existing = await prisma.store.findUnique({ where: { storeNumber } })
    if (existing) {
      return { error: 'Shop ID / storeNumber already exists' }
    }
    
    const floor = await prisma.floor.findUnique({ where: { id: floorId } })
    if (!floor || floor.status !== 'ACTIVE') {
      return { error: 'Selected floor is invalid or inactive' }
    }

    const store = await prisma.store.create({
      data: {
        name,
        storeNumber,
        floor: floor.code, 
        categoryId,
        description,
        monthlyRent: 0, 
        openingDate: new Date(),
        status,
        brandName,
        shopSize: shopSize ? parseFloat(shopSize) : null,
        positionX: positionX ? parseFloat(positionX) : 0,
        positionY: floor.elevation, 
        positionZ: positionZ ? parseFloat(positionZ) : 0,
        wing,
      }
    })
    
    revalidatePath('/admin/layout-management')
    return { success: true, store }
  } catch (err: any) {
    return { error: err.message || 'Failed to add shop' }
  }
}

export async function deleteShop(id: string) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') return { error: 'Unauthorized: Admin role required' }

  try {
    await prisma.store.delete({ where: { id } })
    revalidatePath('/admin/layout-management')
    return { success: true }
  } catch (err: any) {
    return { error: err.message || 'Failed to delete shop' }
  }
}
