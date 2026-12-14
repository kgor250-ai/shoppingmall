import { PrismaClient } from '@prisma/client'
import fs from 'node:fs'
import path from 'node:path'

// Ensure DATABASE_URL is defined in all environments, and use writable /tmp copy on Vercel serverless
function configureSqliteDatabaseUrl() {
  if (process.env.VERCEL && (!process.env.DATABASE_URL || process.env.DATABASE_URL.startsWith('file:'))) {
    const tmpDbPath = '/tmp/aurelia-dev.db'
    if (!fs.existsSync(tmpDbPath)) {
      const candidates = [
        path.join(process.cwd(), 'prisma', 'dev.db'),
        path.join(process.cwd(), 'dev.db'),
      ]
      const sourceDb = candidates.find((p) => fs.existsSync(p))
      if (sourceDb) {
        try {
          fs.copyFileSync(sourceDb, tmpDbPath)
        } catch {
          // Fall back cleanly if read-only destination fails
        }
      }
    }
    if (fs.existsSync(tmpDbPath)) {
      process.env.DATABASE_URL = `file:${tmpDbPath}`
      return
    }
  }

  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = 'file:./dev.db'
  }
}

configureSqliteDatabaseUrl()

const prismaClientSingleton = () => {
  try {
    return new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    })
  } catch {
    return new PrismaClient()
  }
}

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>
}

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma
