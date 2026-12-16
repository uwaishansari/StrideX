import Review from "../models/reviewModel.js";

// @desc    Add a product review
// @route   POST /api/review/add
export const addReview = async (req, res) => {
  try {
    const { productId, productName, customerName, rating, comment } = req.body;
    if (!productId || !productName || !customerName || !rating || !comment) {
      return res.json({ success: false, message: "Please provide all required review fields" });
    }

    const review = new Review({
      productId,
      productName,
      customerName,
      rating,
      comment,
      status: "Approved",
      date: Date.now()
    });

    await review.save();
    res.json({ success: true, message: "Review submitted successfully!" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    List all reviews (Admin only)
// @route   GET /api/review/list
export const listAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find({}).sort({ date: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    Update review status (Admin only)
// @route   POST /api/review/status
export const updateReviewStatus = async (req, res) => {
  try {
    const { reviewId, status } = req.body;
    if (!reviewId || !status) {
      return res.json({ success: false, message: "Review ID and Status are required" });
    }

    const updated = await Review.findByIdAndUpdate(reviewId, { status }, { new: true });
    if (!updated) {
      return res.json({ success: false, message: "Review not found" });
    }

    res.json({ success: true, message: `Review marked as ${status}` });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    Delete a review (Admin only)
// @route   POST /api/review/delete
export const deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.body;
    if (!reviewId) {
      return res.json({ success: false, message: "Review ID is required" });
    }

    await Review.findByIdAndDelete(reviewId);
    res.json({ success: true, message: "Review deleted successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    Get reviews for a specific product (Public)
// @route   GET /api/review/product/:productId
export const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const reviews = await Review.find({ productId: Number(productId), status: "Approved" }).sort({ date: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
