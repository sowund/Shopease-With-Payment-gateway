import crypto from "crypto";
import Razorpay from "razorpay";

let razorpayInstance = null;

/**
 * Lazily initialize and return the Razorpay SDK instance using test credentials
 * from environment variables (loaded in server.js).
 */
export const getRazorpayInstance = () => {
  if (!razorpayInstance) {
    const keyId = process.env.RAZORPAY_API_KEY?.trim();
    const keySecret = process.env.RAZORPAY_API_SECRET?.trim();

    if (!keyId || !keySecret) {
      throw new Error(
        "RAZORPAY_API_KEY or RAZORPAY_API_SECRET is missing in backend/config/config.env."
      );
    }

    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  return razorpayInstance;
};

/**
 * Verify Razorpay payment signature using HMAC-SHA256 and timing-safe comparison.
 */
export const verifyRazorpaySignature = ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }

  const secret = process.env.RAZORPAY_API_SECRET;
  if (!secret) {
    throw new Error("RAZORPAY_API_SECRET is missing in backend/config/config.env.");
  }

  const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  const expectedBuffer = Buffer.from(expectedSignature, "utf8");
  const receivedBuffer = Buffer.from(razorpaySignature, "utf8");

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
};
