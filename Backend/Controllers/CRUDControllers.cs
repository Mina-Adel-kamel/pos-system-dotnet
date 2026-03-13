using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POS.API.Data;
using POS.API.DTOs;
using POS.API.Models;
using POS.API.Services;

namespace POS.API.Controllers;

// ============================================================
// CUSTOMERS
// ============================================================
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CustomersController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly LogService _log;
    public CustomersController(AppDbContext db, LogService log) { _db = db; _log = log; }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var list = await _db.Customers.OrderByDescending(c => c.CreatedAt)
            .Select(c => new CustomerDto(c.Id, c.Name, c.Phone, c.Email, c.Address, c.TotalSales, c.InvoiceCount, c.LoyaltyPoints, c.CreatedAt))
            .ToListAsync();
        return Ok(list);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCustomerRequest req)
    {
        var c = new Customer { Name = req.Name, Phone = req.Phone, Email = req.Email, Address = req.Address };
        _db.Customers.Add(c);
        await _db.SaveChangesAsync();
        await _log.AddAsync("إضافة عميل", c.Name, User.Identity?.Name, "👤", "#ec4899");
        return Created($"/api/customers/{c.Id}", c.Id);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCustomerRequest req)
    {
        var c = await _db.Customers.FindAsync(id);
        if (c == null) return NotFound();
        c.Name = req.Name; c.Phone = req.Phone; c.Email = req.Email; c.Address = req.Address;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var c = await _db.Customers.FindAsync(id);
        if (c == null) return NotFound();
        _db.Customers.Remove(c);
        await _db.SaveChangesAsync();
        await _log.AddAsync("حذف عميل", c.Name, User.Identity?.Name, "🗑️", "#ef4444");
        return NoContent();
    }

    [HttpPost("redeem-points")]
    public async Task<IActionResult> RedeemPoints([FromBody] RedeemPointsRequest req)
    {
        var c = await _db.Customers.FindAsync(req.CustomerId);
        if (c == null) return NotFound();
        if (c.LoyaltyPoints < req.Points) return BadRequest(new { message = "نقاط غير كافية" });
        c.LoyaltyPoints -= req.Points;
        await _db.SaveChangesAsync();
        return Ok(new { discount = req.Points * 0.1m, remainingPoints = c.LoyaltyPoints });
    }
}

// ============================================================
// SUPPLIERS
// ============================================================
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SuppliersController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly LogService _log;
    public SuppliersController(AppDbContext db, LogService log) { _db = db; _log = log; }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var list = await _db.Suppliers.OrderByDescending(s => s.CreatedAt)
            .Select(s => new SupplierDto(s.Id, s.Name, s.Phone, s.Email, s.Address, s.TotalPurchases, s.Outstanding, s.CreatedAt))
            .ToListAsync();
        return Ok(list);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateSupplierRequest req)
    {
        var s = new Supplier { Name = req.Name, Phone = req.Phone, Email = req.Email, Address = req.Address };
        _db.Suppliers.Add(s);
        await _db.SaveChangesAsync();
        await _log.AddAsync("إضافة مورد", s.Name, User.Identity?.Name, "🚚", "#14b8a6");
        return Created($"/api/suppliers/{s.Id}", s.Id);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateSupplierRequest req)
    {
        var s = await _db.Suppliers.FindAsync(id);
        if (s == null) return NotFound();
        s.Name = req.Name; s.Phone = req.Phone; s.Email = req.Email; s.Address = req.Address;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var s = await _db.Suppliers.FindAsync(id);
        if (s == null) return NotFound();
        _db.Suppliers.Remove(s);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

// ============================================================
// USERS
// ============================================================
[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "مدير")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly LogService _log;
    public UsersController(AppDbContext db, LogService log) { _db = db; _log = log; }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var list = await _db.Users.OrderByDescending(u => u.CreatedAt)
            .Select(u => new UserDto(u.Id, u.Name, u.Email, u.Phone, u.Role, u.Status, u.CreatedAt))
            .ToListAsync();
        return Ok(list);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserRequest req)
    {
        if (await _db.Users.AnyAsync(u => u.Email == req.Email))
            return BadRequest(new { message = "البريد الإلكتروني مسجل مسبقاً" });

        var u = new User
        {
            Name = req.Name, Email = req.Email, Phone = req.Phone,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            Role = req.Role, Status = req.Status
        };
        _db.Users.Add(u);
        await _db.SaveChangesAsync();
        await _log.AddAsync("تسجيل مستخدم", u.Name, User.Identity?.Name, "👤", "#7c3aed");
        return Created($"/api/users/{u.Id}", u.Id);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateUserRequest req)
    {
        var u = await _db.Users.FindAsync(id);
        if (u == null) return NotFound();
        u.Name = req.Name; u.Email = req.Email; u.Phone = req.Phone;
        u.Role = req.Role; u.Status = req.Status; u.UpdatedAt = DateTime.UtcNow;
        if (!string.IsNullOrWhiteSpace(req.Password))
            u.PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password);
        await _db.SaveChangesAsync();
        await _log.AddAsync("تعديل مستخدم", u.Name, User.Identity?.Name, "👤", "#7c3aed");
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var u = await _db.Users.FindAsync(id);
        if (u == null) return NotFound();
        _db.Users.Remove(u);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
