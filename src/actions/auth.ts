'use server'

import prisma from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { setAuthCookie, clearAuthCookie } from '@/lib/auth'
import { redirect } from 'next/navigation'

// Fallback accounts if database is not reachable on serverless (Vercel)
const DEMO_ACCOUNTS: Record<string, { pass: string; role: string; name: string; storeId?: string }> = {
  'admin1@gmail.com': { pass: 'admin123', role: 'ADMIN', name: 'Mall Administrator' },
  'owner1@gmail.com': { pass: 'owner123', role: 'STORE_OWNER', name: 'Store Owner', storeId: 'store-1' },
  'customer1@gmail.com': { pass: 'customer123', role: 'CUSTOMER', name: 'Gor Kishan' },
}

export async function loginAction(prevState: unknown, formData: FormData) {
  let targetRedirect = '/'

  try {
    let email = formData.get('email') as string
    let password = formData.get('password') as string

    if (!email || !password) {
      return { error: 'Email and password are required' }
    }

    email = email.trim().toLowerCase()
    password = password.trim()

    // Handle intentional typo for demo credentials
    if (email === 'owenr1@gmail.com') {
      email = 'owner1@gmail.com'
    }

    let user: any = null

    // Try finding user in Prisma database
    try {
      user = await prisma.user.findUnique({
        where: { email },
        include: {
          stores: true,
        },
      })
    } catch (dbError) {
      console.warn('Prisma database query failed, falling back to demo credentials:', dbError)
    }

    if (user) {
      if (user.status !== 'ACTIVE') {
        return { error: 'Account is deactivated' }
      }

      const isPasswordValid = await bcrypt.compare(password, user.passwordHash)
      if (!isPasswordValid) {
        return { error: 'Invalid credentials' }
      }

      const storeId = user.stores && user.stores.length > 0 ? user.stores[0].id : null

      if (user.role === 'STORE_OWNER' && !storeId) {
        return { error: 'No store assigned to your account. Contact Administrator.' }
      }

      await setAuthCookie({
        userId: user.id,
        role: user.role,
        email: user.email,
        name: user.name,
        storeId: user.role === 'STORE_OWNER' ? storeId : null,
      })

      const redirectTo = formData.get('redirectTo') as string | null
      const isSafeAdminRedirect = redirectTo && redirectTo.startsWith('/admin') && user.role === 'ADMIN'
      const isSafeStoreRedirect = redirectTo && redirectTo.startsWith('/store') && user.role === 'STORE_OWNER'

      if (isSafeAdminRedirect || isSafeStoreRedirect) {
        targetRedirect = redirectTo!
      } else if (user.role === 'ADMIN') {
        targetRedirect = '/admin'
      } else if (user.role === 'STORE_OWNER') {
        targetRedirect = '/store'
      } else {
        targetRedirect = '/'
      }
    } else {
      // Check fallback demo accounts for live deployments
      const demo = DEMO_ACCOUNTS[email]
      if (demo && demo.pass === password) {
        await setAuthCookie({
          userId: `demo-${email}`,
          role: demo.role,
          email,
          name: demo.name,
          storeId: demo.storeId || null,
        })

        const redirectTo = formData.get('redirectTo') as string | null
        const isSafeAdminRedirect = redirectTo && redirectTo.startsWith('/admin') && demo.role === 'ADMIN'
        const isSafeStoreRedirect = redirectTo && redirectTo.startsWith('/store') && demo.role === 'STORE_OWNER'

        if (isSafeAdminRedirect || isSafeStoreRedirect) {
          targetRedirect = redirectTo!
        } else if (demo.role === 'ADMIN') {
          targetRedirect = '/admin'
        } else if (demo.role === 'STORE_OWNER') {
          targetRedirect = '/store'
        } else {
          targetRedirect = '/'
        }
      } else {
        return { error: 'Invalid credentials. Please verify your email and password.' }
      }
    }
  } catch (err: any) {
    if (err?.message === 'NEXT_REDIRECT' || err?.digest?.includes('NEXT_REDIRECT')) {
      throw err
    }
    console.error('Unhandled loginAction error:', err)
    return { error: 'An unexpected server error occurred during sign in. Please try again.' }
  }

  // Redirect outside try block to avoid catching NEXT_REDIRECT
  redirect(targetRedirect)
}

export async function logoutAction() {
  await clearAuthCookie()
  redirect('/login')
}
