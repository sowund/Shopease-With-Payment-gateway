import express from "express";
import { getMyOrders, getOrderById } from "../controller/orderController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/orders/my", requireAuth, getMyOrders);
router.get("/orders/:id", getOrderById);

export default router;
