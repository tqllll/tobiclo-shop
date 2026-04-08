# TOBICLO - WEBSITE BÁN HÀNG THỜI TRANG

## 1. Giới thiệu
Tobiclo là website bán hàng thời trang trực tuyến được xây dựng nhằm phục vụ cho mục đích học tập và báo cáo đồ án môn học.  
Website cho phép người dùng xem sản phẩm, thêm vào giỏ hàng, đặt hàng và quản trị hệ thống bằng tài khoản admin.

---

## 2. Công nghệ sử dụng

### Frontend
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js

### Database
- SQL Server
- Somee.com (hosting database online)

---

## 3. Chức năng chính

### Người dùng
- Xem danh sách sản phẩm
- Xem chi tiết sản phẩm
- Thêm sản phẩm vào giỏ hàng
- Quản lý giỏ hàng
- Đăng ký tài khoản
- Đăng nhập / đăng xuất
- Đặt hàng
- Xem lịch sử đơn hàng

### Quản trị viên (Admin)
- Thêm sản phẩm
- Sửa sản phẩm
- Xóa sản phẩm
- Xem danh sách đơn hàng
- Cập nhật trạng thái đơn hàng
- Dashboard thống kê:
  - Tổng sản phẩm
  - Tổng đơn hàng
  - Tổng người dùng
  - Tổng doanh thu

---

## 4. Cấu trúc project

```bash
Tobiclo/
│── server.js
│── .env
│── package.json
│── index.html
│── login.html
│── register.html
│── admin.html
│── product.html
│── orders.html
│── cart.html
│── checkout.html
│── README.md