import Product from "../models/productModel.js";
import Order from "../models/orderModel.js";
import {
  getRazorpayInstance,
  verifyRazorpaySignature,
} from "../services/razorpayService.js";

/**
 * POST /api/v1/payment/process
 * Validate stock, calculate total from MongoDB product prices,
 * create a Razorpay order, and persist the pending order in MongoDB.
 */
export const processPayment = async (req, res, next) => {
  try {
    const { items, customerName, customerEmail, shippingAddress } = req.body;

    if (!customerName || !customerName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer name is required.",
      });
    }

    if (!customerEmail || !customerEmail.includes("@")) {
      return res.status(400).json({
        success: false,
        message: "A valid customer email is required.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart must contain at least one product.",
      });
    }

    const productIds = items.map((item) => item.productId);
    const dbProducts = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(
      dbProducts.map((product) => [product._id.toString(), product])
    );

    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const dbProduct = productMap.get(String(item.productId));
      const quantity = Number(item.quantity);

      if (!dbProduct) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.productId}`,
        });
      }

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid quantity for ${dbProduct.name}.`,
        });
      }

      const availableStock = dbProduct.stock ?? 25;
      if (availableStock < quantity) {
        return res.status(400).json({
          success: false,
          message:
            availableStock === 0
              ? `${dbProduct.name} is currently out of stock.`
              : `Only ${availableStock} unit(s) of ${dbProduct.name} left in stock.`,
        });
      }

      totalAmount += dbProduct.price * quantity;
      orderItems.push({
        productId: dbProduct._id,
        name: dbProduct.name,
        quantity,
        price: dbProduct.price,
      });
    }

    const razorpay = getRazorpayInstance();
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `shopease_${Date.now()}`,
    });

    const sanitizedAddress = {
      addressLine: shippingAddress?.addressLine?.trim() || "",
      city: shippingAddress?.city?.trim() || "",
      state: shippingAddress?.state?.trim() || "",
      pincode: shippingAddress?.pincode?.trim() || "",
    };

    const savedOrder = await Order.create({
      userId: req.user?._id || null,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim().toLowerCase(),
      shippingAddress: sanitizedAddress,
      products: orderItems,
      totalAmount,
      razorpayOrderId: razorpayOrder.id,
      paymentStatus: "pending",
      orderStatus: "Processing",
    });

    return res.status(200).json({
      success: true,
      order: razorpayOrder,
      dbOrderId: savedOrder._id,
      totalAmount,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/getkey
 * Expose only the public Razorpay Key ID to the frontend.
 */
export const getKey = (req, res) => {
  res.status(200).json({
    key: process.env.RAZORPAY_API_KEY?.trim(),
  });
};

/**
 * Decrement product stock atomically after verified payment.
 */
const decrementOrderStock = async (products) => {
  for (const item of products) {
    await Product.updateOne(
      { _id: item.productId, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );
  }
};

/**
 * POST /api/v1/payment/verify (and legacy POST /api/v1/paymentVerification)
 * Verify Razorpay signature on the backend and update order status in MongoDB.
 */
export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing Razorpay payment verification parameters.",
      });
    }

    const isAuthentic = verifyRazorpaySignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order record not found for verification.",
      });
    }

    if (isAuthentic) {
      const wasAlreadyPaid = order.paymentStatus === "paid";

      order.razorpayPaymentId = razorpay_payment_id;
      order.paymentStatus = "paid";
      await order.save();

      if (!wasAlreadyPaid) {
        await decrementOrderStock(order.products);
      }

      const isFormPost = req.headers["content-type"]?.includes(
        "application/x-www-form-urlencoded"
      );
      if (isFormPost) {
        const frontendUrl =
          process.env.FRONTEND_URL || "http://localhost:5173";
        return res.redirect(
          `${frontendUrl}/payment-success?orderId=${order._id}&reference=${razorpay_payment_id}`
        );
      }

      return res.status(200).json({
        success: true,
        message: "Payment verified successfully.",
        order,
      });
    }

    order.razorpayPaymentId = razorpay_payment_id;
    order.paymentStatus = "failed";
    await order.save();

    return res.status(400).json({
      success: false,
      message: "Payment signature verification failed.",
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/payment/failed
 * Record a failed Razorpay checkout attempt when payment fails on the gateway modal.
 */
export const markPaymentFailed = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id } = req.body;

    if (!razorpay_order_id) {
      return res.status(400).json({
        success: false,
        message: "Razorpay order ID is required.",
      });
    }

    const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.paymentStatus === "pending") {
      order.paymentStatus = "failed";
      if (razorpay_payment_id) {
        order.razorpayPaymentId = razorpay_payment_id;
      }
      await order.save();
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};
