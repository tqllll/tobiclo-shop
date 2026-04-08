require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sql = require("mssql");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");

const app = express();

// ======================
// MIDDLEWARE
// ======================
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// ======================
// SQL SERVER CONFIG
// ======================
const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  port: parseInt(process.env.DB_PORT) || 1433,
  options: {
    encrypt: true,
    trustServerCertificate: true
  }
};

// ======================
// CONNECT DATABASE
// ======================
sql.connect(dbConfig)
  .then(() => {
    console.log("✅ Connected to SQL Server");
    console.log("DB_SERVER:", process.env.DB_SERVER);
    console.log("DB_DATABASE:", process.env.DB_DATABASE);
    console.log("DB_USER:", process.env.DB_USER);
  })
  .catch(err => {
    console.error("❌ Database connection failed:");
    console.error(err);
  });
// ======================
// HOME
// ======================
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ======================
// TEST BACKEND
// ======================
app.get("/api/test", (req, res) => {
  res.json({ message: "Backend is running 🚀" });
});

// ======================
// REGISTER
// ======================
app.post("/api/register", async (req, res) => {
  const { fullName, email, password } = req.body;

  try {
    const existingUser = await sql.query`
      SELECT * FROM Users WHERE Email = ${email}
    `;

    if (existingUser.recordset.length > 0) {
      return res.status(400).json({ message: "Email đã tồn tại" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await sql.query`
      INSERT INTO Users (FullName, Email, Password, Role)
      VALUES (${fullName}, ${email}, ${hashedPassword}, 'User')
    `;

    res.json({ message: "Đăng ký thành công" });
  } catch (error) {
    console.error("Lỗi đăng ký:", error.message);
    res.status(500).json({ message: "Lỗi đăng ký tài khoản" });
  }
});

// ======================
// LOGIN
// ======================
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await sql.query`
      SELECT * FROM Users WHERE Email = ${email}
    `;

    if (result.recordset.length === 0) {
      return res.status(400).json({ message: "Sai email hoặc mật khẩu" });
    }

    const user = result.recordset[0];
    const isMatch = await bcrypt.compare(password, user.Password);

    if (!isMatch) {
      return res.status(400).json({ message: "Sai email hoặc mật khẩu" });
    }

    const token = jwt.sign(
      { id: user.Id, role: user.Role },
      process.env.JWT_SECRET || "123456",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Đăng nhập thành công",
      token,
      user: {
        id: user.Id,
        fullName: user.FullName,
        email: user.Email,
        role: user.Role
      }
    });
  } catch (error) {
    console.error("Lỗi đăng nhập:", error.message);
    res.status(500).json({ message: "Lỗi đăng nhập" });
  }
});

// ======================
// GET ALL PRODUCTS
// ======================
app.get("/api/products", async (req, res) => {
  try {
    const result = await sql.query`
      SELECT * FROM Products ORDER BY Id DESC
    `;
    res.json(result.recordset);
  } catch (error) {
    console.error("Lỗi lấy sản phẩm:", error.message);
    res.status(500).json({ message: "Lỗi lấy sản phẩm" });
  }
});

// ======================
// ADD PRODUCT
// ======================
app.post("/api/products", async (req, res) => {
  const { name, description, price, imageUrl, stock } = req.body;

  try {
    await sql.query`
      INSERT INTO Products (Name, Description, Price, ImageUrl, Stock)
      VALUES (${name}, ${description}, ${price}, ${imageUrl}, ${stock})
    `;

    res.json({ message: "Thêm sản phẩm thành công" });
  } catch (error) {
    console.error("Lỗi thêm sản phẩm:", error.message);
    res.status(500).json({ message: "Lỗi thêm sản phẩm" });
  }
});

// ======================
// UPDATE PRODUCT
// ======================
app.put("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  const { name, description, price, imageUrl, stock } = req.body;

  try {
    await sql.query`
      UPDATE Products
      SET Name = ${name},
          Description = ${description},
          Price = ${price},
          ImageUrl = ${imageUrl},
          Stock = ${stock}
      WHERE Id = ${id}
    `;

    res.json({ message: "Cập nhật sản phẩm thành công" });
  } catch (error) {
    console.error("Lỗi cập nhật sản phẩm:", error.message);
    res.status(500).json({ message: "Lỗi cập nhật sản phẩm" });
  }
});

// ======================
// DELETE PRODUCT
// ======================
app.delete("/api/products/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await sql.query`
      DELETE FROM Products WHERE Id = ${id}
    `;

    res.json({ message: "Xóa sản phẩm thành công" });
  } catch (error) {
    console.error("Lỗi xóa sản phẩm:", error.message);
    res.status(500).json({ message: "Lỗi xóa sản phẩm" });
  }
});

// ======================
// CREATE ORDER
// ======================
app.post("/api/orders", async (req, res) => {
  const { userId, items } = req.body;

  try {
    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Giỏ hàng trống" });
    }

    let totalAmount = 0;
    items.forEach(item => {
      totalAmount += item.price * item.quantity;
    });

    const orderResult = await sql.query`
      INSERT INTO Orders (UserId, TotalAmount, Status)
      OUTPUT INSERTED.Id
      VALUES (${userId}, ${totalAmount}, 'Pending')
    `;
    const orderId = orderResult.recordset[0].Id;

    for (const item of items) {
      await sql.query`
        INSERT INTO OrderDetails (OrderId, ProductId, Quantity, Price)
        VALUES (${orderId}, ${item.productId}, ${item.quantity}, ${item.price})
      `;
    }

    res.json({ message: "Đặt hàng thành công", orderId });
  } catch (error) {
    console.error("Lỗi tạo đơn hàng:", error.message);
    res.status(500).json({ message: "Lỗi tạo đơn hàng" });
  }
});

// ======================
// GET ALL ORDERS
// ======================
app.get("/api/orders", async (req, res) => {
  try {
    const result = await sql.query`
      SELECT Orders.Id, Users.FullName, Orders.TotalAmount, Orders.Status, Orders.CreatedAt
      FROM Orders
      JOIN Users ON Orders.UserId = Users.Id
      ORDER BY Orders.Id DESC
    `;
    res.json(result.recordset);
  } catch (error) {
    console.error("Lỗi lấy đơn hàng:", error.message);
    res.status(500).json({ message: "Lỗi lấy đơn hàng" });
  }
});

// ======================
// GET ORDERS BY USER
// ======================
app.get("/api/orders/user/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const result = await sql.query`
      SELECT Id, TotalAmount, Status, CreatedAt
      FROM Orders
      WHERE UserId = ${userId}
      ORDER BY Id DESC
    `;
    res.json(result.recordset);
  } catch (error) {
    console.error("Lỗi lấy lịch sử đơn hàng:", error.message);
    res.status(500).json({ message: "Lỗi lấy lịch sử đơn hàng" });
  }
});

// ======================
// UPDATE ORDER STATUS
// ======================
app.put("/api/orders/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    await sql.query`
      UPDATE Orders
      SET Status = ${status}
      WHERE Id = ${id}
    `;

    res.json({ message: "Cập nhật trạng thái đơn hàng thành công" });
  } catch (error) {
    console.error("Lỗi cập nhật trạng thái đơn:", error.message);
    res.status(500).json({ message: "Lỗi cập nhật trạng thái đơn hàng" });
  }
});

// ======================
// DASHBOARD STATS
// ======================
app.get("/api/dashboard", async (req, res) => {
  try {
    const products = await sql.query`SELECT COUNT(*) AS totalProducts FROM Products`;
    const users = await sql.query`SELECT COUNT(*) AS totalUsers FROM Users`;
    const orders = await sql.query`SELECT COUNT(*) AS totalOrders FROM Orders`;
    const revenue = await sql.query`SELECT ISNULL(SUM(TotalAmount),0) AS totalRevenue FROM Orders`;

    res.json({
      totalProducts: products.recordset[0].totalProducts,
      totalUsers: users.recordset[0].totalUsers,
      totalOrders: orders.recordset[0].totalOrders,
      totalRevenue: revenue.recordset[0].totalRevenue
    });
  } catch (error) {
    console.error("Lỗi dashboard:", error.message);
    res.status(500).json({ message: "Lỗi lấy dữ liệu dashboard" });
  }
});

// ======================
// FALLBACK HTML ROUTES
// ======================
app.get("/:page", (req, res, next) => {
  const file = req.params.page;

  if (file.endsWith(".html")) {
    return res.sendFile(path.join(__dirname, file));
  }

  next();
});

// ======================
// START SERVER
// ======================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});