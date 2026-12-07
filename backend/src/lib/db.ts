import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

const globalDb = globalThis as typeof globalThis & { inventoryDb?: PrismaClient };

export function db() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('Configure DATABASE_URL no backend.');
  return globalDb.inventoryDb ??= new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
}
