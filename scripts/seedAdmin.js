// Script to seed the default admin user
// Run with: node scripts/seedAdmin.js

import { seedAdminUser } from "../libs/seedAdmin.js";

async function runSeed() {
  try {
    console.log("Starting admin user seeding...");
    await seedAdminUser();
    console.log("Admin user seeding completed successfully");
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed admin user:", error);
    process.exit(1);
  }
}

runSeed();