# 🧾 نظام نقاط البيع — POS System
### ASP.NET Core 8 + React + MySQL

---

## 🏗️ هيكل المشروع

```
pos-dotnet/
├── Backend/                         # ASP.NET Core 8 Web API
│   ├── Controllers/
│   │   ├── AuthController.cs        # تسجيل الدخول + JWT
│   │   ├── ProductsController.cs    # المنتجات
│   │   ├── CRUDControllers.cs       # العملاء + الموردين + المستخدمين
│   │   ├── InvoicesController.cs    # الفواتير
│   │   ├── BusinessControllers.cs   # المشتريات + المصروفات + الشفتات + Dashboard
│   │   └── HRControllers.cs        # الموظفين + الحضور + الرواتب + الإعدادات + السجلات
│   ├── Models/Models.cs             # كل الـ Entity Models
│   ├── Data/AppDbContext.cs         # Entity Framework DbContext
│   ├── DTOs/DTOs.cs                 # كل الـ DTOs
│   ├── Services/LogService.cs       # خدمة تسجيل الأنشطة
│   ├── Program.cs                   # نقطة البداية + DI + JWT + CORS
│   ├── appsettings.json             # الإعدادات
│   └── POS.API.csproj               # ملف المشروع
│
├── Frontend/                        # React + Vite
│   ├── src/
│   │   ├── App.jsx                  # التطبيق الرئيسي + Sidebar + Routing
│   │   ├── main.jsx                 # نقطة البداية
│   │   ├── services/api.js          # كل API calls مع Axios
│   │   ├── components/UI.jsx        # مكونات مشتركة (Modal, Table, Btn, ...)
│   │   └── pages/
│   │       ├── LoginPage.jsx        # صفحة الدخول
│   │       ├── Dashboard.jsx        # لوحة التحكم
│   │       ├── Invoices.jsx         # الفواتير + POS
│   │       ├── Products.jsx         # المنتجات
│   │       ├── PeoplePages.jsx      # العملاء + الموردين + المستخدمين
│   │       ├── BusinessPages.jsx    # المشتريات + المصروفات + سجل الشفتات
│   │       ├── StockPages.jsx       # الجرد + إدارة المخزون
│   │       ├── EmployeesPage.jsx    # شؤون الموظفين (3 تبويبات)
│   │       ├── SettingsPages.jsx    # الإعدادات + سجل العمليات
│   │       └── AnalyticsPages.jsx  # كل صفحات التحليل الذكي
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── database.sql                     # قاعدة البيانات الكاملة مع بيانات تجريبية
```

---

## ⚙️ متطلبات التشغيل

| الأداة | الإصدار |
|--------|---------|
| .NET SDK | 8.0+ |
| MySQL | 8.0+ |
| Node.js | 18+ |
| npm | 9+ |

---

## 🚀 خطوات التثبيت والتشغيل

### 1️⃣ إعداد قاعدة البيانات MySQL

```bash
# فتح MySQL وتشغيل الـ SQL Script
mysql -u root -p < database.sql
```

أو عبر MySQL Workbench: افتح `database.sql` وشغّله.

---

### 2️⃣ تشغيل الـ Backend

```bash
cd Backend

# تعديل connection string في appsettings.json إذا لزم
# "Server=localhost;Port=3306;Database=pos_db;User=root;Password=YOUR_PASSWORD;..."

# استعادة الـ packages
dotnet restore

# تشغيل السيرفر
dotnet run
```

✅ الـ API هيشتغل على: **http://localhost:5000**

---

### 3️⃣ تشغيل الـ Frontend

```bash
cd Frontend

# تثبيت الـ packages
npm install

# تشغيل في وضع التطوير
npm run dev
```

✅ الـ Frontend هيشتغل على: **http://localhost:5173**

---

## 🔐 بيانات الدخول التجريبية

| الدور | الإيميل | كلمة المرور |
|-------|---------|-------------|
| مدير | ahmed@pos.com | admin123 |
| كاشير | fatma@pos.com | admin123 |
| كاشير (معلق) | mohamed@pos.com | admin123 |

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | الوصف |
|--------|----------|-------|
| POST | /api/auth/login | تسجيل الدخول |

### Products
| Method | Endpoint | الوصف |
|--------|----------|-------|
| GET | /api/products | جميع المنتجات |
| POST | /api/products | إضافة منتج |
| PUT | /api/products/{id} | تعديل منتج |
| PATCH | /api/products/{id}/stock | تحديث المخزون |
| DELETE | /api/products/{id} | حذف منتج |
| GET | /api/products/low-stock | المنخفض |
| GET | /api/products/expiring | قارب الانتهاء |

### Invoices
| Method | Endpoint | الوصف |
|--------|----------|-------|
| GET | /api/invoices | جميع الفواتير |
| GET | /api/invoices?search=&date= | بحث وفلترة |
| POST | /api/invoices | إنشاء فاتورة |
| DELETE | /api/invoices/{id} | إلغاء فاتورة |

### Shifts
| Method | Endpoint | الوصف |
|--------|----------|-------|
| GET | /api/shifts | كل الشفتات |
| GET | /api/shifts/active | الشفت المفتوح |
| POST | /api/shifts/open | فتح شفت |
| POST | /api/shifts/close | إغلاق شفت |

### Dashboard
| Method | Endpoint | الوصف |
|--------|----------|-------|
| GET | /api/dashboard/stats | الإحصائيات |
| GET | /api/dashboard/weekly-sales | مبيعات الأسبوع |
| GET | /api/dashboard/category-sales | توزيع الفئات |

*(باقي الـ endpoints لـ: customers, suppliers, users, purchases, expenses, employees, attendance, salaries, settings, logs)*

---

## 🗄️ جداول قاعدة البيانات

| الجدول | الوصف |
|--------|-------|
| Users | المستخدمون + كلمة المرور (BCrypt) |
| Products | المنتجات + المخزون |
| Customers | العملاء + نقاط الولاء |
| Suppliers | الموردون |
| Invoices | الفواتير |
| InvoiceItems | بنود الفواتير |
| Purchases | فواتير المشتريات |
| PurchaseItems | بنود المشتريات |
| Expenses | المصروفات |
| Shifts | الشفتات |
| Employees | الموظفون |
| Attendance | الحضور والغياب |
| Salaries | الرواتب المصروفة |
| Settings | إعدادات النظام |
| ActivityLogs | سجل العمليات |

---

## 🔧 إعدادات مهمة

### تغيير MySQL Password
في `Backend/appsettings.json`:
```json
"DefaultConnection": "Server=localhost;Port=3306;Database=pos_db;User=root;Password=YOUR_PASSWORD;..."
```

### تغيير JWT Secret
```json
"Jwt": {
  "Key": "YOUR-SUPER-SECRET-KEY-MINIMUM-64-CHARS"
}
```

### تغيير Frontend API URL
في `Frontend/vite.config.js` — عدّل الـ proxy target:
```js
target: 'http://localhost:5000'
```

---

## 📦 Build للإنتاج

### Backend
```bash
cd Backend
dotnet publish -c Release -o ./publish
```

### Frontend
```bash
cd Frontend
npm run build
# الملفات في مجلد dist/
```

---

## 🛠️ Tech Stack

| طبقة | التقنية |
|------|---------|
| Backend | ASP.NET Core 8 Web API |
| ORM | Entity Framework Core 8 |
| Database | MySQL 8 (Pomelo.EntityFrameworkCore.MySql) |
| Auth | JWT Bearer Tokens |
| Password | BCrypt.Net |
| Frontend | React 18 + Vite |
| HTTP Client | Axios |
| Charts | Recharts |
| UI | Custom RTL Arabic CSS-in-JS |

---

## ✨ الميزات الكاملة

- ✅ **POS / نقطة البيع** — سلة، خصم، ضريبة 14%، طرق الدفع
- ✅ **الفواتير** — تاريخ، بحث، سجل، إلغاء
- ✅ **المشتريات** — من الموردين، تحديث المخزون تلقائياً
- ✅ **المصروفات** — فئات، إحصائيات
- ✅ **المنتجات** — CRUD كامل، باركود، تنبيه مخزون
- ✅ **الجرد** — يدوي + بالباركود
- ✅ **الشفتات** — فتح/إغلاق، تقارير
- ✅ **العملاء / الموردين / المستخدمين** — CRUD كامل
- ✅ **برنامج الولاء** — نقاط، مستويات، استرداد
- ✅ **الفاتورة الإلكترونية** — إرسال محاكاة
- ✅ **التسعير الذكي** — بناءً على البيانات الحقيقية
- ✅ **المنتجات الضعيفة** — تحليل الأداء
- ✅ **أداء الكاشيرية** — إحصائيات تفصيلية
- ✅ **تحليل سلة المشتريات** — Basket Analysis
- ✅ **كشف الغش** — تنبيهات تلقائية
- ✅ **اقتراح العروض** — بناءً على المخزون
- ✅ **شؤون الموظفين** — تسجيل + حضور + رواتب
- ✅ **الإعدادات** — 6 تبويبات كاملة
- ✅ **سجل العمليات** — تتبع كل تغيير
- ✅ **لوحة التحكم** — إحصائيات + رسوم بيانية
