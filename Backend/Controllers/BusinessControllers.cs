using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POS.API.Data;
using POS.API.DTOs;
using POS.API.Models;
using POS.API.Services;

namespace POS.API.Controllers;

// ============================================================
// PURCHASES
// ============================================================
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PurchasesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly LogService _log;
    public PurchasesController(AppDbContext db, LogService log) { _db = db; _log = log; }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var list = await _db.Purchases.Include(p => p.Items)
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => new PurchaseDto(
                p.Id, p.Date, p.SupplierId, p.SupplierName, p.InvoiceNumber, p.PaymentMethod, p.Total, p.Notes, p.CreatedAt,
                p.Items.Select(i => new PurchaseItemDto(i.Id, i.ProductId, i.ProductName, i.Category, i.Barcode, i.Qty, i.UnitsPerCarton, i.PurchasePrice, i.SalePrice, i.TotalCost, i.MinStock, i.ExpiryDate, i.Emoji)).ToList()
            )).ToListAsync();
        return Ok(list);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePurchaseRequest req)
    {
        var purchaseId = $"PUR-{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}";
        var total = req.Items.Sum(i => i.PurchasePrice * i.Qty);

        var purchase = new Purchase
        {
            Id = purchaseId,
            Date = req.Date,
            SupplierId = req.SupplierId,
            SupplierName = req.SupplierName,
            InvoiceNumber = req.InvoiceNumber,
            PaymentMethod = req.PaymentMethod,
            Total = total,
            Notes = req.Notes,
            CreatedAt = DateTime.UtcNow
        };

        foreach (var item in req.Items)
        {
            var totalCost = item.PurchasePrice * item.Qty;
            purchase.Items.Add(new PurchaseItem
            {
                PurchaseId = purchaseId,
                ProductName = item.ProductName,
                Category = item.Category,
                Barcode = item.Barcode,
                Qty = item.Qty,
                UnitsPerCarton = item.UnitsPerCarton,
                PurchasePrice = item.PurchasePrice,
                SalePrice = item.SalePrice,
                TotalCost = totalCost,
                MinStock = item.MinStock,
                ExpiryDate = item.ExpiryDate,
                Emoji = item.Emoji
            });

            // Add/update product stock
            var product = await _db.Products.FirstOrDefaultAsync(p => p.Name == item.ProductName);
            if (product != null)
            {
                product.Stock += item.Qty;
                product.PurchasePrice = item.PurchasePrice;
                product.SalePrice = item.SalePrice;
                product.UpdatedAt = DateTime.UtcNow;
                if (item.ExpiryDate.HasValue) product.ExpiryDate = item.ExpiryDate;
            }
            else
            {
                _db.Products.Add(new Product
                {
                    Name = item.ProductName, Barcode = item.Barcode, Category = item.Category,
                    PurchasePrice = item.PurchasePrice, SalePrice = item.SalePrice,
                    Stock = item.Qty, MinStock = item.MinStock, SupplierId = req.SupplierId,
                    ExpiryDate = item.ExpiryDate, Emoji = item.Emoji, UnitsPerCarton = item.UnitsPerCarton
                });
            }
        }

        // Update supplier totals
        if (req.SupplierId.HasValue)
        {
            var supplier = await _db.Suppliers.FindAsync(req.SupplierId.Value);
            if (supplier != null) supplier.TotalPurchases += total;
        }

        _db.Purchases.Add(purchase);
        await _db.SaveChangesAsync();
        await _log.AddAsync("فاتورة شراء", $"{purchaseId} - {req.SupplierName}", User.Identity?.Name, "🛒", "#8b5cf6");
        return Created($"/api/purchases/{purchaseId}", purchaseId);
    }
}

// ============================================================
// EXPENSES
// ============================================================
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ExpensesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly LogService _log;
    public ExpensesController(AppDbContext db, LogService log) { _db = db; _log = log; }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var list = await _db.Expenses.OrderByDescending(e => e.CreatedAt)
            .Select(e => new ExpenseDto(e.Id, e.Category, e.Description, e.Amount, e.Date, e.PaymentMethod, e.Notes, e.CreatedAt))
            .ToListAsync();
        return Ok(list);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateExpenseRequest req)
    {
        var e = new Expense { Category = req.Category, Description = req.Description, Amount = req.Amount, Date = req.Date, PaymentMethod = req.PaymentMethod, Notes = req.Notes };
        _db.Expenses.Add(e);
        await _db.SaveChangesAsync();
        await _log.AddAsync("مصروف جديد", $"{req.Description} - {req.Amount:N2} ج.م", User.Identity?.Name, "💸", "#dc2626");
        return Created($"/api/expenses/{e.Id}", e.Id);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var e = await _db.Expenses.FindAsync(id);
        if (e == null) return NotFound();
        _db.Expenses.Remove(e);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

// ============================================================
// SHIFTS
// ============================================================
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ShiftsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly LogService _log;
    public ShiftsController(AppDbContext db, LogService log) { _db = db; _log = log; }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var shifts = await _db.Shifts.Include(s => s.Invoices).OrderByDescending(s => s.StartTime).ToListAsync();
        var result = shifts.Select(s => new ShiftDto(
            s.Id, s.Cashier, s.OpeningBalance, s.StartTime, s.EndTime, s.Status,
            s.Invoices.Count, s.Invoices.Sum(i => i.Total)
        ));
        return Ok(result);
    }

    [HttpPost("open")]
    public async Task<IActionResult> Open([FromBody] OpenShiftRequest req)
    {
        var existing = await _db.Shifts.AnyAsync(s => s.Status == "مفتوح");
        if (existing) return BadRequest(new { message = "يوجد شفت مفتوح بالفعل" });

        var shift = new Shift
        {
            Cashier = req.Cashier,
            OpeningBalance = req.OpeningBalance,
            StartTime = DateTime.UtcNow,
            Status = "مفتوح"
        };
        _db.Shifts.Add(shift);
        await _db.SaveChangesAsync();
        await _log.AddAsync("فتح شفت", $"كاشير: {req.Cashier}", User.Identity?.Name, "⏰", "#f59e0b");
        return Ok(new ShiftDto(shift.Id, shift.Cashier, shift.OpeningBalance, shift.StartTime, null, "مفتوح", 0, 0));
    }

    [HttpPost("close")]
    public async Task<IActionResult> Close([FromBody] CloseShiftRequest req)
    {
        var shift = await _db.Shifts.FindAsync(req.ShiftId);
        if (shift == null) return NotFound();
        shift.EndTime = DateTime.UtcNow;
        shift.Status = "مغلق";
        await _db.SaveChangesAsync();
        await _log.AddAsync("إغلاق شفت", $"شفت #{req.ShiftId}", User.Identity?.Name, "⏰", "#64748b");
        return NoContent();
    }

    [HttpGet("active")]
    public async Task<IActionResult> GetActive()
    {
        var shift = await _db.Shifts.Include(s => s.Invoices).FirstOrDefaultAsync(s => s.Status == "مفتوح");
        if (shift == null) return Ok(null);
        return Ok(new ShiftDto(shift.Id, shift.Cashier, shift.OpeningBalance, shift.StartTime, null, "مفتوح",
            shift.Invoices.Count, shift.Invoices.Sum(i => i.Total)));
    }
}

// ============================================================
// DASHBOARD
// ============================================================
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _db;
    public DashboardController(AppDbContext db) { _db = db; }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var today = DateTime.Today;
        var todayInvoices = await _db.Invoices.Where(i => i.Date.Date == today && i.Status == "مكتملة").ToListAsync();
        var totalExpenses = await _db.Expenses.SumAsync(e => (decimal?)e.Amount) ?? 0;
        var totalPurchases = await _db.Purchases.SumAsync(p => (decimal?)p.Total) ?? 0;
        var productCount = await _db.Products.CountAsync();
        var lowStockCount = await _db.Products.CountAsync(p => p.Stock < p.MinStock);
        var customerCount = await _db.Customers.CountAsync();

        return Ok(new DashboardStats(
            todayInvoices.Sum(i => i.Total),
            todayInvoices.Count,
            productCount,
            lowStockCount,
            totalExpenses,
            totalPurchases,
            customerCount
        ));
    }

    [HttpGet("weekly-sales")]
    public async Task<IActionResult> GetWeeklySales()
    {
        var from = DateTime.Today.AddDays(-6);
        var invoices = await _db.Invoices
            .Where(i => i.Date.Date >= from && i.Status == "مكتملة")
            .GroupBy(i => i.Date.Date)
            .Select(g => new { Date = g.Key, Total = g.Sum(i => i.Total) })
            .ToListAsync();

        var result = Enumerable.Range(0, 7).Select(i =>
        {
            var d = from.AddDays(i);
            var dayName = d.DayOfWeek switch
            {
                DayOfWeek.Saturday => "السبت",
                DayOfWeek.Sunday => "الأحد",
                DayOfWeek.Monday => "الإثنين",
                DayOfWeek.Tuesday => "الثلاثاء",
                DayOfWeek.Wednesday => "الأربعاء",
                DayOfWeek.Thursday => "الخميس",
                DayOfWeek.Friday => "الجمعة",
                _ => d.ToString("ddd")
            };
            var amount = invoices.FirstOrDefault(x => x.Date == d)?.Total ?? 0;
            return new { day = dayName, amount };
        });

        return Ok(result);
    }

    [HttpGet("category-sales")]
    public async Task<IActionResult> GetCategorySales()
    {
        var result = await _db.InvoiceItems
            .Join(_db.Products, ii => ii.ProductId, p => p.Id, (ii, p) => new { p.Category, ii.Total })
            .GroupBy(x => x.Category)
            .Select(g => new { name = g.Key ?? "أخرى", value = g.Sum(x => x.Total) })
            .ToListAsync();
        return Ok(result);
    }
}
