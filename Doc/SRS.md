

## Software Requirements Specification
(SRS): BookHaven – Online Bookstore
## Management System
## 1. Introduction / Purpose
This document outlines the software requirements for the BookHaven Online Bookstore
Management System. Its purpose is to define the functional and non-functional requirements
necessary to develop and maintain an online platform where customers can browse books,
manage their accounts, and purchase books, while administrators manage book inventory and
monitor bookstore activities.
## 2. Scope
BookHaven is a web-based online bookstore application designed to facilitate interactions
between customers and administrators. The system handles customer registration, user
authentication, book browsing, searching, inventory management, and administrative dashboard
operations.
The platform provides customers with an accessible interface to explore available books and
manage their shopping activities. Administrators have additional privileges to add, update, and
delete books, as well as monitor important bookstore statistics through a centralized dashboard.
- Users and Roles
● Customer: Standard access. Can register an account, log in, browse available books,
search and filter books, manage a shopping cart, and proceed through the checkout
interface.
● Admin: Privileged access. Can log in through the administrator authentication system,
access the admin dashboard, monitor bookstore statistics, add new books, edit existing
book information, and delete books from the inventory.
## 4. Use Cases
● UC-01 (Customer Registration): A new customer provides their name, email address,
and password to create an account in the system.

● UC-02 (User Login): A registered customer or administrator enters their credentials to
authenticate and access the appropriate system functionality.
● UC-03 (Browse Books): A customer views the available book collection and uses
search, category filtering, and sorting features to find specific books.
● UC-04 (Manage Shopping Cart): A customer selects books and manages the items in
their shopping cart before proceeding to checkout.
● UC-05 (Add New Book): An administrator accesses the inventory management section
and submits the details of a new book to add it to the bookstore catalog.
● UC-06 (Update Book Information): An administrator selects an existing book and
modifies its information, such as title, author, price, category, or stock quantity.
● UC-07 (Delete Book): An administrator removes an existing book from the bookstore
inventory.
● UC-08 (View Admin Dashboard): An administrator accesses the dashboard to view
bookstore statistics, including book inventory, customer information, order statistics, and
low-stock information.
● rather than plain-text passwords.
## 5. Acceptance Criteria
● The system must allow a new customer to register with valid account information.
● The system must successfully authenticate users with valid email and password
credentials.
● The system must reject invalid login credentials and prevent unauthorized access to
protected administrative endpoints.
● The system must distinguish between Customer and Admin roles and enforce the
appropriate permissions.
● Customers must be able to browse, search, filter, and sort the available book collection.
● Customers must be able to add books to their shopping cart and access the checkout
interface.
● Administrators must be able to successfully add, edit, and delete books from the
inventory.
● The admin dashboard must display the available bookstore statistics.
● The system must return an appropriate unauthorized response when an unauthenticated
user attempts to access a protected API endpoint.
● Changes made by administrators to the book inventory must be reflected in the
bookstore catalog.
- Non-Functional Requirements
● Tech Stack: React, TypeScript, and Vite for the frontend; Python and FastAPI for the
backend; SQLAlchemy ORM and SQLite for database operations.
● Performance: The application should provide responsive navigation and efficient API
communication under normal development and testing conditions.

● Security: User passwords must be stored using secure password hashing.
Authentication tokens must be validated before granting access to protected endpoints.
● Authorization: Administrative operations must be restricted to users with the Admin
role.
● Usability: The application should provide a simple, intuitive, and responsive interface for
both customers and administrators.
● Maintainability: The frontend and backend should remain separated to support
independent development, testing, and future updates.
● Scalability: The database architecture should support future migration from SQLite to
PostgreSQL as the application grows.
● Reliability: The system should validate user inputs and handle invalid requests without
causing application failures.
