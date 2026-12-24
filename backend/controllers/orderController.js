import Order from "../models/orderModel.js";
import User from "../models/userModel.js";
import Coupon from "../models/couponModel.js";

// @desc    Place order via Cash on Delivery
// @route   POST /api/order/place
export const placeOrder = async (req, res) => {
  try {
    const { userId, items, amount, subtotal, couponCode, discount, address, paymentMethod, payment } = req.body;

    const orderData = new Order({
      userId,
      items,
      amount,
      subtotal: subtotal || amount,
      couponCode: couponCode || "",
      discount: discount || 0,
      address,
      paymentMethod: paymentMethod || "COD",
      payment: payment !== undefined ? payment : false,
      date: Date.now(),
    });

    await orderData.save();

    // If coupon was used, increment usedCount
    if (couponCode) {
      await Coupon.findOneAndUpdate(
        { code: couponCode.toUpperCase().trim() },
        { $inc: { usedCount: 1 } }
      );
    }

    // Clear cart data
    await User.findByIdAndUpdate(userId, { cartData: {} });

    res.json({ success: true, message: "Order Placed Successfully" });
  } catch (error) {
    console.error("Place Order Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// @desc    Get user orders
// @route   POST /api/order/userorders
export const userOrders = async (req, res) => {
  try {
    const { userId } = req.body;

    const orders = await Order.find({ userId }).sort({ date: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    console.error("Get User Orders Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// @desc    Get all orders for Admin
// @route   GET /api/order/list
export const allOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ date: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    console.error("Get All Orders Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// @desc    Update order status / payment
// @route   POST /api/order/status
export const updateStatus = async (req, res) => {
  try {
    const { orderId, status, payment } = req.body;

    const updateData = {};
    if (status !== undefined) updateData.status = status;
    if (payment !== undefined) {
      updateData.payment = payment === "true" || payment === true;
    }

    const updated = await Order.findByIdAndUpdate(orderId, updateData, { new: true });
    if (!updated) {
      return res.json({ success: false, message: "Order not found" });
    }

    res.json({ success: true, message: "Order updated successfully" });
  } catch (error) {
    console.error("Update Status Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// @desc    Cancel user's own order (only before shipping)
// @route   POST /api/order/cancel
export const cancelOrder = async (req, res) => {
  try {
    const { userId, orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: "Order ID is required" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (String(order.userId) !== String(userId)) {
      return res.status(403).json({ success: false, message: "Not authorized to cancel this order" });
    }

    if (order.status === "Cancelled") {
      return res.json({ success: false, message: "Order is already cancelled" });
    }

    const cancellableStatuses = ["Order Placed", "Packing"];
    if (!cancellableStatuses.includes(order.status)) {
      return res.json({
        success: false,
        message: `Order cannot be cancelled once it is "${order.status}"`,
      });
    }

    order.status = "Cancelled";
    await order.save();

    res.json({ success: true, message: "Order cancelled successfully", order });
  } catch (error) {
    console.error("Cancel Order Error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};
