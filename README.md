# BookHaven — Online Bookstore

BookHaven is a responsive online bookstore built with **React + TypeScript + Vite** and **FastAPI**.

## Features
### Customer storefront
- Browse books, search by title/author/category, filter and sort
- Shopping bag with quantity controls
- Customer registration and sign-in
- Checkout and order confirmation (demo checkout; no payment gateway)

### Admin
- Separate admin sign-in and protected dashboard
- Store statistics: books, registered customers, orders and low-stock items
- Add, edit and delete books
- View recent customer orders

## Local setup

### Backend (terminal 1)
```bash
cd backend
python -m venv .venv
# Windows PowerShell
.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
fastapi dev main.py
```
API docs: http://localhost:8000/docs

### Frontend (terminal 2)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Default admin login
The backend creates an initial admin account on startup if it does not exist:

- Email: `admin@bookhaven.com`
- Password: `Admin123!`

Change these before deployment using environment variables:
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `SECRET_KEY`

For production, set a long, random `SECRET_KEY`. Do not use the defaults in a public deployment.

## Database
Local development uses SQLite by default (`backend/bookstore.db`). For Vercel/production, configure hosted PostgreSQL and set `DATABASE_URL`, for example:
`postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE`

The local SQLite file is not durable storage on serverless hosting. Use a managed PostgreSQL database in production.

## Deploy to Vercel
1. Push the project to GitHub.
2. Import it at https://vercel.com/new and keep root directory `./`.
3. Configure `DATABASE_URL`, `SECRET_KEY`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in Vercel Environment Variables.
4. Deploy.

## API endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/books`
- `GET /api/categories`
- `POST /api/admin/books` (admin)
- `PUT /api/admin/books/{book_id}` (admin)
- `DELETE /api/admin/books/{book_id}` (admin)
- `GET /api/admin/stats` (admin)
- `GET /api/admin/orders` (admin)
- `POST /api/orders`
- `GET /api/orders/{order_id}`

## Security and scope
Passwords are stored as salted PBKDF2-HMAC-SHA256 hashes. Admin book-management endpoints require a signed bearer token and admin role. This is a starter project; add HTTPS, rate limiting, email verification/password reset, payment processing and production security review before accepting real customer payments.
