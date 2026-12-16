import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  productId: {
    type: Number,
    required: true
  },
  productName: {
    type: String,
    required: true
  },
  customerName: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: true
  },
  status: {
    type: String,
    required: true,
    default: "Approved" // "Approved", "Pending", "Rejected"
  },
  date: {
    type: Number,
    required: true,
    default: Date.now
  }
});

const Review = mongoose.models.Review || mongoose.model("Review", reviewSchema);

export default Review;
