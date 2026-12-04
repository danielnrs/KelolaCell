import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const ownerUsername = (process.env.SEED_OWNER_USERNAME || "owner").toLowerCase();
  const ownerPassword = process.env.SEED_OWNER_PASSWORD || "Owner123!";
  const ownerName = process.env.SEED_OWNER_NAME || "Owner Konter";
  const ownerEmail = process.env.SEED_OWNER_EMAIL || "owner@kelolacell.local";

  const passwordHash = await bcrypt.hash(ownerPassword, 12);

  const owner = await prisma.user.upsert({
    where: { username: ownerUsername },
    update: {},
    create: {
      name: ownerName,
      username: ownerUsername,
      email: ownerEmail,
      passwordHash,
      role: "OWNER",
      isActive: true,
    },
  });

  await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "KelolaCell",
      address: "Jl. Raya Konter No. 1",
      whatsappNumber: "6281234567890",
      warrantyNote:
        "Barang yang sudah dibeli tidak dapat dikembalikan kecuali ada perjanjian garansi.",
      receiptFooter: "Terima kasih telah berbelanja di konter kami.",
    },
  });

  console.log(`Seed selesai. Akun Owner siap digunakan: ${owner.username}`);
}

main()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
