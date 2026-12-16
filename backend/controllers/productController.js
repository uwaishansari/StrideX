import Product from "../models/productModel.js";

// @desc    Get all products
// @route   GET /api/products
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({});
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add product (Admin)
// @route   POST /api/products/add
export const addProduct = async (req, res) => {
  try {
    const {
      name,
      brand,
      category,
      gender,
      price,
      rating,
      reviews,
      stock,
      sizes,
      images,
      description,
      isNew,
      bestSeller,
    } = req.body;

    // Auto-increment id
    const maxProduct = await Product.findOne().sort({ id: -1 });
    const newId = maxProduct ? maxProduct.id + 1 : 1;

    // Parse sizes & images if sent as strings (e.g. from postman or simple form-data)
    const parsedSizes = Array.isArray(sizes)
      ? sizes
      : typeof sizes === "string"
      ? JSON.parse(sizes)
      : [];
    const parsedImages = Array.isArray(images)
      ? images
      : typeof images === "string"
      ? JSON.parse(images)
      : [];

    const newProduct = new Product({
      id: newId,
      name,
      brand,
      category,
      gender,
      price: Number(price),
      rating: rating ? Number(rating) : 4.5,
      reviews: reviews ? Number(reviews) : 10,
      stock: stock ? Number(stock) : 10,
      sizes: parsedSizes.map(Number),
      images: parsedImages,
      description,
      isNew: isNew === "true" || isNew === true,
      bestSeller: bestSeller === "true" || bestSeller === true,
    });

    await newProduct.save();
    res.json({ success: true, message: "Product Added Successfully", product: newProduct });
  } catch (error) {
    console.error("Add Product Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// @desc    Remove product (Admin)
// @route   POST /api/products/remove
export const removeProduct = async (req, res) => {
  try {
    const { id } = req.body;
    
    await Product.findOneAndDelete({ id: Number(id) });
    res.json({ success: true, message: "Product Removed Successfully" });
  } catch (error) {
    console.error("Remove Product Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// @desc    Update product (Admin)
// @route   POST /api/products/update
export const updateProduct = async (req, res) => {
  try {
    const {
      id,
      name,
      brand,
      category,
      gender,
      price,
      stock,
      sizes,
      images,
      description,
      isNew,
      bestSeller,
    } = req.body;

    const parsedSizes = Array.isArray(sizes)
      ? sizes
      : typeof sizes === "string"
      ? JSON.parse(sizes)
      : [];
    const parsedImages = Array.isArray(images)
      ? images
      : typeof images === "string"
      ? JSON.parse(images)
      : [];

    const updatedProduct = await Product.findOneAndUpdate(
      { id: Number(id) },
      {
        name,
        brand,
        category,
        gender,
        price: Number(price),
        stock: Number(stock),
        sizes: parsedSizes.map(Number),
        images: parsedImages,
        description,
        isNew: isNew === "true" || isNew === true,
        bestSeller: bestSeller === "true" || bestSeller === true,
      },
      { new: true }
    );

    if (updatedProduct) {
      res.json({ success: true, message: "Product Updated Successfully", product: updatedProduct });
    } else {
      res.json({ success: false, message: "Product not found" });
    }
  } catch (error) {
    console.error("Update Product Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};
