import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";

/**
 * GET /api/v1/admin/overview
 * Return high-level revenue, order, and inventory KPIs for the Admin Dashboard.
 */
export const getAdminOverview = async (req, res, next) => {
  try {
    const [orders, totalProducts, lowStockProducts] = await Promise.all([
      Order.find().sort({ createdAt: -1 }),
      Product.countDocuments(),
      Product.countDocuments({ stock: { $lte: 5 } }),
    ]);

    let totalRevenue = 0;
    let paidOrders = 0;
    let pendingOrders = 0;
    let failedOrders = 0;

    for (const order of orders) {
      if (order.paymentStatus === "paid") {
        paidOrders += 1;
        totalRevenue += order.totalAmount;
      } else if (order.paymentStatus === "failed") {
        failedOrders += 1;
      } else {
        pendingOrders += 1;
      }
    }

    res.status(200).json({
      success: true,
      stats: {
        totalRevenue,
        totalOrders: orders.length,
        paidOrders,
        pendingOrders,
        failedOrders,
        totalProducts,
        lowStockProducts,
      },
      orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/admin/orders
 * List all orders for admin review, optionally filtered by paymentStatus.
 */
export const getAllOrdersAdmin = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== "all") {
      filter.paymentStatus = status;
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/admin/orders/:id
 * Update order fulfillment status (Processing, Shipped, Delivered, Cancelled).
 */
export const updateOrderStatusAdmin = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;
    const allowedStatuses = ["Processing", "Shipped", "Delivered", "Cancelled"];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/admin/products
 * Create a new product in the catalogue.
 */
export const createProductAdmin = async (req, res, next) => {
  try {
    const { name, description, price, image, category, stock } = req.body;

    if (!name?.trim() || !description?.trim() || !image?.trim() || !category?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, description, category, and image URL are required.",
      });
    }

    const numericPrice = Number(price);
    const numericStock = stock === undefined ? 25 : Number(stock);

    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a positive number.",
      });
    }

    if (Number.isNaN(numericStock) || numericStock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be zero or greater.",
      });
    }

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: numericPrice,
      image: image.trim(),
      category: category.trim(),
      stock: numericStock,
    });

    res.status(201).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/admin/products/:id
 * Update an existing product's details, price, or stock.
 */
export const updateProductAdmin = async (req, res, next) => {
  try {
    const { name, description, price, image, category, stock } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name.trim();
    if (description !== undefined) updates.description = description.trim();
    if (image !== undefined) updates.image = image.trim();
    if (category !== undefined) updates.category = category.trim();
    if (price !== undefined) updates.price = Number(price);
    if (stock !== undefined) updates.stock = Number(stock);

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/admin/products/:id
 * Remove a product from the catalogue.
 */
export const deleteProductAdmin = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
