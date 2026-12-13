import mongoose from "mongoose";
import Order from "../models/orderModel.js";

/**
 * GET /api/v1/orders/my
 * Fetch orders belonging to the authenticated user (matched by userId or email).
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      $or: [{ userId: req.user._id }, { customerEmail: req.user.email }],
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/orders/:id
 * Fetch order details by MongoDB _id or Razorpay order ID.
 */
export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { razorpayOrderId: id };

    const order = await Order.findOne(query);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};
