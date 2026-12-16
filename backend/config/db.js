import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Category from "../models/categoryModel.js";
import Brand from "../models/brandModel.js";
import Product from "../models/productModel.js";
import Review from "../models/reviewModel.js";
import Coupon from "../models/couponModel.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Seed default products if none exist
    const prodCount = await Product.countDocuments();
    if (prodCount === 0) {
      const productsPath = path.join(__dirname, "../data/products.json");
      if (fs.existsSync(productsPath)) {
        const defaultProducts = JSON.parse(fs.readFileSync(productsPath, "utf-8"));
        await Product.insertMany(defaultProducts);
        console.log(`Seeded ${defaultProducts.length} default products successfully!`);
      }
    }

    // Seed default categories if none exist
    const count = await Category.countDocuments();
    if (count === 0) {
      const defaultCats = [
        { name: "Running", description: "High-performance running shoes designed for speed and endurance." },
        { name: "Casual", description: "Sleek lifestyle sneakers for everyday comfort and street style." },
        { name: "Training", description: "Versatile training shoes with supportive grip for workout sessions." },
        { name: "Basketball", description: "High-top basketball boots offering maximum ankle support." },
        { name: "Walking", description: "Lightweight walking shoes featuring extra cushioning for soft steps." },
        { name: "Outdoor", description: "Rugged adventure shoes built for rough terrains and hiking." },
        { name: "Sports", description: "General athletic footwear suitable for multiple sports disciplines." }
      ];
      await Category.insertMany(defaultCats);
      console.log("Seeded default categories successfully!");
    }

    // Seed brands from products dynamically
    try {
      const distinctBrands = await Product.distinct("brand");
      let seededCount = 0;
      for (const brandName of distinctBrands) {
        if (!brandName) continue;
        const trimmedName = brandName.trim();
        const exists = await Brand.findOne({ name: { $regex: new RegExp(`^${trimmedName}$`, 'i') } });
        if (!exists) {
          await Brand.create({
            name: trimmedName,
            description: `${trimmedName} footwear brand.`,
            isActive: true
          });
          seededCount++;
        }
      }
      if (seededCount > 0) {
        console.log(`Dynamic Seed: Added ${seededCount} brand(s) from existing products to Brand CRUD.`);
      }
    } catch (err) {
      console.error("Error seeding brands dynamically:", err.message);
    }

    // Seed mock reviews dynamically
    try {
      const reviewsCount = await Review.countDocuments();
      if (reviewsCount === 0) {
        const product = await Product.findOne({});
        const prodId = product ? product.id : 1;
        const prodName = product ? product.name : "Nike Mens Court Royale";
        
        const defaultReviews = [
          {
            productId: prodId,
            productName: prodName,
            customerName: "test",
            rating: 5,
            comment: "In this range this is a best and value for money shoe.",
            status: "Approved",
            date: Date.now() - 172800000
          },
          {
            productId: prodId,
            productName: prodName,
            customerName: "mohd rafi",
            rating: 4,
            comment: "Good comfort and traction, highly recommended for running.",
            status: "Approved",
            date: Date.now() - 345600000
          }
        ];
        await Review.insertMany(defaultReviews);
        console.log("Seeded default product reviews successfully!");
      }
    } catch (err) {
      console.error("Error seeding product reviews:", err.message);
    }

    // Seed default coupons if none exist
    try {
      const couponCount = await Coupon.countDocuments();
      if (couponCount === 0) {
        const defaultCoupons = [
          {
            code: "WELCOME10",
            description: "Welcome offer: 10% OFF on all shoes",
            discountType: "percentage",
            discountValue: 10,
            minSpend: 500,
            maxDiscount: 1000,
            usageLimit: 500,
            expiryDate: new Date("2026-12-31"),
            status: true,
          },
          {
            code: "FLAT500",
            description: "Flat ₹500 OFF on orders above ₹2,500",
            discountType: "fixed",
            discountValue: 500,
            minSpend: 2500,
            maxDiscount: null,
            usageLimit: 200,
            expiryDate: new Date("2026-12-31"),
            status: true,
          },
          {
            code: "STRIDEX20",
            description: "Special 20% OFF on premium footwear",
            discountType: "percentage",
            discountValue: 20,
            minSpend: 1500,
            maxDiscount: 1500,
            usageLimit: 100,
            expiryDate: new Date("2026-12-31"),
            status: true,
          },
        ];
        await Coupon.insertMany(defaultCoupons);
        console.log("Seeded default coupons successfully!");
      }
    } catch (err) {
      console.error("Error seeding default coupons:", err.message);
    }
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
