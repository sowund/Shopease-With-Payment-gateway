# ShopEase – Modern Lifestyle Store

A full-stack MERN e-commerce application built with **React, Vite, Node.js, Express.js, MongoDB (Mongoose), JWT Authentication (RBAC), and Razorpay Live Mode for Payment**.

## Key Features

- **Minimalist Storefront**: Responsive product catalogue fetched from MongoDB with category filters, live search, and stock awareness.
- **Persistent Shopping Cart**: React Context + `localStorage` cart with quantity controls, dynamic totals, and slide-over drawer.
- **JWT Role-Based Authentication (`user` & `admin`)**: Password hashing with `bcryptjs`, stateless Bearer JWTs, and Express middleware (`requireAuth`, `requireAdmin`).
- **Separate Dashboards**:
  - **User Dashboard (`/my-orders`)**: View personal order history, Razorpay payment IDs, delivery status, and printable receipts.
  - **Admin Dashboard (`/admin`)**: View verified revenue KPIs, filter orders, update fulfillment status (`Processing`, `Shipped`, `Delivered`, `Cancelled`), and create/edit/delete products.
- **Secure Razorpay Test Mode Checkout**: Server-side order total calculation from trusted MongoDB prices, HMAC-SHA256 signature verification, stock decrement on verified payment, and dedicated Success (with printable receipt) & Failure pages.

## Technologies Used
- **Frontend:** React, Vite, React Router, Context API, CSS3
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB / MongoDB Atlas
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs`, HMAC-SHA256 signature verification
- **Payments:** Razorpay Node.js SDK & Checkout
- **Deployment:** Vercel (Frontend)

## Application Architecture
1. **Client (`frontend/`):** React + Vite SPA managing cart and auth state via Context API (`CartContext`, `AuthContext`) and communicating with the backend over REST (`/api/v1/*`).
2. **API Server (`backend/`):** Express.js server with role-based middleware (`requireAuth`, `requireAdmin`), controllers for auth, products, orders, payments, and admin management.
3. **Database & Payment Gateway:** MongoDB stores users, products (12 items across 4 categories), and orders. Checkout calculates totals server-side from MongoDB prices, creates a Razorpay order, and verifies the `HMAC-SHA256` signature before marking the order paid and decrementing stock.

## Live Demo & Screenshots
- **Live Demo (Vercel):** `https://shopease-with-payment-gateway.vercel.app/payment-success?orderId=6b1f8a162cc99a738bada919`
- **Screenshots:** Add screenshots of the Storefront, Cart/Checkout, Razorpay Payment, and Admin Dashboard here.

## AI Development Experience (Code0)
During development, I used **Code0** in VS Code to accelerate implementation, refactor code, and troubleshoot deployment issues while reviewing and validating every change:
1. **Catalog & Seed Expansion:** Expanded `backend/seed/seedProducts.js` from 4 to 12 products across 4 categories (Accessories, Electronics, Outerwear, Apparel) and configured a ₹1 test item (`SoftBag`) for live payment testing.
2. **Razorpay Payment Integration:** Implemented and verified server-side order creation (`POST /api/v1/payment/process`) and `HMAC-SHA256` signature verification (`POST /api/v1/payment/verify`) with automatic stock decrement.
3. **Role-Based Auth & Dashboards:** Structured JWT authentication (`requireAuth`, `requireAdmin`) and separate User (`/my-orders`) and Admin (`/admin`) dashboards.
4. **Production Database & Deployment Troubleshooting:** Diagnosed why new seeded products were not appearing on Vercel and ran the seed/update scripts against the production MongoDB Atlas cluster.

## Project Structure

```text
Payment Gateway/
├── backend/
│   ├── config/
│   │   ├── config.env
│   │   └── db.js
│   ├── controller/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── orderController.js
│   │   ├── paymentController.js
│   │   └── productController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── orderModel.js
│   │   ├── productModel.js
│   │   └── userModel.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── paymentRoutes.js
│   │   └── productRoutes.js
│   ├── seed/
│   │   ├── seedProducts.js
│   │   └── seedUsers.js
│   ├── services/
│   │   └── razorpayService.js
│   ├── app.js
│   └── server.js
├── frontend/
│   ├── public/images/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       ├── App.jsx
│       └── main.jsx
└── package.json
```

## Environment Setup

In `backend/config/config.env`:

```env
PORT=8000
RAZORPAY_API_KEY=your_razorpay_test_key_id
RAZORPAY_API_SECRET=your_razorpay_test_key_secret
MONGO_URI=mongodb://127.0.0.1:27017/shopease
JWT_SECRET=your_jwt_secret_key
```

## Demo Accounts (Auto-Seeded)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@shopease.com` | `Admin@123` |
| **Customer** | `customer@shopease.com` | `Customer@123` |

## Running Locally

```bash
# 1. Install backend dependencies
npm install

# 2. Install frontend dependencies
cd frontend && npm install && cd ..

# 3. Optional manual seed (auto-runs on server startup if empty)
npm run seed

# 4. Start backend (port 8000)
npm start

# 5. Start frontend dev server (port 5173)
cd frontend && npm run dev
```

## API Endpoints

### Auth
- `POST /api/v1/auth/register` – Register customer account
- `POST /api/v1/auth/login` – Authenticate and receive JWT
- `GET /api/v1/auth/me` – Get authenticated profile (`Bearer` token)

### Storefront & Payments
- `GET /api/v1/products` – Fetch products (supports `?category=` and `?search=`)
- `GET /api/v1/getkey` – Fetch public Razorpay Key ID
- `POST /api/v1/payment/process` – Validate stock, compute total on backend, create Razorpay + MongoDB order
- `POST /api/v1/payment/verify` – Verify HMAC-SHA256 signature, mark order `paid`, decrement stock
- `POST /api/v1/payment/failed` – Record failed gateway attempt
- `GET /api/v1/orders/my` – Fetch logged-in user's orders (`requireAuth`)
- `GET /api/v1/orders/:id` – Fetch order by MongoDB `_id` or `razorpayOrderId`

### Admin (`requireAuth` + `requireAdmin`)
- `GET /api/v1/admin/overview` – Revenue/order/stock KPIs and order list
- `GET /api/v1/admin/orders` – List/filter all orders
- `PATCH /api/v1/admin/orders/:id` – Update order fulfillment status
- `POST /api/v1/admin/products` – Create product
- `PUT /api/v1/admin/products/:id` – Update product
- `DELETE /api/v1/admin/products/:id` – Delete product
