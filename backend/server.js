import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";
import Product from "./models/productModel.js";
import { seedProductsIfEmpty } from "./seed/seedProducts.js";
import { seedUsersIfMissing } from "./seed/seedUsers.js";

dotenv.config({ path: "backend/config/config.env" });

const port = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectDB();
    await seedProductsIfEmpty();
    await Product.updateMany(
      { stock: { $exists: false } },
      { $set: { stock: 25 } }
    );
    await seedUsersIfMissing();
  } catch (error) {
    console.error("Database initialization warning:", error.message);
  }

  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
};

startServer();
