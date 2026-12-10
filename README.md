# 🛍️ ShopSphere – MERN Stack E-Commerce Platform

ShopSphere is a full-stack e-commerce web application built using the **MERN Stack (MongoDB, Express.js, React.js, and Node.js)**. It provides a modern shopping experience with user authentication, product browsing, shopping cart, secure checkout, online payments, order management, and an admin dashboard.

🌐 **Live Website:** https://shop-sphere-vert-kappa.vercel.app

🔗 **Backend API:** https://shopsphere-api-gnm2.onrender.com

---

## ✨ Features

### 👤 User Features
- User registration and login.
- JWT-based authentication.
- Browse and explore products.
- Product categories and product details.
- Add products to shopping cart.
- Update product quantities and remove items.
- Responsive shopping experience.
- Secure checkout.
- View order history.
- Track order details.
- Manage account information.

### 🛠️ Admin Features
- Dedicated admin dashboard.
- Admin authentication and role-based access.
- Manage products.
- Add, update, and delete products.
- Manage customer information.
- View and manage customer orders.
- Update order statuses.
- Monitor store activity.

### 💳 Payment Integration
- Razorpay payment gateway integration.
- Payment order creation.
- Payment verification.
- Test-mode payment support.

### ☁️ Cloud Services
- Cloudinary integration for product image management.
- MongoDB Atlas for cloud database hosting.
- Render for backend deployment.
- Vercel for frontend deployment.

---

## 💻 Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend build tool |
| JavaScript | Application logic |
| HTML5 | Structure |
| CSS3 | Styling |
| Tailwind CSS / Custom CSS | UI styling |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Axios | API requests |
| Razorpay | Online payments |
| Cloudinary | Image management |
| Framer Motion | Animations |
| Lucide React | Icons |
| Git & GitHub | Version control |
| Vercel | Frontend hosting |
| Render | Backend hosting |

---

## 📁 Project Structure

```text
ShopSphere/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

Follow these steps to run ShopSphere locally.

### 1. Clone the Repository

```bash
git clone https://github.com/joyjit345/ShopSphere.git
```

```bash
cd ShopSphere
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `server` folder.

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your own credentials.

**Never upload your `.env` file or expose secret credentials on GitHub.**

### 4. Start the Backend Server

From the `server` folder:

```bash
npm start
```

If your project uses a development script:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Configure Frontend Environment Variables

Create a `.env` file inside the `client` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

### 7. Start the Frontend

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

---

## 🔌 API Endpoints

The backend exposes REST API endpoints under `/api`.

| Module | Endpoint | Purpose |
|---|---|---|
| Products | `/api/products` | Product management |
| Authentication | `/api/auth` | Login, registration and profile |
| Orders | `/api/orders` | Order management |
| Payments | `/api/payments` | Payment processing |
| Admin | `/api/admin` | Administrative operations |

The exact HTTP methods and sub-routes depend on the individual route definitions.

---

## 🚀 Deployment

ShopSphere is deployed using the following platforms:

### Frontend – Vercel

- Framework: Vite
- Root Directory: `client`
- Build Command: `npm run build`
- Output Directory: `dist`

Production environment variable:

```env
VITE_API_URL=https://shopsphere-api-gnm2.onrender.com/api
```

### Backend – Render

- Backend hosting: Render
- Database: MongoDB Atlas
- Production environment variables configured through Render Dashboard.

Production frontend URL:

```text
https://shop-sphere-vert-kappa.vercel.app
```

Production backend URL:

```text
https://shopsphere-api-gnm2.onrender.com
```

---

## 🔐 Security

- JWT-based authentication.
- Password hashing using bcryptjs.
- Role-based authorization for admin functionality.
- Protected backend routes.
- Environment variables for sensitive credentials.
- Payment verification through Razorpay.

---

## 🎯 Project Objective

The main objective of ShopSphere is to develop a complete full-stack e-commerce application that demonstrates practical knowledge of frontend development, backend architecture, REST APIs, database management, authentication, payment integration, cloud services, and deployment.

---

## 👨‍💻 Developer

**Joyjit Das**

- GitHub: [@joyjit345](https://github.com/joyjit345)
- LinkedIn: [Joyjit Das](https://www.linkedin.com/in/joyjit-das-0186a22b3/)

---

## 📌 Future Improvements

- Product search and advanced filtering.
- Wishlist functionality.
- Product reviews and ratings.
- Discount coupons.
- Email notifications.
- Advanced sales analytics.
- Improved product recommendations.

---

## ⭐ Support

If you find this project interesting, consider giving the repository a ⭐ on GitHub!

**Built with ❤️ using the MERN Stack.**
