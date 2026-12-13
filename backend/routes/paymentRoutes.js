import express from "express";
import {
  getKey,
  markPaymentFailed,
  processPayment,
  verifyPayment,
} from "../controller/paymentController.js";
import { optionalAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/getkey", getKey);
router.post("/payment/process", optionalAuth, processPayment);
router.post("/payment/verify", verifyPayment);
router.post("/payment/failed", markPaymentFailed);
router.post("/paymentVerification", verifyPayment);

export default router;
