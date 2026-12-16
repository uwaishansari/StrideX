import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Product from "../models/productModel.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env variables
dotenv.config({ path: path.join(__dirname, "../.env") });

const seedDB = async () => {
  try {
    await connectDB();

    // Read products JSON
    const productsPath = path.join(__dirname, "../data/products.json");
    const products = JSON.parse(fs.readFileSync(productsPath, "utf-8"));

    // Clear collection
    await Product.deleteMany();
    console.log("Existing products cleared.");

    // Seed products
    await Product.insertMany(products);
    console.log(`${products.length} products seeded successfully!`);

    process.exit(0);
  } catch (error) {
    console.error(`Error seeding database: ${error.message}`);
    process.exit(1);
  }
};

seedDB();
