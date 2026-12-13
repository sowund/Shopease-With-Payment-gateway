import express from "express";
import {
  createProductAdmin,
  deleteProductAdmin,
  getAdminOverview,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  updateProductAdmin,
} from "../controller/adminController.js";
import { requireAdmin, requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/overview", getAdminOverview);
router.get("/orders", getAllOrdersAdmin);
router.patch("/orders/:id", updateOrderStatusAdmin);
router.post("/products", createProductAdmin);
router.put("/products/:id", updateProductAdmin);
router.delete("/products/:id", deleteProductAdmin);

export default router;
