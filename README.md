# Enterprise Usage Monitoring & Admin Platform (MVP)

A backend-only MVP for identifying, tracking, and aggregating enterprise usage events. Built with Node.js, Express, and SQLite.

## Features

- **Usage Tracking**: Simple API to log user actions.
- **Admin Dashboard**: Aggregated insights on usage by user and feature.
- **Authentication**: JWT-based protection for admin routes.
- **Database**: SQLite for zero-config persistence.

## Project Structure

```
src/
├── config/         # Database configuration
├── controllers/    # Request handlers (Auth, Usage, Admin)
├── middleware/     # Auth middleware (JWT verification)
├── models/         # Sequelize models (User, UsageEvent)
├── routes/         # API Route definitions
├── app.js          # Express app setup
├── server.js       # Entry point
└── seed.js         # Dummy data generator
```

## Getting Started

### Prerequisites

- Node.js (v14+)
- npm

### Installation

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```

### Running the Project

1.  **Seed the Database** (Required first time):
    Creates an admin user and dummy usage data.
    ```bash
    node src/seed.js
    ```
    *Note: This resets the database.*

2.  **Start the Server**:
    ```bash
    npm start
    ```
    Server runs on `http://localhost:3000`.

### Manual Verification

A verification script is included to test all endpoints:
```bash
node verify-api.js
```

## API Documentation

### Authentication

-   **POST** `/api/login`
    -   Body: `{ "username": "admin", "password": "admin123" }`
    -   Returns: `{ "token": "..." }`

### Usage Tracking

-   **POST** `/api/usage`
    -   Body:
        ```json
        {
          "userId": "user_123",
          "feature": "reports",
          "action": "download",
          "metadata": { "fileType": "pdf" }
        }
        ```

### Admin (Protected)

Requires `Authorization: Bearer <token>` header.

-   **GET** `/api/admin/usage/summary`: Total events and unique users.
-   **GET** `/api/admin/usage/by-user`: Usage counts per user.
-   **GET** `/api/admin/usage/by-feature`: Usage counts per feature.

## Testing with cURL / Postman

You can import these cURL commands into Postman or run them in your terminal.

### 1. Login (Get Token)
```bash
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d "{\"username\": \"admin\", \"password\": \"admin123\"}"
```
*Copy the `token` from the response for the next steps.*

### 2. Track Usage
```bash
curl -X POST http://localhost:3000/api/usage \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "curl_user_1",
    "feature": "api_test",
    "action": "click",
    "metadata": { "source": "terminal" }
  }'
```

### 3. Get Admin Summary
Replace `YOUR_TOKEN_HERE` with the actual token.
```bash
curl -X GET http://localhost:3000/api/admin/usage/summary \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 4. Get Usage by Feature
```bash
curl -X GET http://localhost:3000/api/admin/usage/by-feature \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 5. Get Usage by User
```bash
curl -X GET http://localhost:3000/api/admin/usage/by-user \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Overall System Design

The system is a straightforward REST API built with Node.js and Express. It follows a layered architecture to ensure separation of concerns:

**Architecture Flow:**
`Client → Express Routes → Controllers → Sequelize Models → SQLite DB`

1.  **Client/User**: Sends HTTP requests to the API.
2.  **Routes**: Defines the API endpoints and maps them to controllers.
3.  **Middleware**: Handles cross-cutting concerns like Authentication (JWT verification) and Logging.
4.  **Controllers**: Contains the business logic for processing requests (e.g., validating inputs, calling models).
5.  **Models (Sequelize)**: Abstraction layer for database interactions.
6.  **Database (SQLite)**: Persists the data (Users and Usage Events).

## API Structure

The API is divided into three main areas:

*   **Auth (`/api/login`)**: Handles admin authentication and token generation.
*   **Usage (`/api/usage`)**: Public endpoint for tracking user actions.
*   **Admin (`/api/admin/*`)**: Protected endpoints for data retrieval and aggregation.

## Data Modeling Approach

The project uses **Sequelize** as an ORM to define schemas and relationships.

*   **User Model**: Represents administrators.
    *   Fields: `username`, `password` (hashed), `role`.
    *   *Approach*: Kept simple for MVP; currently supports a single role ('admin').
*   **UsageEvent Model**: Represents a single action performed by a user.
    *   Fields: `userId`, `feature`, `action`, `timestamp`, `metadata` (JSON).
    *   *Approach*: Designed to be flexible. The `metadata` JSON field allows tracking extra context without changing the schema. The `userId` is a string to allow integration with any external user ID system.

## Assumptions Made

*   **Single Tenant**: The system assumes it's monitoring a single enterprise or application context.
*   **Admin-Only Access**: Only admins can view data; there is no "user" role for the dashboard.
*   **Low Write Contention**: Direct database writes are sufficient for MVP loads.
*   **Trust**: The API assumes the `userId` sent in the usage payload is valid (no external validation against a user service in this MVP).

## How Dummy Data is Used

A seed script (`src/seed.js`) is provided to populate the database for testing and demonstration.
*   It creates a default admin user (`admin` / `admin123`).
*   It generates 50 random `UsageEvent` records spread over the last week.
*   **Usage**: Run `node src/seed.js` to reset the database and load this data. This is essential for instantly seeing meaningful data in the admin endpoints.

## Future Improvements

If scaling this to a production enterprise environment, the following improvements would be prioritized:

1.  **Message Queue**: Introduce a message queue (e.g., Kafka) to handle high traffic and buffer usage events.
2.  **Database Scale**: Migrate to PostgreSQL or another production-ready database for better handling of large datasets.
3.  **Authentication**: Integrate with an external authentication provider (like Auth0 or Okta) in production.
4.  **Validation**: Add strict schema validation (e.g., Joi/Zod) for incoming API payloads.
5.  **Caching**: Implement caching (e.g., Redis) for the admin dashboard aggregations to improve performance.
