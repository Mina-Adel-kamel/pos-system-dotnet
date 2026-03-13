using POS.API.Data;
using POS.API.Models;

namespace POS.API.Services;

public class LogService
{
    private readonly AppDbContext _db;

    public LogService(AppDbContext db)
    {
        _db = db;
    }

    public async Task AddAsync(string action, string? detail = null, string? userName = null, string? icon = null, string? color = null)
    {
        _db.ActivityLogs.Add(new ActivityLog
        {
            Action = action,
            Detail = detail,
            UserName = userName ?? "النظام",
            Icon = icon ?? "🔔",
            Color = color ?? "#64748b",
            CreatedAt = DateTime.UtcNow
        });
        await _db.SaveChangesAsync();
    }
}
