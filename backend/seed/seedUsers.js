import User from "../models/userModel.js";

/**
 * Seed default demo accounts for evaluation if they do not yet exist.
 */
export const seedUsersIfMissing = async () => {
  const adminEmail = "admin@shopease.com";
  const customerEmail = "customer@shopease.com";

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: "ShopEase Admin",
      email: adminEmail,
      password: process.env.DEMO_ADMIN_PASSWORD || "Admin@123",
      role: "admin",
    });
    console.log("Seeded default admin account (admin@shopease.com).");
  }

  const existingCustomer = await User.findOne({ email: customerEmail });
  if (!existingCustomer) {
    await User.create({
      name: "Demo Customer",
      email: customerEmail,
      password: process.env.DEMO_USER_PASSWORD || "Customer@123",
      role: "user",
    });
    console.log("Seeded default customer account (customer@shopease.com).");
  }
};
