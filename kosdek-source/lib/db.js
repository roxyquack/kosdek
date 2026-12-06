import { PrismaClient } from '@prisma/client';

export const db = globalThis.kosdekPrisma ?? new PrismaClient({ datasourceUrl: process.env.DATABASE_URL || 'file:./kosdek.db' });
if (process.env.NODE_ENV !== 'production') globalThis.kosdekPrisma = db;
