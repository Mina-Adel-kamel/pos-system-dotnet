-- =============================================
-- POS System - MySQL Database Schema
-- =============================================

CREATE DATABASE IF NOT EXISTS pos_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pos_db;

-- =============================================
-- USERS
-- =============================================
CREATE TABLE IF NOT EXISTS Users (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    Email VARCHAR(150) NOT NULL UNIQUE,
    Phone VARCHAR(20),
    PasswordHash VARCHAR(255) NOT NULL,
    Role ENUM('مدير','كاشير','مساعد') NOT NULL DEFAULT 'كاشير',
    Status ENUM('نشط','معلق') NOT NULL DEFAULT 'نشط',
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =============================================
-- SUPPLIERS
-- =============================================
CREATE TABLE IF NOT EXISTS Suppliers (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Name NVARCHAR(150) NOT NULL,
    Phone VARCHAR(20),
    Email VARCHAR(150),
    Address NVARCHAR(255),
    TotalPurchases DECIMAL(18,2) NOT NULL DEFAULT 0,
    Outstanding DECIMAL(18,2) NOT NULL DEFAULT 0,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- PRODUCTS
-- =============================================
CREATE TABLE IF NOT EXISTS Products (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Name NVARCHAR(200) NOT NULL,
    Barcode VARCHAR(50),
    Category NVARCHAR(100),
    PurchasePrice DECIMAL(18,2) NOT NULL DEFAULT 0,
    SalePrice DECIMAL(18,2) NOT NULL DEFAULT 0,
    Stock INT NOT NULL DEFAULT 0,
    MinStock INT NOT NULL DEFAULT 5,
    SupplierId INT,
    ExpiryDate DATE,
    Emoji NVARCHAR(10),
    UnitsPerCarton INT NOT NULL DEFAULT 1,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (SupplierId) REFERENCES Suppliers(Id) ON DELETE SET NULL
);

-- =============================================
-- CUSTOMERS
-- =============================================
CREATE TABLE IF NOT EXISTS Customers (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    Phone VARCHAR(20),
    Email VARCHAR(150),
    Address NVARCHAR(255),
    TotalSales DECIMAL(18,2) NOT NULL DEFAULT 0,
    InvoiceCount INT NOT NULL DEFAULT 0,
    LoyaltyPoints INT NOT NULL DEFAULT 0,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- SHIFTS
-- =============================================
CREATE TABLE IF NOT EXISTS Shifts (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Cashier NVARCHAR(100) NOT NULL,
    OpeningBalance DECIMAL(18,2) NOT NULL DEFAULT 0,
    StartTime DATETIME NOT NULL,
    EndTime DATETIME,
    Status ENUM('مفتوح','مغلق') NOT NULL DEFAULT 'مفتوح',
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- INVOICES
-- =============================================
CREATE TABLE IF NOT EXISTS Invoices (
    Id VARCHAR(30) PRIMARY KEY,
    Date DATE NOT NULL,
    CustomerId INT,
    CustomerName NVARCHAR(100) NOT NULL DEFAULT 'عميل نقدي',
    Subtotal DECIMAL(18,2) NOT NULL DEFAULT 0,
    Discount DECIMAL(18,2) NOT NULL DEFAULT 0,
    Tax DECIMAL(18,2) NOT NULL DEFAULT 0,
    Total DECIMAL(18,2) NOT NULL DEFAULT 0,
    PaymentMethod ENUM('نقدي','بطاقة','محفظة') NOT NULL DEFAULT 'نقدي',
    Status ENUM('مكتملة','ملغاة','معلقة') NOT NULL DEFAULT 'مكتملة',
    ShiftId INT,
    UserId INT,
    Notes NVARCHAR(500),
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (CustomerId) REFERENCES Customers(Id) ON DELETE SET NULL,
    FOREIGN KEY (ShiftId) REFERENCES Shifts(Id) ON DELETE SET NULL,
    FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE SET NULL
);

-- =============================================
-- INVOICE ITEMS
-- =============================================
CREATE TABLE IF NOT EXISTS InvoiceItems (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    InvoiceId VARCHAR(30) NOT NULL,
    ProductId INT,
    ProductName NVARCHAR(200) NOT NULL,
    Qty INT NOT NULL DEFAULT 1,
    Price DECIMAL(18,2) NOT NULL,
    Discount DECIMAL(18,2) NOT NULL DEFAULT 0,
    Total DECIMAL(18,2) NOT NULL,
    FOREIGN KEY (InvoiceId) REFERENCES Invoices(Id) ON DELETE CASCADE,
    FOREIGN KEY (ProductId) REFERENCES Products(Id) ON DELETE SET NULL
);

-- =============================================
-- PURCHASES
-- =============================================
CREATE TABLE IF NOT EXISTS Purchases (
    Id VARCHAR(30) PRIMARY KEY,
    Date DATE NOT NULL,
    SupplierId INT,
    SupplierName NVARCHAR(150) NOT NULL,
    InvoiceNumber VARCHAR(50),
    PaymentMethod ENUM('نقدي','آجل','بطاقة') NOT NULL DEFAULT 'نقدي',
    Total DECIMAL(18,2) NOT NULL DEFAULT 0,
    Notes NVARCHAR(500),
    UserId INT,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (SupplierId) REFERENCES Suppliers(Id) ON DELETE SET NULL,
    FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE SET NULL
);

-- =============================================
-- PURCHASE ITEMS
-- =============================================
CREATE TABLE IF NOT EXISTS PurchaseItems (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    PurchaseId VARCHAR(30) NOT NULL,
    ProductId INT,
    ProductName NVARCHAR(200) NOT NULL,
    Category NVARCHAR(100),
    Barcode VARCHAR(50),
    Qty INT NOT NULL DEFAULT 1,
    UnitsPerCarton INT NOT NULL DEFAULT 1,
    PurchasePrice DECIMAL(18,2) NOT NULL,
    SalePrice DECIMAL(18,2) NOT NULL,
    TotalCost DECIMAL(18,2) NOT NULL,
    MinStock INT NOT NULL DEFAULT 5,
    ExpiryDate DATE,
    Emoji NVARCHAR(10),
    FOREIGN KEY (PurchaseId) REFERENCES Purchases(Id) ON DELETE CASCADE
);

-- =============================================
-- EXPENSES
-- =============================================
CREATE TABLE IF NOT EXISTS Expenses (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Category NVARCHAR(100) NOT NULL,
    Description NVARCHAR(500) NOT NULL,
    Amount DECIMAL(18,2) NOT NULL,
    Date DATE NOT NULL,
    PaymentMethod ENUM('نقدي','بطاقة','تحويل') NOT NULL DEFAULT 'نقدي',
    Notes NVARCHAR(500),
    UserId INT,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE SET NULL
);

-- =============================================
-- ACTIVITY LOGS
-- =============================================
CREATE TABLE IF NOT EXISTS ActivityLogs (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Action NVARCHAR(100) NOT NULL,
    Detail NVARCHAR(500),
    UserName NVARCHAR(100),
    Icon NVARCHAR(10),
    Color VARCHAR(10),
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- EMPLOYEES
-- =============================================
CREATE TABLE IF NOT EXISTS Employees (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    Phone VARCHAR(20),
    NationalId VARCHAR(20),
    Position NVARCHAR(100),
    Department NVARCHAR(100),
    Salary DECIMAL(18,2) NOT NULL DEFAULT 0,
    HireDate DATE,
    Status ENUM('نشط','إجازة','موقوف','منتهي الخدمة') NOT NULL DEFAULT 'نشط',
    Address NVARCHAR(255),
    Notes NVARCHAR(500),
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- ATTENDANCE
-- =============================================
CREATE TABLE IF NOT EXISTS Attendance (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    EmployeeId INT NOT NULL,
    Date DATE NOT NULL,
    Status ENUM('حاضر','غائب','متأخر','إجازة') NOT NULL DEFAULT 'حاضر',
    CheckIn VARCHAR(10),
    CheckOut VARCHAR(10),
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_emp_date (EmployeeId, Date),
    FOREIGN KEY (EmployeeId) REFERENCES Employees(Id) ON DELETE CASCADE
);

-- =============================================
-- SALARIES
-- =============================================
CREATE TABLE IF NOT EXISTS Salaries (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    EmployeeId INT NOT NULL,
    EmployeeName NVARCHAR(100) NOT NULL,
    Month VARCHAR(7) NOT NULL,
    BaseSalary DECIMAL(18,2) NOT NULL DEFAULT 0,
    AbsentDays INT NOT NULL DEFAULT 0,
    AbsentDeduction DECIMAL(18,2) NOT NULL DEFAULT 0,
    LateDays INT NOT NULL DEFAULT 0,
    LateDeduction DECIMAL(18,2) NOT NULL DEFAULT 0,
    Bonus DECIMAL(18,2) NOT NULL DEFAULT 0,
    ExtraDeduction DECIMAL(18,2) NOT NULL DEFAULT 0,
    Net DECIMAL(18,2) NOT NULL DEFAULT 0,
    Status ENUM('مدفوع','معلق') NOT NULL DEFAULT 'مدفوع',
    PaidAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (EmployeeId) REFERENCES Employees(Id) ON DELETE CASCADE
);

-- =============================================
-- SETTINGS
-- =============================================
CREATE TABLE IF NOT EXISTS Settings (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    SettingKey VARCHAR(100) NOT NULL UNIQUE,
    SettingValue TEXT,
    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =============================================
-- SEED DATA
-- =============================================

-- Admin user (password: admin123)
INSERT INTO Users (Name, Email, Phone, PasswordHash, Role, Status)
VALUES
('أحمد محمد', 'ahmed@pos.com', '01012345678', '$2a$11$rBQOdD3YQnqnkCbv5Y4Q6.6MQoN8UXW4Jfu5EVoK8Y3jO5I9Wp9pS', 'مدير', 'نشط'),
('فاطمة حسن', 'fatma@pos.com', '01098765432', '$2a$11$rBQOdD3YQnqnkCbv5Y4Q6.6MQoN8UXW4Jfu5EVoK8Y3jO5I9Wp9pS', 'كاشير', 'نشط'),
('محمد علي', 'mohamed@pos.com', '01155556666', '$2a$11$rBQOdD3YQnqnkCbv5Y4Q6.6MQoN8UXW4Jfu5EVoK8Y3jO5I9Wp9pS', 'كاشير', 'معلق');

-- Suppliers
INSERT INTO Suppliers (Name, Phone, Email, Address, TotalPurchases, Outstanding)
VALUES
('شركة الألبان الوطنية', '0223456789', 'contact@dairy.com', 'القاهرة - العبور', 120000, 2400),
('المخبز الذهبي', '0223456788', 'info@goldenbakery.com', 'الجيزة - الهرم', 83000, 3000);

-- Products
INSERT INTO Products (Name, Barcode, Category, PurchasePrice, SalePrice, Stock, MinStock, SupplierId, ExpiryDate, Emoji)
VALUES
('حليب كامل الدسم', '6221234567890', 'ألبان', 20, 25, 45, 10, 1, '2026-04-15', '🥛'),
('خبز أبيض', '6221234567891', 'مخبوزات', 3, 5, 120, 20, 2, '2026-03-15', '🍞'),
('شامبو أطفال', '6221234567892', 'عناية شخصية', 30, 45, 5, 20, 1, '2027-01-10', '🧴'),
('معجون أسنان', '6221234567893', 'عناية شخصية', 15, 22, 8, 15, 2, '2027-06-20', '🦷'),
('عصير برتقال', '6221234567894', 'مشروبات', 10, 15, 28, 40, 1, '2026-05-01', '🍊');

-- Customers
INSERT INTO Customers (Name, Phone, Email, Address, TotalSales, InvoiceCount, LoyaltyPoints)
VALUES
('محمد أحمد', '01012345678', 'mohamed@email.com', 'القاهرة، مصر الجديدة', 15800, 42, 1580),
('فاطمة حسن', '01098765432', 'fatma@email.com', 'الجيزة، المهندسين', 8900, 28, 890),
('أحمد علي', '01155556666', 'ahmed@email.com', 'القاهرة، مدينة نصر', 22400, 65, 2240);

-- Settings
INSERT INTO Settings (SettingKey, SettingValue) VALUES
('storeName', 'سوبر ماركت النيل'),
('storePhone', '01012345678'),
('storeEmail', 'store@example.com'),
('storeAddress', 'القاهرة، مصر الجديدة'),
('storeFooter', 'شكراً لتعاملكم معنا'),
('storeTaxId', ''),
('invoicePrefix', 'INV'),
('invoiceStart', '1000'),
('showTax', 'true'),
('printAuto', 'false'),
('requireCustomer', 'false'),
('allowDiscount', 'true'),
('taxRate', '14'),
('currency', 'ج.م'),
('taxIncluded', 'false'),
('roundPrices', 'false'),
('notifyLowStock', 'true'),
('notifyExpiry', 'true'),
('primaryColor', '#1e3a6e'),
('compactMode', 'false');

-- Activity logs
INSERT INTO ActivityLogs (Action, Detail, UserName, Icon, Color)
VALUES
('إنشاء فاتورة', 'INV-60008460 - 28.5 ج.م', 'أحمد محمد', '🧾', '#10b981'),
('إنشاء فاتورة', 'INV-60008459 - 33.97 ج.م', 'أحمد محمد', '🧾', '#10b981');
