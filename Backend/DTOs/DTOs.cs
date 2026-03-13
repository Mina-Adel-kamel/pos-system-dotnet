namespace POS.API.DTOs;

// ============================================================
// AUTH
// ============================================================
public record LoginRequest(string Email, string Password);
public record LoginResponse(string Token, string Name, string Role, int UserId);

// ============================================================
// USER
// ============================================================
public record UserDto(int Id, string Name, string Email, string? Phone, string Role, string Status, DateTime CreatedAt);
public record CreateUserRequest(string Name, string Email, string? Phone, string Password, string Role, string Status);
public record UpdateUserRequest(string Name, string Email, string? Phone, string? Password, string Role, string Status);

// ============================================================
// SUPPLIER
// ============================================================
public record SupplierDto(int Id, string Name, string? Phone, string? Email, string? Address, decimal TotalPurchases, decimal Outstanding, DateTime CreatedAt);
public record CreateSupplierRequest(string Name, string? Phone, string? Email, string? Address);
public record UpdateSupplierRequest(string Name, string? Phone, string? Email, string? Address);

// ============================================================
// PRODUCT
// ============================================================
public record ProductDto(int Id, string Name, string? Barcode, string? Category, decimal PurchasePrice, decimal SalePrice, int Stock, int MinStock, int? SupplierId, string? SupplierName, DateTime? ExpiryDate, string? Emoji, int UnitsPerCarton, DateTime CreatedAt);
public record CreateProductRequest(string Name, string? Barcode, string? Category, decimal PurchasePrice, decimal SalePrice, int Stock, int MinStock, int? SupplierId, DateTime? ExpiryDate, string? Emoji, int UnitsPerCarton = 1);
public record UpdateProductRequest(string Name, string? Barcode, string? Category, decimal PurchasePrice, decimal SalePrice, int Stock, int MinStock, int? SupplierId, DateTime? ExpiryDate, string? Emoji, int UnitsPerCarton = 1);
public record UpdateStockRequest(int Stock);

// ============================================================
// CUSTOMER
// ============================================================
public record CustomerDto(int Id, string Name, string? Phone, string? Email, string? Address, decimal TotalSales, int InvoiceCount, int LoyaltyPoints, DateTime CreatedAt);
public record CreateCustomerRequest(string Name, string? Phone, string? Email, string? Address);
public record UpdateCustomerRequest(string Name, string? Phone, string? Email, string? Address);
public record RedeemPointsRequest(int CustomerId, int Points);

// ============================================================
// SHIFT
// ============================================================
public record ShiftDto(int Id, string Cashier, decimal OpeningBalance, DateTime StartTime, DateTime? EndTime, string Status, int InvoiceCount, decimal TotalSales);
public record OpenShiftRequest(string Cashier, decimal OpeningBalance);
public record CloseShiftRequest(int ShiftId);

// ============================================================
// INVOICE
// ============================================================
public record InvoiceItemDto(int Id, int? ProductId, string ProductName, int Qty, decimal Price, decimal Discount, decimal Total);
public record InvoiceDto(string Id, DateTime Date, int? CustomerId, string CustomerName, decimal Subtotal, decimal Discount, decimal Tax, decimal Total, string PaymentMethod, string Status, int? ShiftId, string? Notes, DateTime CreatedAt, List<InvoiceItemDto> Items);

public record CreateInvoiceItemRequest(int? ProductId, string ProductName, int Qty, decimal Price, decimal Discount);
public record CreateInvoiceRequest(
    int? CustomerId,
    string CustomerName,
    decimal Subtotal,
    decimal Discount,
    decimal Tax,
    decimal Total,
    string PaymentMethod,
    int? ShiftId,
    string? Notes,
    List<CreateInvoiceItemRequest> Items
);

// ============================================================
// PURCHASE
// ============================================================
public record PurchaseItemDto(int Id, int? ProductId, string ProductName, string? Category, string? Barcode, int Qty, int UnitsPerCarton, decimal PurchasePrice, decimal SalePrice, decimal TotalCost, int MinStock, DateTime? ExpiryDate, string? Emoji);
public record PurchaseDto(string Id, DateTime Date, int? SupplierId, string SupplierName, string? InvoiceNumber, string PaymentMethod, decimal Total, string? Notes, DateTime CreatedAt, List<PurchaseItemDto> Items);

public record CreatePurchaseItemRequest(string ProductName, string? Category, string? Barcode, int Qty, int UnitsPerCarton, decimal PurchasePrice, decimal SalePrice, int MinStock, DateTime? ExpiryDate, string? Emoji);
public record CreatePurchaseRequest(
    DateTime Date,
    int? SupplierId,
    string SupplierName,
    string? InvoiceNumber,
    string PaymentMethod,
    string? Notes,
    List<CreatePurchaseItemRequest> Items
);

// ============================================================
// EXPENSE
// ============================================================
public record ExpenseDto(int Id, string Category, string Description, decimal Amount, DateTime Date, string PaymentMethod, string? Notes, DateTime CreatedAt);
public record CreateExpenseRequest(string Category, string Description, decimal Amount, DateTime Date, string PaymentMethod, string? Notes);

// ============================================================
// EMPLOYEE
// ============================================================
public record EmployeeDto(int Id, string Name, string? Phone, string? NationalId, string? Position, string? Department, decimal Salary, DateTime? HireDate, string Status, string? Address, string? Notes, DateTime CreatedAt);
public record CreateEmployeeRequest(string Name, string? Phone, string? NationalId, string? Position, string? Department, decimal Salary, DateTime? HireDate, string Status, string? Address, string? Notes);
public record UpdateEmployeeRequest(string Name, string? Phone, string? NationalId, string? Position, string? Department, decimal Salary, DateTime? HireDate, string Status, string? Address, string? Notes);

// ============================================================
// ATTENDANCE
// ============================================================
public record AttendanceDto(int Id, int EmployeeId, string EmployeeName, DateTime Date, string Status, string? CheckIn, string? CheckOut);
public record MarkAttendanceRequest(int EmployeeId, DateTime Date, string Status, string? CheckIn, string? CheckOut);

// ============================================================
// SALARY
// ============================================================
public record SalaryDto(int Id, int EmployeeId, string EmployeeName, string Month, decimal BaseSalary, int AbsentDays, decimal AbsentDeduction, int LateDays, decimal LateDeduction, decimal Bonus, decimal ExtraDeduction, decimal Net, string Status, DateTime PaidAt);
public record PaySalaryRequest(int EmployeeId, string Month, decimal BaseSalary, int AbsentDays, decimal AbsentDeduction, int LateDays, decimal LateDeduction, decimal Bonus, decimal ExtraDeduction, decimal Net);
public record PayAllSalariesRequest(List<PaySalaryRequest> Salaries);

// ============================================================
// SETTINGS
// ============================================================
public record SettingDto(string Key, string? Value);
public record UpdateSettingsRequest(Dictionary<string, string> Settings);

// ============================================================
// ACTIVITY LOG
// ============================================================
public record ActivityLogDto(int Id, string Action, string? Detail, string? UserName, string? Icon, string? Color, DateTime CreatedAt);
public record CreateLogRequest(string Action, string? Detail, string? UserName, string? Icon, string? Color);

// ============================================================
// DASHBOARD
// ============================================================
public record DashboardStats(
    decimal TodaySales,
    int TodayInvoices,
    int ProductCount,
    int LowStockCount,
    decimal TotalExpenses,
    decimal TotalPurchases,
    int CustomerCount
);
