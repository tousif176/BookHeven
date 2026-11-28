

Technical Design Document (TDD):
BookHaven – Online Bookstore
## Management System
## 1. System Architecture
BookHaven follows a decoupled, client-server architecture to provide a scalable and
maintainable online bookstore platform. The system separates the frontend, backend, and
database layers to ensure efficient communication and independent development.
● Frontend: A Single Page Application (SPA) built with React and TypeScript, using Vite
as the development and build tool. It provides an interactive user interface for customers
and administrators. The frontend communicates with the backend through RESTful API
requests using JSON data.
● Backend: A RESTful API developed with Python and FastAPI. It handles business logic,
user authentication, book inventory management, customer operations, and
administrative functions. SQLAlchemy is used as the ORM for database interactions.
● Database: SQLite is used for data storage during the MVP phase. It stores user
accounts, book information, and relevant bookstore records. The database layer can
later be migrated to PostgreSQL or another production-grade relational database.
## 2. Tech Stack
● Frontend Languages/Frameworks: React, TypeScript, Vite, CSS.
● Backend Languages/Frameworks: Python 3.10+, FastAPI, Uvicorn, SQLAlchemy.
● Database: SQLite for the initial development phase, with PostgreSQL as a potential
production database.
● Security: Password hashing using PBKDF2, signed bearer-token authentication, and
role-based access control for administrative operations.
● Development Tools: Visual Studio Code, Git, GitHub, and npm.
## 3. Project Structure
The repository follows a monorepo structure, separating the frontend and backend into
independent directories.

## ●
## /frontend
: Contains the React application, TypeScript source files, Vite configuration,
package dependencies, and CSS styling. The
## /src
directory contains the main
application interface and related components.
## ●
## /backend
: Contains the FastAPI application, database models, authentication logic,
API endpoints, and Python dependencies. The main application logic is maintained in
main.py
## .
## ●
## /docs
: Intended to contain project documentation, including the Project Requirements
Document (PRD), Software Requirements Specification (SRS), and Technical Design
Document (TDD).
## ●
README.md
: Provides project setup instructions, configuration details, and information
about the available features.
- Database Schema (Entities)
The database is designed to support customer accounts, administrator access, and bookstore
inventory operations.
## ● Users:
id
## (PK),
name
## ,
email
(Unique),
password_hash
## ,
role
(Enum: Customer,
Admin). Stores customer and administrator account information.
## ● Books:
id
## (PK),
title
## ,
author
## ,
description
## ,
price
## ,
category
## ,
stock_quantity
## ,
image_url
. Stores book details, pricing, categorization, and
inventory information.
● Orders: Stores customer purchase information, including order identification, customer
reference, total amount, and order status.
● Order Items: Stores the individual books included in an order, including book reference,
quantity, and purchase price.
The Users and Books entities support the authentication and inventory management
functionality. Orders and Order Items support the bookstore checkout and order-management
workflow.
- API Endpoints Design
The backend exposes RESTful endpoints to support authentication, book browsing, inventory
administration, and bookstore operations.
## Authentication Endpoints
## ●
POST /api/auth/register
– Register a new customer account.
## ●
POST /api/auth/login
– Authenticate a customer or administrator and return an
access token.
## ●
GET /api/auth/me
– Retrieve the currently authenticated user's information.

## Book Endpoints
## ●
GET /api/books
– Retrieve the available book collection.
## ●
GET /api/books/{id}
– Retrieve information about a specific book.
## ●
POST /api/admin/books
– Add a new book to the inventory (Admin only).
## ●
PUT /api/admin/books/{book_id}
– Update existing book information (Admin
only).
## ●
DELETE /api/admin/books/{book_id}
– Remove a book from the inventory
(Admin only).
## Administration Endpoints
## ●
GET /api/admin/stats
– Retrieve dashboard statistics, including book inventory,
orders, customers, and low-stock information (Admin only).
Administrative endpoints require valid authentication and administrator-level authorization.
Customer accounts cannot access restricted inventory-management operations.
## 6. Deployment / Configuration
● Frontend Hosting: The React application can be deployed through Vercel by
connecting the GitHub repository and configuring
## /frontend
as the project root
directory.
● Backend Hosting: The FastAPI application can be deployed using a cloud hosting
platform such as Render or Railway. Uvicorn is used to run the application as an ASGI
server.
● Database Hosting: SQLite is suitable for local development and initial testing. For
production deployment, PostgreSQL is recommended to provide improved concurrency,
reliability, and scalability.
● Configuration: Environment variables are used to manage sensitive configuration
values, including administrator credentials, authentication secrets, and database
connection settings. A local
## .env
file can be used during development, while production
credentials should be configured through the hosting platform's environment-variable
settings.
● Version Control: Git and GitHub are used for source-code management, collaboration,
and deployment integration.
## 7. Security Considerations
● Password Protection: User passwords are hashed before being stored in the database.
Plain-text passwords are never stored.

● Authentication: Signed bearer tokens are used to identify authenticated users and
protect restricted API endpoints.
● Role-Based Access Control: The system distinguishes between Customer and Admin
roles. Only administrators can access dashboard statistics and modify bookstore
inventory.
● Input Validation: FastAPI and Pydantic-based request validation help ensure that
incoming API data follows the expected structure and data types.
● Environment Security: Sensitive credentials and authentication secrets are managed
through environment variables rather than being hardcoded into production source code.
## 8. Future Enhancements
The system can be extended with additional features to improve functionality and support future
growth.
● Integration of secure online payment gateways.
● Complete order history and order tracking for customers.
● Advanced inventory and sales analytics for administrators.
● Book reviews, ratings, and customer feedback.
● Email notifications for registration and order confirmation.
● Migration from SQLite to PostgreSQL for production deployment.
● Improved search functionality with advanced filtering and recommendations.
