using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POS.API.Data;
using POS.API.DTOs;
using POS.API.Models;
using POS.API.Services;

namespace POS.API.Controllers;

// ============================================================
// EMPLOYEES
// ============================================================
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EmployeesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly LogService _log;
    public EmployeesController(AppDbContext db, LogService log) { _db = db; _log = log; }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var list = await _db.Employees.OrderByDescending(e => e.CreatedAt)
            .Select(e => new EmployeeDto(e.Id, e.Name, e.Phone, e.NationalId, e.Position, e.Department,
                e.Salary, e.HireDate, e.Status, e.Address, e.Notes, e.CreatedAt))
            .ToListAsync();
        return Ok(list);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateEmployeeRequest req)
    {
        var e = new Employee
        {
            Name = req.Name, Phone = req.Phone, NationalId = req.NationalId,
            Position = req.Position, Department = req.Department, Salary = req.Salary,
            HireDate = req.HireDate, Status = req.Status, Address = req.Address, Notes = req.Notes
        };
        _db.Employees.Add(e);
        await _db.SaveChangesAsync();
        await _log.AddAsync("إضافة موظف", e.Name, User.Identity?.Name, "👷", "#f59e0b");
        return Created($"/api/employees/{e.Id}", e.Id);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateEmployeeRequest req)
    {
        var e = await _db.Employees.FindAsync(id);
        if (e == null) return NotFound();
        e.Name = req.Name; e.Phone = req.Phone; e.NationalId = req.NationalId;
        e.Position = req.Position; e.Department = req.Department; e.Salary = req.Salary;
        e.HireDate = req.HireDate; e.Status = req.Status; e.Address = req.Address; e.Notes = req.Notes;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var e = await _db.Employees.FindAsync(id);
        if (e == null) return NotFound();
        _db.Employees.Remove(e);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

// ============================================================
// ATTENDANCE
// ============================================================
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AttendanceController : ControllerBase
{
    private readonly AppDbContext _db;
    public AttendanceController(AppDbContext db) { _db = db; }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? month)
    {
        var query = _db.Attendances.Include(a => a.Employee).AsQueryable();
        if (!string.IsNullOrEmpty(month))
        {
            if (int.TryParse(month.Split('-')[0], out var year) && int.TryParse(month.Split('-')[1], out var mo))
                query = query.Where(a => a.Date.Year == year && a.Date.Month == mo);
        }
        var list = await query.Select(a => new AttendanceDto(
            a.Id, a.EmployeeId, a.Employee != null ? a.Employee.Name : "", a.Date, a.Status, a.CheckIn, a.CheckOut
        )).ToListAsync();
        return Ok(list);
    }

    [HttpPost]
    public async Task<IActionResult> Mark([FromBody] MarkAttendanceRequest req)
    {
        var existing = await _db.Attendances.FirstOrDefaultAsync(a => a.EmployeeId == req.EmployeeId && a.Date.Date == req.Date.Date);
        if (existing != null)
        {
            existing.Status = req.Status;
            existing.CheckIn = req.CheckIn;
            existing.CheckOut = req.CheckOut;
        }
        else
        {
            _db.Attendances.Add(new Attendance
            {
                EmployeeId = req.EmployeeId, Date = req.Date.Date,
                Status = req.Status, CheckIn = req.CheckIn, CheckOut = req.CheckOut
            });
        }
        await _db.SaveChangesAsync();
        return Ok();
    }
}

// ============================================================
// SALARIES
// ============================================================
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SalariesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly LogService _log;
    public SalariesController(AppDbContext db, LogService log) { _db = db; _log = log; }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? month)
    {
        var query = _db.Salaries.AsQueryable();
        if (!string.IsNullOrEmpty(month)) query = query.Where(s => s.Month == month);
        var list = await query.OrderByDescending(s => s.PaidAt)
            .Select(s => new SalaryDto(s.Id, s.EmployeeId, s.EmployeeName, s.Month, s.BaseSalary,
                s.AbsentDays, s.AbsentDeduction, s.LateDays, s.LateDeduction, s.Bonus, s.ExtraDeduction, s.Net, s.Status, s.PaidAt))
            .ToListAsync();
        return Ok(list);
    }

    [HttpPost("pay-all")]
    public async Task<IActionResult> PayAll([FromBody] PayAllSalariesRequest req)
    {
        foreach (var s in req.Salaries)
        {
            _db.Salaries.Add(new Salary
            {
                EmployeeId = s.EmployeeId, EmployeeName = "", Month = s.Month,
                BaseSalary = s.BaseSalary, AbsentDays = s.AbsentDays, AbsentDeduction = s.AbsentDeduction,
                LateDays = s.LateDays, LateDeduction = s.LateDeduction, Bonus = s.Bonus,
                ExtraDeduction = s.ExtraDeduction, Net = s.Net, Status = "مدفوع", PaidAt = DateTime.UtcNow
            });
        }
        // Patch names
        var empIds = req.Salaries.Select(x => x.EmployeeId).ToList();
        var emps = await _db.Employees.Where(e => empIds.Contains(e.Id)).ToDictionaryAsync(e => e.Id);
        var added = await _db.Salaries.OrderByDescending(s => s.Id).Take(req.Salaries.Count).ToListAsync();
        foreach (var sal in added)
        {
            if (emps.TryGetValue(sal.EmployeeId, out var emp)) sal.EmployeeName = emp.Name;
        }
        await _db.SaveChangesAsync();
        await _log.AddAsync("صرف رواتب", $"{req.Salaries.Count} موظف", User.Identity?.Name, "💰", "#16a34a");
        return Ok();
    }
}

// ============================================================
// SETTINGS
// ============================================================
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SettingsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly LogService _log;
    public SettingsController(AppDbContext db, LogService log) { _db = db; _log = log; }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var list = await _db.Settings.Select(s => new SettingDto(s.SettingKey, s.SettingValue)).ToListAsync();
        return Ok(list);
    }

    [HttpPost]
    public async Task<IActionResult> Update([FromBody] UpdateSettingsRequest req)
    {
        foreach (var kv in req.Settings)
        {
            var setting = await _db.Settings.FirstOrDefaultAsync(s => s.SettingKey == kv.Key);
            if (setting != null) setting.SettingValue = kv.Value;
            else _db.Settings.Add(new Setting { SettingKey = kv.Key, SettingValue = kv.Value });
        }
        await _db.SaveChangesAsync();
        await _log.AddAsync("تعديل إعدادات", "تم تحديث إعدادات النظام", User.Identity?.Name, "⚙️", "#64748b");
        return NoContent();
    }
}

// ============================================================
// ACTIVITY LOGS
// ============================================================
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LogsController : ControllerBase
{
    private readonly AppDbContext _db;
    public LogsController(AppDbContext db) { _db = db; }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search)
    {
        var query = _db.ActivityLogs.AsQueryable();
        if (!string.IsNullOrEmpty(search))
            query = query.Where(l => l.Action.Contains(search) || (l.Detail != null && l.Detail.Contains(search)) || (l.UserName != null && l.UserName.Contains(search)));

        var list = await query.OrderByDescending(l => l.CreatedAt).Take(200)
            .Select(l => new ActivityLogDto(l.Id, l.Action, l.Detail, l.UserName, l.Icon, l.Color, l.CreatedAt))
            .ToListAsync();
        return Ok(list);
    }
}
