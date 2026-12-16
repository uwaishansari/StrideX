import Category from "../models/categoryModel.js";

// @desc    Add category
// @route   POST /api/category/add
export const addCategory = async (req, res) => {
  try {
    const { name, description, isActive } = req.body;

    if (!name) {
      return res.json({ success: false, message: "Category name is required" });
    }

    const exists = await Category.findOne({ name });
    if (exists) {
      return res.json({ success: false, message: "Category already exists" });
    }

    const newCategory = new Category({
      name,
      description,
      isActive: isActive !== undefined ? (isActive === "true" || isActive === true) : true,
    });

    await newCategory.save();
    res.json({ success: true, message: "Category added successfully", category: newCategory });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    List categories
// @route   GET /api/category/list
export const listCategories = async (req, res) => {
  try {
    const categories = await Category.find({}).sort({ name: 1 });
    res.json({ success: true, categories });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    Update category
// @route   POST /api/category/update
export const updateCategory = async (req, res) => {
  try {
    const { id, name, description, isActive } = req.body;

    if (!id || !name) {
      return res.json({ success: false, message: "ID and name are required" });
    }

    const category = await Category.findById(id);
    if (!category) {
      return res.json({ success: false, message: "Category not found" });
    }

    const exists = await Category.findOne({ name, _id: { $ne: id } });
    if (exists) {
      return res.json({ success: false, message: "Category name already exists" });
    }

    category.name = name;
    category.description = description || "";
    if (isActive !== undefined) {
      category.isActive = isActive === "true" || isActive === true;
    }
    await category.save();

    res.json({ success: true, message: "Category updated successfully", category });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    Remove category
// @route   POST /api/category/remove
export const removeCategory = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.json({ success: false, message: "Category ID is required" });
    }

    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) {
      return res.json({ success: false, message: "Category not found" });
    }

    res.json({ success: true, message: "Category removed successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
