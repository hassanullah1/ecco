
import { PrismaClient } from "../../../generated/prisma"; // adjust path if generated folder is different

// Prevent multiple PrismaClient instances in dev (Next.js hot reload)
const globalForPrisma = globalThis;

let prisma;
if (!globalForPrisma.prisma) {
  globalForPrisma.prisma = new PrismaClient();
}

prisma = globalForPrisma.prisma;

export default prisma;
