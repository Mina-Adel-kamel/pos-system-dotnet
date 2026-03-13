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
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly LogService _log;

    public ProductsController(AppDbContext db, LogService log)
    {
        _db = db;
        _log = log;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var products = await _db.Products
            .Include(p => p.Supplier)
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => new ProductDto(
                p.Id, p.Name, p.Barcode, p.Category, p.PurchasePrice, p.SalePrice,
                p.Stock, p.MinStock, p.SupplierId, p.Supplier != null ? p.Supplier.Name : null,
                p.ExpiryDate, p.Emoji, p.UnitsPerCarton, p.CreatedAt
            ))
            .ToListAsync();
        return Ok(products);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var p = await _db.Products.Include(x => x.Supplier).FirstOrDefaultAsync(x => x.Id == id);
        if (p == null) return NotFound();
        return Ok(new ProductDto(p.Id, p.Name, p.Barcode, p.Category, p.PurchasePrice, p.SalePrice,
            p.Stock, p.MinStock, p.SupplierId, p.Supplier?.Name, p.ExpiryDate, p.Emoji, p.UnitsPerCarton, p.CreatedAt));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateProductRequest req)
    {
        var product = new Product
        {
            Name = req.Name, Barcode = req.Barcode, Category = req.Category,
            PurchasePrice = req.PurchasePrice, SalePrice = req.SalePrice,
            Stock = req.Stock, MinStock = req.MinStock, SupplierId = req.SupplierId,
            ExpiryDate = req.ExpiryDate, Emoji = req.Emoji, UnitsPerCarton = req.UnitsPerCarton
        };
        _db.Products.Add(product);
        await _db.SaveChangesAsync();
        await _log.AddAsync("إضافة منتج", product.Name, User.Identity?.Name, "📦", "#3b82f6");
        return Created($"/api/products/{product.Id}", product.Id);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateProductRequest req)
    {
        var product = await _db.Products.FindAsync(id);
        if (product == null) return NotFound();

        product.Name = req.Name; product.Barcode = req.Barcode; product.Category = req.Category;
        product.PurchasePrice = req.PurchasePrice; product.SalePrice = req.SalePrice;
        product.Stock = req.Stock; product.MinStock = req.MinStock; product.SupplierId = req.SupplierId;
        product.ExpiryDate = req.ExpiryDate; product.Emoji = req.Emoji;
        product.UnitsPerCarton = req.UnitsPerCarton; product.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        await _log.AddAsync("تعديل منتج", product.Name, User.Identity?.Name, "📦", "#3b82f6");
        return NoContent();
    }

    [HttpPatch("{id}/stock")]
    public async Task<IActionResult> UpdateStock(int id, [FromBody] UpdateStockRequest req)
    {
        var product = await _db.Products.FindAsync(id);
        if (product == null) return NotFound();
        product.Stock = req.Stock;
        product.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var product = await _db.Products.FindAsync(id);
        if (product == null) return NotFound();
        _db.Products.Remove(product);
        await _db.SaveChangesAsync();
        await _log.AddAsync("حذف منتج", product.Name, User.Identity?.Name, "🗑️", "#ef4444");
        return NoContent();
    }

    [HttpGet("low-stock")]
    public async Task<IActionResult> GetLowStock()
    {
        var products = await _db.Products
            .Where(p => p.Stock < p.MinStock)
            .Select(p => new ProductDto(p.Id, p.Name, p.Barcode, p.Category, p.PurchasePrice, p.SalePrice,
                p.Stock, p.MinStock, p.SupplierId, null, p.ExpiryDate, p.Emoji, p.UnitsPerCarton, p.CreatedAt))
            .ToListAsync();
        return Ok(products);
    }

    [HttpGet("expiring")]
    public async Task<IActionResult> GetExpiring()
    {
        var threshold = DateTime.Today.AddDays(30);
        var products = await _db.Products
            .Where(p => p.ExpiryDate.HasValue && p.ExpiryDate.Value <= threshold)
            .Select(p => new ProductDto(p.Id, p.Name, p.Barcode, p.Category, p.PurchasePrice, p.SalePrice,
                p.Stock, p.MinStock, p.SupplierId, null, p.ExpiryDate, p.Emoji, p.UnitsPerCarton, p.CreatedAt))
            .ToListAsync();
        return Ok(products);
    }
}
