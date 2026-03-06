-- AutoMarketPro
-- Schema

DROP DATABASE IF EXISTS automarketpro;
CREATE DATABASE automarketpro;
USE automarketpro;

CREATE TABLE person (
    id INT AUTO_INCREMENT PRIMARY KEY,
    document_type VARCHAR(20) NOT NULL,
    document_number VARCHAR(50) NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(30),
    email VARCHAR(150),
    address VARCHAR(200)
);

CREATE TABLE auto (
    id INT AUTO_INCREMENT PRIMARY KEY,
    plate VARCHAR(20) NOT NULL UNIQUE,
    brand VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    color VARCHAR(50),
    status ENUM('available', 'sold') NOT NULL DEFAULT 'available',
    CHECK (year >= 1900)
);

CREATE TABLE purchase (
    id INT AUTO_INCREMENT PRIMARY KEY,
    purchase_date DATE NOT NULL,
    seller_id INT NOT NULL,
    auto_id INT NOT NULL UNIQUE,
    purchase_value DECIMAL(12,2) NOT NULL,
    
    CONSTRAINT fk_purchase_seller
        FOREIGN KEY (seller_id)
        REFERENCES person(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT fk_purchase_auto
        FOREIGN KEY (auto_id)
        REFERENCES auto(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CHECK (purchase_value >= 0)
);

CREATE TABLE sale (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sale_date DATE NOT NULL,
    buyer_id INT NOT NULL,
    auto_id INT NOT NULL UNIQUE,
    sale_value DECIMAL(12,2) NOT NULL,

    CONSTRAINT fk_sale_buyer
        FOREIGN KEY (buyer_id)
        REFERENCES person(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT fk_sale_auto
        FOREIGN KEY (auto_id)
        REFERENCES auto(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CHECK (sale_value >= 0)
);