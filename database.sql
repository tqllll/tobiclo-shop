CREATE TABLE Users (
    Id INT PRIMARY KEY IDENTITY(1,1),
    FullName NVARCHAR(100),
    Email NVARCHAR(100) UNIQUE,
    Password NVARCHAR(255),
    Role NVARCHAR(20) DEFAULT 'User',
    CreatedAt DATETIME DEFAULT GETDATE()
);

CREATE TABLE Products (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(200) NOT NULL,
    Description NVARCHAR(MAX),
    Price DECIMAL(18,2) NOT NULL,
    ImageUrl NVARCHAR(255),
    Stock INT DEFAULT 0,
    CreatedAt DATETIME DEFAULT GETDATE()
);

CREATE TABLE Orders (
    Id INT PRIMARY KEY IDENTITY(1,1),
    UserId INT,
    TotalAmount DECIMAL(18,2),
    Status NVARCHAR(50) DEFAULT 'Pending',
    CreatedAt DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (UserId) REFERENCES Users(Id)
);

CREATE TABLE OrderDetails (
    Id INT PRIMARY KEY IDENTITY(1,1),
    OrderId INT,
    ProductId INT,
    Quantity INT,
    Price DECIMAL(18,2),
    FOREIGN KEY (OrderId) REFERENCES Orders(Id),
    FOREIGN KEY (ProductId) REFERENCES Products(Id)
);

INSERT INTO Users (FullName, Email, Password, Role)
VALUES
(N'Admin', 'admin@gmail.com', '$2a$10$abcdefghijklmnopqrstuv', 'Admin');

INSERT INTO Products (Name, Description, Price, ImageUrl, Stock)
VALUES
(N'Áo Thun Basic', N'Áo thun cotton mềm mại, thoáng mát', 199000, 'https://via.placeholder.com/250', 20),
(N'Quần Jean Nam', N'Quần jean form đẹp, chất liệu co giãn', 399000, 'https://via.placeholder.com/250', 15),
(N'Giày Sneaker', N'Giày thể thao trẻ trung, năng động', 599000, 'https://via.placeholder.com/250', 10),
(N'Áo Hoodie', N'Áo hoodie thời trang phong cách Hàn Quốc', 499000, 'https://via.placeholder.com/250', 12),
(N'Túi Đeo Chéo', N'Túi thời trang unisex', 299000, 'https://via.placeholder.com/250', 18);