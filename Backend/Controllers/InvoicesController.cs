using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POS.API.Data;
using POS.API.DTOs;
using POS.API.Models;
using POS.API.Services;

namespace POS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class InvoicesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly LogService _log;

    public InvoicesController(AppDbContext db, LogService log)
    {
        _db = db;
        _log = log;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] string? date, [FromQuery] string? from, [FromQuery] string? to)
    {
        var query = _db.Invoices.Include(i => i.Items).AsQueryable();

        if (!string.IsNullOrEmpty(search))
            query = query.Where(i => i.Id.Contains(search) || i.CustomerName.Contains(search));

        if (!string.IsNullOrEmpty(date) && DateTime.TryParse(date, out var d))
            query = query.Where(i => i.Date.Date == d.Date);

        if (!string.IsNullOrEmpty(from) && DateTime.TryParse(from, out var df))
            query = query.Where(i => i.Date.Date >= df.Date);

        if (!string.IsNullOrEmpty(to) && DateTime.TryParse(to, out var dt))
            query = query.Where(i => i.Date.Date <= dt.Date);

        var list = await query.OrderByDescending(i => i.CreatedAt).Select(i => new InvoiceDto(
            i.Id, i.Date, i.CustomerId, i.CustomerName, i.Subtotal, i.Discount, i.Tax, i.Total,
            i.PaymentMethod, i.Status, i.ShiftId, i.Notes, i.CreatedAt,
            i.Items.Select(it => new InvoiceItemDto(it.Id, it.ProductId, it.ProductName, it.Qty, it.Price, it.Discount, it.Total)).ToList()
        )).ToListAsync();

        return Ok(list);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id)
    {
        var inv = await _db.Invoices.Include(i => i.Items).FirstOrDefaultAsync(i => i.Id == id);
        if (inv == null) return NotFound();
        return Ok(new InvoiceDto(inv.Id, inv.Date, inv.CustomerId, inv.CustomerName, inv.Subtotal,
            inv.Discount, inv.Tax, inv.Total, inv.PaymentMethod, inv.Status, inv.ShiftId, inv.Notes, inv.CreatedAt,
            inv.Items.Select(it => new InvoiceItemDto(it.Id, it.ProductId, it.ProductName, it.Qty, it.Price, it.Discount, it.Total)).ToList()));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateInvoiceRequest req)
    {
        var invoiceId = $"INV-{new Random().Next(10000000, 99999999)}";

        var invoice = new Invoice
        {
            Id = invoiceId,
            Date = DateTime.Today,
            CustomerId = req.CustomerId,
            CustomerName = req.CustomerName,
            Subtotal = req.Subtotal,
            Discount = req.Discount,
            Tax = req.Tax,
            Total = req.Total,
            PaymentMethod = req.PaymentMethod,
            ShiftId = req.ShiftId,
            Notes = req.Notes,
            Status = "مكتملة",
            CreatedAt = DateTime.UtcNow
        };

        foreach (var item in req.Items)
        {
            invoice.Items.Add(new InvoiceItem
            {
                InvoiceId = invoiceId,
                ProductId = item.ProductId,
                ProductName = item.ProductName,
                Qty = item.Qty,
                Price = item.Price,
                Discount = item.Discount,
                Total = (item.Price * item.Qty) - item.Discount
            });

            // Deduct stock
            if (item.ProductId.HasValue)
            {
                var product = await _db.Products.FindAsync(item.ProductId.Value);
                if (product != null)
                {
                    product.Stock = Math.Max(0, product.Stock - item.Qty);
                    product.UpdatedAt = DateTime.UtcNow;
                }
            }
        }

        _db.Invoices.Add(invoice);

        // Update customer stats
        if (req.CustomerId.HasValue)
        {
            var customer = await _db.Customers.FindAsync(req.CustomerId.Value);
            if (customer != null)
            {
                customer.TotalSales += req.Total;
                customer.InvoiceCount++;
                customer.LoyaltyPoints += (int)(req.Total);
            }
        }

        await _db.SaveChangesAsync();
        await _log.AddAsync("إنشاء فاتورة", $"{invoiceId} - {req.Total:N2} ج.م", User.Identity?.Name, "🧾", "#10b981");

        return Created($"/api/invoices/{invoiceId}", invoiceId);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var inv = await _db.Invoices.FindAsync(id);
        if (inv == null) return NotFound();
        inv.Status = "ملغاة";
        await _db.SaveChangesAsync();
        await _log.AddAsync("إلغاء فاتورة", id, User.Identity?.Name, "🗑️", "#ef4444");
        return NoContent();
    }
}
