import Brand from "../models/brandModel.js";

// @desc    Add brand
// @route   POST /api/brand/add
export const addBrand = async (req, res) => {
  try {
    const { name, description, isActive } = req.body;

    if (!name) {
      return res.json({ success: false, message: "Brand name is required" });
    }

    const exists = await Brand.findOne({ name });
    if (exists) {
      return res.json({ success: false, message: "Brand already exists" });
    }

    const newBrand = new Brand({
      name,
      description,
      isActive: isActive !== undefined ? (isActive === "true" || isActive === true) : true,
    });

    await newBrand.save();
    res.json({ success: true, message: "Brand added successfully", brand: newBrand });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    List brands
// @route   GET /api/brand/list
export const listBrands = async (req, res) => {
  try {
    const brands = await Brand.find({}).sort({ name: 1 });
    res.json({ success: true, brands });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    Update brand
// @route   POST /api/brand/update
export const updateBrand = async (req, res) => {
  try {
    const { id, name, description, isActive } = req.body;

    if (!id || !name) {
      return res.json({ success: false, message: "ID and name are required" });
    }

    const brand = await Brand.findById(id);
    if (!brand) {
      return res.json({ success: false, message: "Brand not found" });
    }

    const exists = await Brand.findOne({ name, _id: { $ne: id } });
    if (exists) {
      return res.json({ success: false, message: "Brand name already exists" });
    }

    brand.name = name;
    brand.description = description || "";
    if (isActive !== undefined) {
      brand.isActive = isActive === "true" || isActive === true;
    }
    await brand.save();

    res.json({ success: true, message: "Brand updated successfully", brand });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    Remove brand
// @route   POST /api/brand/remove
export const removeBrand = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.json({ success: false, message: "Brand ID is required" });
    }

    const deleted = await Brand.findByIdAndDelete(id);
    if (!deleted) {
      return res.json({ success: false, message: "Brand not found" });
    }

    res.json({ success: true, message: "Brand removed successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
