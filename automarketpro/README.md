# AutoMarketPro — Hybrid Backend Architecture (MySQL + MongoDB + Node/Express)

Santiago Alejandro Chavarro Murillo
Clan: Thompson
[santiagoachm@gmail.com](mailto:santiagoachm@gmail.com)
ID: 1152443924

---

# 1. Overview

**AutoMarketPro** is a backend system designed to manage a vehicle dealership.
The system allows the company to:

* Register vehicles in inventory
* Manage vehicle sales
* Import large datasets from CSV files
* Track vehicle operation history
* Maintain relational integrity using SQL
* Store operational history using NoSQL

The architecture implements a **hybrid database model** combining:

* **MySQL** for structured relational data
* **MongoDB Atlas** for event history and traceability
* **Node.js + Express** for the REST API

This approach demonstrates:

* Database normalization up to **Third Normal Form (3NF)**
* Referential integrity
* Strategic separation of SQL and NoSQL responsibilities
* CSV data ingestion
* Hybrid persistence architecture

---

# 2. Technology Stack

Backend technologies used:

* **Node.js v20 (ES Modules)**
* **Express**
* **MySQL**
* **MongoDB Atlas**
* **Mongoose**

Dependencies:

* express
* mysql2
* mongoose
* multer
* csv-parser
* dotenv

---

# 3. Project Structure

automarketpro/

config/
mysql.js
mongo.js

index/
schema.sql
migrate.js
storie.model.js
auto.routes.js
upload.routes.js
reports.routes.js
debug_csv.js

public/
css/
styles.css
js/
app.js

uploads/
vehiculos.csv

index.html
server.js
README.md

Directory explanation:

* **config/** → database connection configuration
* **index/** → application logic (routes, models, migrations)
* **public/** → frontend assets (CSS and JS)
* **uploads/** → CSV files for data import
* **server.js** → API entry point
* **index.html** → basic frontend dashboard

---

# 4. Relational Database (MySQL)

Database name:

automarketpro

The relational model was normalized up to **Third Normal Form (3NF)**.

Main tables:

person
Stores sellers and buyers.

auto
Vehicle inventory.

purchase
Records when the dealership acquires a vehicle.

sale
Records when the dealership sells a vehicle.

SQL Schema:

index/schema.sql

This script defines:

* Primary Keys
* Foreign Keys
* Unique constraints
* Referential integrity rules

---

# 5. NoSQL Database (MongoDB Atlas)

MongoDB stores **operational history events**.

Collection:

storie

Stored events include:

* AUTO_CREATED
* AUTO_UPDATED
* AUTO_DELETED

Example document:

{
"event_type": "AUTO_CREATED",
"auto_id": 12,
"plate": "ABC123",
"details": {
"brand": "Mazda",
"model": "3"
},
"createdAt": "2026-03-06T20:15:00Z"
}

Why MongoDB?

MongoDB allows:

* Efficient event logging
* Flexible schema for operational history
* Easy chronological queries
* Avoiding complex SQL joins for audit logs

---

# 6. CSV Import System

CSV files are stored in:

uploads/vehiculos.csv

Two import methods are implemented.

## 6.1 API Upload

Endpoint:

POST /api/autos/upload

Uses:

* **Multer** for file upload
* **csv-parser** for reading rows
* Inserts vehicles into MySQL

Handles:

* invalid rows
* duplicate plates
* automatic inventory status

---

## 6.2 Migration Script

Script:

index/migrate.js

Reads the CSV file directly and inserts data into MySQL.

Run migration:

node index/migrate.js

The script:

* parses the CSV file
* inserts new vehicles
* skips duplicates
* logs results in console

---

# 7. REST API Endpoints

Vehicles

Create vehicle

POST /api/autos

List inventory

GET /api/autos

Search by plate

GET /api/autos/:plate

Update vehicle

PUT /api/autos/:id

Delete vehicle

DELETE /api/autos/:id

CSV Upload

POST /api/autos/upload

Imports vehicles from CSV.

History Reports (MongoDB)

Get all history events

GET /api/reports/history

Get history by vehicle plate

GET /api/reports/history/:plate

---

# 8. Frontend Interface

A minimal dashboard was implemented using:

* **Bootstrap**
* Responsive layout
* Custom CSS

Features:

* Register vehicles
* Upload CSV files
* View inventory in cards
* View operation history
* Edit and delete vehicles
* Real-time statistics

Access the interface at:

http://localhost:3000

---

# 9. Environment Variables

Example `.env` configuration:

MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=automarketpro

MONGO_URI=your_mongodb_atlas_uri

PORT=3000

---

# 10. Installation

Install dependencies:

npm install

---

# 11. Start Server

Run the backend server:

npm start

The API will run at:

http://localhost:3000

---

# 12. Final Result

The system successfully demonstrates:

* Hybrid database architecture (SQL + NoSQL)
* Relational normalization
* Referential integrity
* CSV data ingestion
* RESTful API design
* MongoDB event logging
* Responsive frontend interface

AutoMarketPro provides a functional backend system for managing a vehicle dealership using modern full-stack development practices.