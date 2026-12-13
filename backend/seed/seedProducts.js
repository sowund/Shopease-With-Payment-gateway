import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Product from "../models/productModel.js";
import { seedUsersIfMissing } from "./seedUsers.js";

export const initialProducts = [
  {
    name: "SoftBag",
    description:
      "Lightweight everyday tote crafted with durable water-resistant fabric and padded inner compartments.",
    price: 600,
    image: "/images/bag.png",
    category: "Accessories",
    stock: 25,
  },
  {
    name: "Headphone",
    description:
      "Wireless over-ear headphones delivering crisp studio sound, deep bass, and all-day comfort.",
    price: 1300,
    image: "/images/headphone.jpg",
    category: "Electronics",
    stock: 18,
  },
  {
    name: "Leather Jacket",
    description:
      "Tailored classic moto jacket with supple textured finish, metal zippers, and breathable lining.",
    price: 6000,
    image: "/images/jackent.jpg",
    category: "Outerwear",
    stock: 10,
  },
  {
    name: "Jeans",
    description:
      "Mid-rise slim tapered denim woven with comfort stretch for effortless daily wear.",
    price: 1400,
    image: "/images/jeans.jpg",
    category: "Apparel",
    stock: 30,
  },
];

/**
 * Seed the initial 4 products if the products collection is currently empty.
 */
export const seedProductsIfEmpty = async () => {
  const existingCount = await Product.countDocuments();
  if (existingCount === 0) {
    await Product.insertMany(initialProducts);
    console.log("Seeded initial 4 products into MongoDB.");
  }
};

const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectExecution) {
  dotenv.config({ path: "backend/config/config.env" });
  connectDB()
    .then(async () => {
      for (const product of initialProducts) {
        await Product.updateOne(
          { name: product.name },
          { $setOnInsert: product },
          { upsert: true }
        );
      }
      await seedUsersIfMissing();
      console.log("Database seed completed successfully.");
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error("Failed to seed database:", err.message);
      process.exit(1);
    });
}
