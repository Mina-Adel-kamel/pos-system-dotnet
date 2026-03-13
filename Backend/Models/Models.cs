using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace POS.API.Models;

// ============================================================
// USER
// ============================================================
public class User
{
    public int Id { get; set; }
    [Required] public string Name { get; set; } = "";
    [Required] public string Email { get; set; } = "";
    public string? Phone { get; set; }
    [Required] public string PasswordHash { get; set; } = "";
    public string Role { get; set; } = "كاشير";
    public string Status { get; set; } = "نشط";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
    public ICollection<Expense> Expenses { get; set; } = new List<Expense>();
}

// ============================================================
// SUPPLIER
// ============================================================
public class Supplier
{
    public int Id { get; set; }
    [Required] public string Name { get; set; } = "";
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Address { get; set; }
    public decimal TotalPurchases { get; set; }
    public decimal Outstanding { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Product> Products { get; set; } = new List<Product>();
    public ICollection<Purchase> Purchases { get; set; } = new List<Purchase>();
}

// ============================================================
// PRODUCT
// ============================================================
public class Product
{
    public int Id { get; set; }
    [Required] public string Name { get; set; } = "";
    public string? Barcode { get; set; }
    public string? Category { get; set; }
    public decimal PurchasePrice { get; set; }
    public decimal SalePrice { get; set; }
    public int Stock { get; set; }
    public int MinStock { get; set; } = 5;
    public int? SupplierId { get; set; }
    public Supplier? Supplier { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public string? Emoji { get; set; }
    public int UnitsPerCarton { get; set; } = 1;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

// ============================================================
// CUSTOMER
// ============================================================
public class Customer
{
    public int Id { get; set; }
    [Required] public string Name { get; set; } = "";
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Address { get; set; }
    public decimal TotalSales { get; set; }
    public int InvoiceCount { get; set; }
    public int LoyaltyPoints { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
}

// ============================================================
// SHIFT
// ============================================================
public class Shift
{
    public int Id { get; set; }
    [Required] public string Cashier { get; set; } = "";
    public decimal OpeningBalance { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime? EndTime { get; set; }
    public string Status { get; set; } = "مفتوح";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
}

// ============================================================
// INVOICE
// ============================================================
public class Invoice
{
    [Key] public string Id { get; set; } = "";
    public DateTime Date { get; set; }
    public int? CustomerId { get; set; }
    public Customer? Customer { get; set; }
    public string CustomerName { get; set; } = "عميل نقدي";
    public decimal Subtotal { get; set; }
    public decimal Discount { get; set; }
    public decimal Tax { get; set; }
    public decimal Total { get; set; }
    public string PaymentMethod { get; set; } = "نقدي";
    public string Status { get; set; } = "مكتملة";
    public int? ShiftId { get; set; }
    public Shift? Shift { get; set; }
    public int? UserId { get; set; }
    public User? User { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<InvoiceItem> Items { get; set; } = new List<InvoiceItem>();
}

// ============================================================
// INVOICE ITEM
// ============================================================
public class InvoiceItem
{
    public int Id { get; set; }
    [Required] public string InvoiceId { get; set; } = "";
    public Invoice? Invoice { get; set; }
    public int? ProductId { get; set; }
    public Product? Product { get; set; }
    [Required] public string ProductName { get; set; } = "";
    public int Qty { get; set; } = 1;
    public decimal Price { get; set; }
    public decimal Discount { get; set; }
    public decimal Total { get; set; }
}

// ============================================================
// PURCHASE
// ============================================================
public class Purchase
{
    [Key] public string Id { get; set; } = "";
    public DateTime Date { get; set; }
    public int? SupplierId { get; set; }
    public Supplier? Supplier { get; set; }
    public string SupplierName { get; set; } = "";
    public string? InvoiceNumber { get; set; }
    public string PaymentMethod { get; set; } = "نقدي";
    public decimal Total { get; set; }
    public string? Notes { get; set; }
    public int? UserId { get; set; }
    public User? User { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<PurchaseItem> Items { get; set; } = new List<PurchaseItem>();
}

// ============================================================
// PURCHASE ITEM
// ============================================================
public class PurchaseItem
{
    public int Id { get; set; }
    [Required] public string PurchaseId { get; set; } = "";
    public Purchase? Purchase { get; set; }
    public int? ProductId { get; set; }
    public string ProductName { get; set; } = "";
    public string? Category { get; set; }
    public string? Barcode { get; set; }
    public int Qty { get; set; } = 1;
    public int UnitsPerCarton { get; set; } = 1;
    public decimal PurchasePrice { get; set; }
    public decimal SalePrice { get; set; }
    public decimal TotalCost { get; set; }
    public int MinStock { get; set; } = 5;
    public DateTime? ExpiryDate { get; set; }
    public string? Emoji { get; set; }
}

// ============================================================
// EXPENSE
// ============================================================
public class Expense
{
    public int Id { get; set; }
    [Required] public string Category { get; set; } = "";
    [Required] public string Description { get; set; } = "";
    public decimal Amount { get; set; }
    public DateTime Date { get; set; }
    public string PaymentMethod { get; set; } = "نقدي";
    public string? Notes { get; set; }
    public int? UserId { get; set; }
    public User? User { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

// ============================================================
// ACTIVITY LOG
// ============================================================
public class ActivityLog
{
    public int Id { get; set; }
    [Required] public string Action { get; set; } = "";
    public string? Detail { get; set; }
    public string? UserName { get; set; }
    public string? Icon { get; set; }
    public string? Color { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

// ============================================================
// EMPLOYEE
// ============================================================
public class Employee
{
    public int Id { get; set; }
    [Required] public string Name { get; set; } = "";
    public string? Phone { get; set; }
    public string? NationalId { get; set; }
    public string? Position { get; set; }
    public string? Department { get; set; }
    public decimal Salary { get; set; }
    public DateTime? HireDate { get; set; }
    public string Status { get; set; } = "نشط";
    public string? Address { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Attendance> Attendances { get; set; } = new List<Attendance>();
    public ICollection<Salary> Salaries { get; set; } = new List<Salary>();
}

// ============================================================
// ATTENDANCE
// ============================================================
public class Attendance
{
    public int Id { get; set; }
    [Required] public int EmployeeId { get; set; }
    public Employee? Employee { get; set; }
    public DateTime Date { get; set; }
    public string Status { get; set; } = "حاضر";
    public string? CheckIn { get; set; }
    public string? CheckOut { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

// ============================================================
// SALARY
// ============================================================
public class Salary
{
    public int Id { get; set; }
    [Required] public int EmployeeId { get; set; }
    public Employee? Employee { get; set; }
    [Required] public string EmployeeName { get; set; } = "";
    [Required] public string Month { get; set; } = "";
    public decimal BaseSalary { get; set; }
    public int AbsentDays { get; set; }
    public decimal AbsentDeduction { get; set; }
    public int LateDays { get; set; }
    public decimal LateDeduction { get; set; }
    public decimal Bonus { get; set; }
    public decimal ExtraDeduction { get; set; }
    public decimal Net { get; set; }
    public string Status { get; set; } = "مدفوع";
    public DateTime PaidAt { get; set; } = DateTime.UtcNow;
}

// ============================================================
// SETTING
// ============================================================
public class Setting
{
    public int Id { get; set; }
    [Required] public string SettingKey { get; set; } = "";
    public string? SettingValue { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
