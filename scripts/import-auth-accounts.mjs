import { readFile } from "node:fs/promises";
import { PrismaClient } from "@prisma/client";

const [filename] = process.argv.slice(2);
if (!filename || process.env.DB_MODE !== "real" || !process.env.DATABASE_URL) {
  throw new Error("Set DB_MODE=real and DATABASE_URL, then pass the verified legacy account JSON file.");
}

const { users } = JSON.parse(await readFile(filename, "utf8"));
if (!Array.isArray(users)) throw new Error("The legacy file must contain a users array.");

const accounts = users.map((user, index) => {
  const { id, name, email, salt, passwordHash, guest } = user ?? {};
  if (guest !== false || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)
    || typeof name !== "string" || !name.trim() || name.length > 40
    || typeof email !== "string" || email.length > 200 || email !== email.trim().toLowerCase() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || !/^[0-9a-f]{32}$/.test(salt) || !/^[0-9a-f]{128}$/.test(passwordHash)) {
    throw new Error(`Invalid account at users[${index}].`);
  }
  return { id, name, email, salt, passwordHash };
});

const prisma = new PrismaClient();
try {
  const count = await prisma.$transaction(async (tx) => {
    let inserted = 0;
    for (const [index, account] of accounts.entries()) {
      const existing = await tx.authAccount.findUnique({ where: { email: account.email } });
      if (!existing) {
        await tx.authAccount.create({ data: account });
        inserted++;
      } else if (existing.id !== account.id || existing.salt !== account.salt || existing.passwordHash !== account.passwordHash) {
        throw new Error(`Account conflict at users[${index}]. No accounts were imported.`);
      }
    }
    return inserted;
  });
  console.log(`Imported ${count} account(s). Existing sessions require a new login.`);
} finally {
  await prisma.$disconnect();
}
