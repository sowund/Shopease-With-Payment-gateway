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
