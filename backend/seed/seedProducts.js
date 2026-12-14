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
  {
    name: "Minimalist Leather Wallet",
    description:
      "Slim RFID-blocking bifold wallet crafted from full-grain vegetable-tanned leather with 6 card slots.",
    price: 950,
    image: "/images/wallet.jpg",
    category: "Accessories",
    stock: 40,
  },
  {
    name: "Classic Chronograph Watch",
    description:
      "Brushed stainless steel minimalist chronograph with sapphire crystal and genuine leather strap.",
    price: 4200,
    image: "/images/watch.jpg",
    category: "Accessories",
    stock: 15,
  },
  {
    name: "Smart Fitness Watch",
    description:
      "AMOLED health and fitness tracker with continuous heart-rate monitoring, GPS, and 7-day battery life.",
    price: 3500,
    image: "/images/smartwatch.jpg",
    category: "Electronics",
    stock: 22,
  },
  {
    name: "Portable Bluetooth Speaker",
    description:
      "Compact IPX7 waterproof wireless speaker delivering 360-degree rich audio and 12-hour playtime.",
    price: 2100,
    image: "/images/speaker.jpg",
    category: "Electronics",
    stock: 28,
  },
  {
    name: "Wool Trench Coat",
    description:
      "Double-breasted tailored wool-blend overcoat with horn buttons and a removable waist belt.",
    price: 7500,
    image: "/images/trench-coat.jpg",
    category: "Outerwear",
    stock: 12,
  },
  {
    name: "Quilted Puffer Vest",
    description:
      "Lightweight insulated matte-finish puffer vest designed for effortless layering in cool weather.",
    price: 2800,
    image: "/images/puffer-vest.jpg",
    category: "Outerwear",
    stock: 20,
  },
  {
    name: "Classic Oxford Shirt",
    description:
      "Crisp breathable 100% organic cotton button-down shirt tailored for both casual and formal wear.",
    price: 1600,
    image: "/images/oxford-shirt.svg",
    category: "Apparel",
    stock: 35,
  },
  {
    name: "Merino Knit Sweater",
    description:
      "Fine-gauge 100% merino wool crewneck sweater with ribbed cuffs and a soft, pill-resistant finish.",
    price: 2400,
    image: "/images/sweater.svg",
    category: "Apparel",
    stock: 24,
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
