import { db } from "./init";
import { admins } from "./schema";
import bcrypt from "bcryptjs";

async function seed() {
  try {
    // Create default admin user
    const hashedPassword = await bcrypt.hash("admin@456", 12);

    await db
      .insert(admins)
      .values({
        username: "admin",
        password: hashedPassword,
      })
      .onDuplicateKeyUpdate({
        set: {
          password: hashedPassword,
        },
      });
  } catch (error: any) {
    // Silent error handling
  } finally {
    process.exit(0);
  }
}

seed();
