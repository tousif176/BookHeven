# BookHaven — Online Bookstore

BookHaven is a responsive online bookstore built with **React, TypeScript, and Vite** on the frontend and **FastAPI** on the backend. It includes a customer storefront, account registration and login, a shopping cart, checkout, and an admin dashboard for managing the book catalogue.

## Features

### Customer website
- Browse the book catalogue.
- Search by book title, author, or category.
- Filter books by category.
- Sort by featured, rating, and price.
- Add books to a shopping bag and change quantities.
- Register a customer account and sign in.
- Submit an order through the demo checkout.

### Admin dashboard
- Admin-only sign-in and protected management endpoints.
- View store statistics: total books, customers, orders, and low-stock books.
- Add new books.
- Edit existing book details.
- Delete books from the catalogue.
- View recent customer orders.

## Technology stack

| Part | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, CSS |
| Backend | Python, FastAPI |
| Database | SQLite for local development; PostgreSQL supported |
| ORM | SQLAlchemy |
| Authentication | Signed bearer tokens and salted PBKDF2-HMAC-SHA256 password hashes |

## Project structure

```text
bookhaven/
├── backend/
│   ├── main.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   └── style.css
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── pyproject.toml
└── README.md
```

## Requirements

- Python 3.10 or newer
- Node.js and npm
- A web browser



## Default admin account

On first startup, the backend creates an administrator account if the configured admin email does not already exist.

| Setting | Default |
|---|---|
| Email | `admin@bookhaven.com` |
| Password | `Admin123!` |

Use these credentials to sign in and open the Admin Dashboard.

**Security warning:** Change the default admin password and secret key before deploying publicly. Configure these backend environment variables:

```bash
ADMIN_EMAIL=your-admin@example.com
ADMIN_PASSWORD=use-a-strong-password
SECRET_KEY=replace-with-a-long-random-secret
```

These default values are for local development only.

## Database configuration

The project uses SQLite by default and creates `backend/bookstore.db` when the backend starts.

To use PostgreSQL, configure `DATABASE_URL`, for example:

```bash
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE
```

Use a managed PostgreSQL database for production hosting. A local SQLite file is not suitable for persistent storage on most serverless deployments.

## Main API endpoints

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a customer | Public |
| `POST` | `/api/auth/login` | Sign in | Public |
| `GET` | `/api/auth/me` | Get the signed-in user | Authenticated |
| `GET` | `/api/books` | List/search/filter/sort books | Public |
| `GET` | `/api/categories` | List book categories | Public |
| `POST` | `/api/admin/books` | Add a book | Admin |
| `PUT` | `/api/admin/books/{book_id}` | Update a book | Admin |
| `DELETE` | `/api/admin/books/{book_id}` | Delete a book | Admin |
| `GET` | `/api/admin/stats` | Get dashboard statistics | Admin |
| `GET` | `/api/admin/orders` | View recent orders | Admin |
| `POST` | `/api/orders` | Place an order | Public |
| `GET` | `/api/orders/{order_id}` | Get order details | Public |

## Checkout note

Checkout currently records an order and reduces the available stock. It is a demonstration checkout flow and **does not collect payments or connect to a payment gateway**.

## Deployment notes

Before production deployment:

1. Configure a hosted PostgreSQL database.
2. Set `DATABASE_URL`, `SECRET_KEY`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in the hosting provider's environment settings.
3. Configure the frontend API proxy/base URL for the deployed backend if frontend and backend use different domains.
4. Restrict CORS to the actual frontend domain instead of allowing all origins.
5. Use HTTPS and review authentication, rate limiting, validation, backups, and logging.
6. Add a payment provider before accepting real payments.

## Current project scope

BookHaven is an online bookstore starter project with customer shopping features and basic admin catalogue management. It is not a full enterprise inventory, accounting, shipping, or payment platform.


