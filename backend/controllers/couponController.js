import Coupon from "../models/couponModel.js";

// @desc    Validate coupon and calculate discount
// @route   POST /api/coupon/validate
export const validateCoupon = async (req, res) => {
  try {
    const { code } = req.body;
    const subtotal = req.body.subtotal !== undefined ? req.body.subtotal : req.body.cartAmount;

    if (!code || !code.trim()) {
      return res.json({ success: false, message: "Please enter a coupon code." });
    }

    const cleanCode = code.toUpperCase().trim();
    const coupon = await Coupon.findOne({ code: cleanCode });

    if (!coupon) {
      return res.json({
        success: false,
        message: `Invalid coupon code: "${cleanCode}".`,
      });
    }

    if (!coupon.status) {
      return res.json({
        success: false,
        message: `Coupon ${coupon.code} is currently inactive.`,
      });
    }

    // Check expiry
    if (coupon.expiryDate) {
      const today = new Date();
      if (today > new Date(coupon.expiryDate)) {
        return res.json({
          success: false,
          message: `Coupon ${coupon.code} expired on ${new Date(
            coupon.expiryDate
          ).toLocaleDateString()}.`,
        });
      }
    }

    // Check usage limit
    if (coupon.usageLimit && coupon.usageLimit > 0) {
      if (coupon.usedCount >= coupon.usageLimit) {
        return res.json({
          success: false,
          message: `Coupon ${coupon.code} usage limit has been reached.`,
        });
      }
    }

    // Check minimum spend
    const currentSubtotal = Number(subtotal) || 0;
    if (currentSubtotal < coupon.minSpend) {
      return res.json({
        success: false,
        message: `Minimum purchase of ₹${coupon.minSpend} required to use code ${coupon.code}.`,
      });
    }

    // Calculate discount
    let discount = 0;
    if (coupon.discountType === "percentage") {
      discount = Math.round((currentSubtotal * coupon.discountValue) / 100);
      if (coupon.maxDiscount && coupon.maxDiscount > 0 && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      // Fixed
      discount = Math.min(coupon.discountValue, currentSubtotal);
    }

    if (discount <= 0) {
      return res.json({
        success: false,
        message: "Coupon could not be applied to this cart total.",
      });
    }

    return res.json({
      success: true,
      message: `Coupon ${coupon.code} applied successfully!`,
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minSpend: coupon.minSpend,
        maxDiscount: coupon.maxDiscount,
      },
      discount,
    });
  } catch (error) {
    console.error("Validate Coupon Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// @desc    Get active coupons for users (to display in dropdown)
// @route   GET /api/coupon/active
export const getActiveCoupons = async (req, res) => {
  try {
    const now = new Date();
    const coupons = await Coupon.find({
      status: true,
      $or: [{ expiryDate: null }, { expiryDate: { $gte: now } }],
    }).sort({ minSpend: 1 });

    // Filter out if usageLimit reached
    const available = coupons.filter(
      (c) => !c.usageLimit || c.usageLimit <= 0 || c.usedCount < c.usageLimit
    );

    res.json({ success: true, coupons: available });
  } catch (error) {
    console.error("Get Active Coupons Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// @desc    Get all coupons (Admin)
// @route   GET /api/coupon/list
export const getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find({}).sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (error) {
    console.error("Get All Coupons Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// @desc    Add coupon (Admin)
// @route   POST /api/coupon/add
export const addCoupon = async (req, res) => {
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      minSpend,
      maxDiscount,
      usageLimit,
      expiryDate,
      status,
    } = req.body;

    if (!code || !discountValue) {
      return res.json({
        success: false,
        message: "Code and Discount Value are required.",
      });
    }

    const cleanCode = code.toUpperCase().trim();
    const existing = await Coupon.findOne({ code: cleanCode });
    if (existing) {
      return res.json({
        success: false,
        message: `Coupon with code "${cleanCode}" already exists.`,
      });
    }

    const newCoupon = new Coupon({
      code: cleanCode,
      description: description || "",
      discountType: discountType || "percentage",
      discountValue: Number(discountValue),
      minSpend: Number(minSpend) || 0,
      maxDiscount: maxDiscount ? Number(maxDiscount) : null,
      usageLimit: usageLimit ? Number(usageLimit) : null,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      status: status !== undefined ? Boolean(status) : true,
    });

    await newCoupon.save();
    res.json({ success: true, message: "Coupon created successfully!", coupon: newCoupon });
  } catch (error) {
    console.error("Add Coupon Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// @desc    Update coupon (Admin)
// @route   POST /api/coupon/update
export const updateCoupon = async (req, res) => {
  try {
    const {
      id,
      description,
      discountType,
      discountValue,
      minSpend,
      maxDiscount,
      usageLimit,
      expiryDate,
      status,
    } = req.body;

    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return res.json({ success: false, message: "Coupon not found." });
    }

    if (description !== undefined) coupon.description = description;
    if (discountType !== undefined) coupon.discountType = discountType;
    if (discountValue !== undefined) coupon.discountValue = Number(discountValue);
    if (minSpend !== undefined) coupon.minSpend = Number(minSpend);
    if (maxDiscount !== undefined)
      coupon.maxDiscount = maxDiscount ? Number(maxDiscount) : null;
    if (usageLimit !== undefined)
      coupon.usageLimit = usageLimit ? Number(usageLimit) : null;
    if (expiryDate !== undefined)
      coupon.expiryDate = expiryDate ? new Date(expiryDate) : null;
    if (status !== undefined) coupon.status = Boolean(status);

    await coupon.save();
    res.json({ success: true, message: "Coupon updated successfully!", coupon });
  } catch (error) {
    console.error("Update Coupon Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// @desc    Delete coupon (Admin)
// @route   POST /api/coupon/delete
export const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.body;
    await Coupon.findByIdAndDelete(id);
    res.json({ success: true, message: "Coupon deleted successfully." });
  } catch (error) {
    console.error("Delete Coupon Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// @desc    Toggle coupon status (Admin)
// @route   POST /api/coupon/toggle
export const toggleCouponStatus = async (req, res) => {
  try {
    const { id } = req.body;
    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return res.json({ success: false, message: "Coupon not found." });
    }
    coupon.status = !coupon.status;
    await coupon.save();
    res.json({
      success: true,
      message: `Coupon is now ${coupon.status ? "Active" : "Inactive"}.`,
      coupon,
    });
  } catch (error) {
    console.error("Toggle Coupon Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};
