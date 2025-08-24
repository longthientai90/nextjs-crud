import connectMongoDB from "./mongodb";
import User from "../models/user";

export async function seedAdminUser() {
  try {
    await connectMongoDB();
    
    // Check if admin user already exists
    const existingAdmin = await User.findOne({ username: "admin" });
    
    if (existingAdmin) {
      console.log("Admin user already exists");
      return existingAdmin;
    }

    // Create default admin user
    const adminUser = new User({
      username: "admin",
      password: "admin123" // This will be hashed by the pre-save middleware
    });

    await adminUser.save();
    console.log("Default admin user created successfully");
    return adminUser;
    
  } catch (error) {
    console.error("Error seeding admin user:", error);
    throw error;
  }
}

// Function to create admin user if it doesn't exist
export async function ensureAdminUser() {
  try {
    await connectMongoDB();
    
    const adminExists = await User.findOne({ username: "admin" });
    
    if (!adminExists) {
      await seedAdminUser();
    }
    
    return true;
  } catch (error) {
    console.error("Error ensuring admin user exists:", error);
    return false;
  }
}