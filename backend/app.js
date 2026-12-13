import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({ success: true, status: "ok" });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1", productRoutes);
app.use("/api/v1", paymentRoutes);
app.use("/api/v1", orderRoutes);
app.use("/api/v1/admin", adminRoutes);

// Global error handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const rawMessage =
    err.error?.description || err.message || "Internal server error";
  const message =
    statusCode === 401 && rawMessage === "Authentication failed"
      ? "Razorpay authentication failed. Please check RAZORPAY_API_KEY and RAZORPAY_API_SECRET in backend/config/config.env."
      : rawMessage;

  console.error("API Error:", statusCode, rawMessage);
  res.status(statusCode).json({
    success: false,
    message,
  });
});

export default app;
