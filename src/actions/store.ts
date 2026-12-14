'use server'

import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

function buildProductSlug(name: string, sku: string) {
  const base = `${name}-${sku}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  return base || `item-${Date.now()}`
}

export async function saveProduct(formData: FormData) {
  const session = await getSession()
  if (!session || session.role !== 'STORE_OWNER') return { error: 'Unauthorized' }

  const storeId = formData.get('storeId') as string
  if (session.storeId !== storeId) return { error: 'Unauthorized store access' }

  const id = formData.get('id') as string | null

  try {
    const sku = formData.get('sku') as string
    
    // Check SKU uniqueness
    const existing = await prisma.product.findFirst({ where: { sku } })
    if (existing && existing.id !== id) return { error: 'SKU already exists' }

    const rawDesc = (formData.get('description') as string) || ''
    const imageUrl = (formData.get('imageUrl') as string)?.trim() || ''
    const cleanDesc = rawDesc.replace(/\[IMG:.*?\]\s*/, '').trim()
    const finalDescription = imageUrl ? `[IMG:${imageUrl}] ${cleanDesc}`.trim() : cleanDesc

    if (id) {
      // Security: verify ownership again before updating
      const product = await prisma.product.findUnique({ where: { id } })
      if (!product || product.storeId !== session.storeId) return { error: 'Product not found or unauthorized' }

      const productName = formData.get('name') as string
      await prisma.product.update({
        where: { id },
        data: {
          name: productName,
          slug: buildProductSlug(productName, sku),
          sku,
          categoryId: formData.get('categoryId') as string,
          description: finalDescription,
          costPrice: parseFloat(formData.get('costPrice') as string),
          sellingPrice: parseFloat(formData.get('sellingPrice') as string),
          minimumStock: parseInt(formData.get('minimumStock') as string, 10),
          unit: formData.get('unit') as string,
          imageUrl: ((formData.get('imageUrl') as string) || '').trim() || null,
          sizes: ((formData.get('sizes') as string) || '').trim() || null,
          colors: ((formData.get('colors') as string) || '').trim() || null,
          specs: ((formData.get('specs') as string) || '').trim() || null,
          status: formData.get('status') as string,
        }
      })
    } else {
      const initialStock = parseInt(formData.get('currentStock') as string, 10)
      
      const productName = formData.get('name') as string
      const newProduct = await prisma.product.create({
        data: {
          storeId: session.storeId,
          categoryId: formData.get('categoryId') as string,
          name: productName,
          slug: buildProductSlug(productName, sku),
          sku,
          description: finalDescription,
          costPrice: parseFloat(formData.get('costPrice') as string),
          sellingPrice: parseFloat(formData.get('sellingPrice') as string),
          currentStock: initialStock,
          minimumStock: parseInt(formData.get('minimumStock') as string, 10),
          unit: formData.get('unit') as string,
          imageUrl: ((formData.get('imageUrl') as string) || '').trim() || null,
          sizes: ((formData.get('sizes') as string) || '').trim() || null,
          colors: ((formData.get('colors') as string) || '').trim() || null,
          specs: ((formData.get('specs') as string) || '').trim() || null,
        }
      })

      if (initialStock > 0) {
        await prisma.stockTransaction.create({
          data: {
            productId: newProduct.id,
            storeId: session.storeId,
            type: 'STOCK_IN',
            quantity: initialStock,
            previousStock: 0,
            newStock: initialStock,
            reason: 'Initial Stock',
            createdBy: session.userId as string
          }
        })
      }
    }

    revalidatePath('/store/products')
    revalidatePath('/store/low-stock')
    revalidatePath('/store/stock')
    return { success: true }
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Failed to save product' }
  }
}
