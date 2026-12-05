-- =============================================================================
-- Sample orders for the reports and the admin dashboard (Part 13).
-- ~150 orders spread over the last 60 days, owned by a demo customer.
-- Run:  npm run db:seed-orders   (safe to run again: it replaces its own orders)
--
-- These orders are HISTORY: they do not take stock from ProductVariants.
-- Prices are copied from the current variants, like a real order would.
-- =============================================================================
SET NOCOUNT ON;
SET XACT_ABORT ON; -- any error rolls the whole script back
BEGIN TRANSACTION;

-- The demo customer. The hash is not a real argon2 hash: nobody can log in with it.
IF NOT EXISTS (SELECT 1 FROM Users WHERE email = 'khachmau@techstore.vn')
  INSERT INTO Users (email, passwordHash, fullName, phone)
  VALUES ('khachmau@techstore.vn', 'not-a-real-hash', N'Khách mẫu', '0900000000');

DECLARE @userId UNIQUEIDENTIFIER =
  (SELECT id FROM Users WHERE email = 'khachmau@techstore.vn');

-- Start over: remove the demo orders of a previous run (OrderItems: ON DELETE CASCADE)
DELETE FROM Orders WHERE userId = @userId;

DECLARE @i INT = 0;
WHILE @i < 150
BEGIN
  -- NEWID() is random every call; CHECKSUM turns it into an INT, ABS(...) % n into 0..n-1
  DECLARE @daysAgo INT = ABS(CHECKSUM(NEWID())) % 60;
  DECLARE @createdAt DATETIME2 = DATEADD(MINUTE, -(ABS(CHECKSUM(NEWID())) % 1440),
                                 DATEADD(DAY, -@daysAgo, SYSUTCDATETIME()));
  DECLARE @roll INT = ABS(CHECKSUM(NEWID())) % 100;

  -- Recent orders are still in progress, older ones are finished
  DECLARE @status VARCHAR(20) = CASE
    WHEN @daysAgo < 2 AND @roll < 60 THEN 'pending'
    WHEN @daysAgo < 4 AND @roll < 60 THEN 'confirmed'
    WHEN @daysAgo < 6 AND @roll < 60 THEN 'shipping'
    WHEN @roll < 12 THEN 'cancelled'
    ELSE 'completed'
  END;

  DECLARE @orderId UNIQUEIDENTIFIER = NEWID();
  -- Same format as the API: TS + yyMMdd (Vietnam time) + 6 random characters
  DECLARE @code VARCHAR(20) = 'TS' + FORMAT(DATEADD(HOUR, 7, @createdAt), 'yyMMdd')
    + LEFT(REPLACE(CONVERT(VARCHAR(36), NEWID()), '-', ''), 6);

  -- Totals are 0 for now: CK_Orders_total (total = subtotal + shippingFee) still holds
  INSERT INTO Orders (id, code, userId, status, paymentMethod, subtotal, shippingFee, total,
                      shippingName, shippingPhone, shippingAddress, createdAt, updatedAt)
  VALUES (@orderId, @code, @userId, @status,
          CASE WHEN @roll % 3 = 0 THEN 'bank_transfer' ELSE 'cod' END,
          0, 0, 0, N'Khách mẫu', '0900000000', N'1 Lê Lợi, Quận 1, TP.HCM',
          @createdAt, @createdAt);

  -- 1 or 2 random variants of active products, 1-2 units each (accessories up to 3)
  INSERT INTO OrderItems (orderId, variantId, productName, variantName, unitPrice, quantity)
  SELECT TOP (1 + @roll % 2)
    @orderId, v.id, p.name, v.name, COALESCE(v.salePrice, v.price),
    CASE WHEN COALESCE(v.salePrice, v.price) < 1000000 THEN 1 + ABS(CHECKSUM(NEWID())) % 3
         ELSE 1 + ABS(CHECKSUM(NEWID())) % 2 END
  FROM ProductVariants v
  JOIN Products p ON p.id = v.productId
  WHERE v.isActive = 1 AND p.isActive = 1
  ORDER BY NEWID(); -- random order = random pick

  -- Now the real totals, with the shop's shipping rule (free from 2,000,000)
  UPDATE o SET
    subtotal = t.subtotal,
    shippingFee = CASE WHEN t.subtotal >= 2000000 THEN 0 ELSE 30000 END,
    total = t.subtotal + CASE WHEN t.subtotal >= 2000000 THEN 0 ELSE 30000 END
  FROM Orders o
  CROSS APPLY (SELECT SUM(unitPrice * quantity) AS subtotal
               FROM OrderItems WHERE orderId = o.id) t
  WHERE o.id = @orderId;

  SET @i += 1;
END;

COMMIT;

-- What we just created
SELECT status, COUNT(*) AS orders, SUM(total) AS total
FROM Orders WHERE userId = @userId
GROUP BY status ORDER BY orders DESC;
