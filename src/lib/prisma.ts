import { PrismaClient } from '@prisma/client'
import fs from 'node:fs'
import path from 'node:path'

function resolveDatabaseUrl(): string {
  // Respect non-file external URLs (e.g., PostgreSQL / Neon / Supabase) if configured in env
  const envUrl = process.env.DATABASE_URL
  if (envUrl && !envUrl.startsWith('file:')) {
    return envUrl
  }

  // On Vercel / AWS Lambda, copy bundled read-only prisma/dev.db to writable /tmp/dev.db
  const isServerless = Boolean(process.env.VERCEL) || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME)

  if (isServerless) {
    const tmpDbPath = '/tmp/dev.db'
    if (!fs.existsSync(/*turbopackIgnore: true*/ tmpDbPath)) {
      const sourceDb = path.join(/*turbopackIgnore: true*/ process.cwd(), 'prisma', 'dev.db')
      try {
        if (fs.existsSync(/*turbopackIgnore: true*/ sourceDb)) {
          fs.copyFileSync(/*turbopackIgnore: true*/ sourceDb, /*turbopackIgnore: true*/ tmpDbPath)
        }
      } catch {
        // Ignore copy failure on read-only paths
      }
    }

    if (fs.existsSync(/*turbopackIgnore: true*/ tmpDbPath)) {
      const tmpUrl = `file:${tmpDbPath}`
      process.env.DATABASE_URL = tmpUrl
      return tmpUrl
    }
  }

  if (!process.env.DATABASE_URL) {
    const localDbPath = path.join(process.cwd(), 'prisma', 'dev.db')
    const localUrl = `file:${localDbPath}`
    process.env.DATABASE_URL = localUrl
    return localUrl
  }

  return process.env.DATABASE_URL
}

const resolvedUrl = resolveDatabaseUrl()

const prismaClientSingleton = () => {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    datasources: {
      db: {
        url: resolvedUrl,
      },
    },
  })
}

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>
}

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma
