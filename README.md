# ShopZone – E-Commerce Website

ShopZone is a full-stack e-commerce web application developed using Java, Spring Boot, React, and MySQL. It provides a platform where customers can register, log in, browse products, manage their shopping cart, and place orders.

## Technologies Used

**Backend**
- Java
- Spring Boot
- Spring Data JPA
- Spring Security
- JWT Authentication
- MySQL
- Maven

**Frontend**
- React.js
- JavaScript
- HTML
- CSS
- Vite

## Features

- Customer registration and login
- JWT-based authentication and authorization
- Email verification
- Forgot password and password reset
- Product listing and management
- Product search and filtering
- Pagination and sorting
- Shopping cart management
- Stock validation
- Checkout and order placement
- Order management
- RESTful APIs
- Global exception handling

## Project Structure

```text
ShopZone/
├── backend/
├── frontend/
├── .gitignore
└── README.md
```

## Backend Setup

1. Clone the repository.
2. Open the backend folder in IntelliJ IDEA.
3. Configure your MySQL database.
4. Set the required environment variables:
   - DB_PASSWORD
   - JWT_SECRET
   - JWT_EXPIRATION
5. Run the Spring Boot application.

Backend runs at:

`http://localhost:8081`

## Frontend Setup

Open a terminal inside the frontend folder and execute:

```bash
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Database

MySQL database: `ecommerce_db`

## Developer

**Gangula Naveen**

GitHub: https://github.com/gangulanani5-ship-it