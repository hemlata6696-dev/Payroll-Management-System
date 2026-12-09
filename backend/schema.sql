-- Active: 1796809452269@@127.0.0.1@3306@payroll_system_db
CREATE DATABASE IF NOT EXISTS payroll_db;
USE payroll_db;
CREATE TABLE departments (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE);
CREATE TABLE employees (
  id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(120) NOT NULL, email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20), department_id INT NULL, designation VARCHAR(100), join_date DATE,
  basic DECIMAL(12,2) NOT NULL, allowances DECIMAL(12,2) NOT NULL DEFAULT 0,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL);
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(150) NOT NULL UNIQUE, password VARCHAR(100) NOT NULL,
  role ENUM('admin','hr','employee') NOT NULL, employee_id INT NULL,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE);
CREATE TABLE attendance (
  id INT AUTO_INCREMENT PRIMARY KEY, employee_id INT NOT NULL, date DATE NOT NULL, hours DECIMAL(4,2) NOT NULL DEFAULT 0,
  status ENUM('present','absent','holiday','leave') NOT NULL, UNIQUE (employee_id, date),
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE);
CREATE TABLE leaves (
  id INT AUTO_INCREMENT PRIMARY KEY, employee_id INT NOT NULL, type VARCHAR(30) NOT NULL,
  from_date DATE NOT NULL, to_date DATE NOT NULL, days INT NOT NULL, reason VARCHAR(255),
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE);
CREATE TABLE payroll (
  id INT AUTO_INCREMENT PRIMARY KEY, employee_id INT NOT NULL, month CHAR(7) NOT NULL,
  basic DECIMAL(12,2), allowances DECIMAL(12,2), bonus DECIMAL(12,2), overtime DECIMAL(12,2), lop DECIMAL(12,2),
  gross DECIMAL(12,2), pf DECIMAL(12,2), esi DECIMAL(12,2), tds DECIMAL(12,2), other_ded DECIMAL(12,2), net DECIMAL(12,2),
  status ENUM('pending','paid') NOT NULL DEFAULT 'pending', paid_on DATETIME NULL, UNIQUE (employee_id, month),
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE);
