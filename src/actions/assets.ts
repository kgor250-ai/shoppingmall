'use server'

import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

const VALID_SCOPES = new Set(['MALL', 'FLOOR', 'STORE', 'PRODUCT'])
const VALID_ASSET_TYPES = new Set([
  'MALL_IMAGE',
  'FLOOR_IMAGE',
  'ENTRANCE_IMAGE',
  'INTERIOR_IMAGE',
  'VIDEO',
  'CHARACTER_IMAGE',
  'PRODUCT_IMAGE',
  'PANORAMA_IMAGE',
  'FALLBACK',
])

function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim()
  if (!trimmed) return false
  if (trimmed.startsWith('/')) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export async function saveMallAsset(formData: FormData) {
  const session = await getSession()
  if (!session || (session.role !== 'ADMIN' && session.role !== 'STORE_OWNER')) {
    return { error: 'Unauthorized' }
  }

  const scope = ((formData.get('scope') as string) || '').toUpperCase()
  const refId = ((formData.get('refId') as string) || '').trim()
  const assetType = ((formData.get('assetType') as string) || '').toUpperCase()
  const title = ((formData.get('title') as string) || '').trim()
  const url = ((formData.get('url') as string) || '').trim()
  const posterUrl = ((formData.get('posterUrl') as string) || '').trim() || null
  const metadataJson = ((formData.get('metadataJson') as string) || '').trim() || null

  if (!VALID_SCOPES.has(scope) || !VALID_ASSET_TYPES.has(assetType)) {
    return { error: 'Invalid asset scope or type' }
  }
  if (!refId || !title || !isSafeMediaUrl(url)) {
    return { error: 'Please provide a valid title, target reference, and URL (relative /path or https://...)' }
  }
  if (posterUrl && !isSafeMediaUrl(posterUrl)) {
    return { error: 'Invalid poster URL format' }
  }

  // Enforce strict RBAC scoping for Store Owners
  if (session.role === 'STORE_OWNER') {
    if (!session.storeId) return { error: 'Store account is not linked to a store' }
    if (scope === 'MALL' || scope === 'FLOOR') {
      return { error: 'Only Administrators can manage Mall or Floor level assets' }
    }
    if (scope === 'STORE' && refId !== session.storeId) {
      return { error: 'Unauthorized: You can only manage assets for your own store' }
    }
    if (scope === 'PRODUCT') {
      const product = await prisma.product.findUnique({ where: { id: refId } })
      if (!product || product.storeId !== session.storeId) {
        return { error: 'Unauthorized: Product does not belong to your store' }
      }
    }
  }

  try {
    const asset = await prisma.mallAsset.create({
      data: {
        scope,
        refId,
        assetType,
        title,
        url,
        posterUrl,
        metadataJson,
        createdBy: session.userId,
        isActive: true,
      },
    })

    // Also sync direct Store/Product image shortcut fields when applicable
    if (scope === 'STORE') {
      const updateData: Record<string, string> = {}
      if (assetType === 'INTERIOR_IMAGE') updateData.interiorImageUrl = url
      if (assetType === 'ENTRANCE_IMAGE') updateData.logoUrl = url
      if (assetType === 'VIDEO') updateData.entranceVideoUrl = url
      if (assetType === 'PANORAMA_IMAGE') updateData.panoramaImageUrl = url
      if (Object.keys(updateData).length > 0) {
        await prisma.store.updateMany({ where: { id: refId }, data: updateData })
      }
    } else if (scope === 'PRODUCT' && assetType === 'PRODUCT_IMAGE') {
      await prisma.product.updateMany({ where: { id: refId }, data: { imageUrl: url } })
    }

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: 'CREATED',
        module: 'ASSET',
        recordId: asset.id,
        description: `Added ${assetType} (${scope}:${refId}) - ${title}`,
      },
    })

    revalidatePath('/admin/assets')
    revalidatePath('/store/assets')
    revalidatePath('/')
    return { success: true, asset }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Failed to save asset' }
  }
}

export async function toggleMallAsset(assetId: string, nextState: boolean) {
  const session = await getSession()
  if (!session || (session.role !== 'ADMIN' && session.role !== 'STORE_OWNER')) {
    return { error: 'Unauthorized' }
  }

  const asset = await prisma.mallAsset.findUnique({ where: { id: assetId } })
  if (!asset) return { error: 'Asset not found' }

  if (session.role === 'STORE_OWNER') {
    if (asset.scope === 'STORE' && asset.refId !== session.storeId) {
      return { error: 'Unauthorized' }
    }
    if (asset.scope === 'MALL' || asset.scope === 'FLOOR') {
      return { error: 'Unauthorized' }
    }
    if (asset.scope === 'PRODUCT') {
      const prod = await prisma.product.findUnique({ where: { id: asset.refId } })
      if (!prod || prod.storeId !== session.storeId) return { error: 'Unauthorized' }
    }
  }

  await prisma.mallAsset.update({ where: { id: assetId }, data: { isActive: nextState } })
  revalidatePath('/admin/assets')
  revalidatePath('/store/assets')
  revalidatePath('/')
  return { success: true }
}

export async function deleteMallAsset(assetId: string) {
  const session = await getSession()
  if (!session || (session.role !== 'ADMIN' && session.role !== 'STORE_OWNER')) {
    return { error: 'Unauthorized' }
  }

  const asset = await prisma.mallAsset.findUnique({ where: { id: assetId } })
  if (!asset) return { error: 'Asset not found' }

  if (session.role === 'STORE_OWNER') {
    if (asset.scope === 'MALL' || asset.scope === 'FLOOR') return { error: 'Unauthorized' }
    if (asset.scope === 'STORE' && asset.refId !== session.storeId) return { error: 'Unauthorized' }
    if (asset.scope === 'PRODUCT') {
      const prod = await prisma.product.findUnique({ where: { id: asset.refId } })
      if (!prod || prod.storeId !== session.storeId) return { error: 'Unauthorized' }
    }
  }

  await prisma.mallAsset.delete({ where: { id: assetId } })
  revalidatePath('/admin/assets')
  revalidatePath('/store/assets')
  revalidatePath('/')
  return { success: true }
}

