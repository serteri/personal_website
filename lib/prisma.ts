import { PrismaClient } from '@prisma/client';

// Bu bölüm, geliştirme ortamında sürekli yeni Prisma Client'lar
// oluşmasını engelleyen ve tipi güvenli hale getiren modern bir yöntemdir.

const prismaClientSingleton = () => {
    return new PrismaClient();
};

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const prisma = globalForPrisma.prisma ?? prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;