CREATE TABLE "Category" (
  "id" SERIAL PRIMARY KEY,
  "name" VARCHAR(80) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE UNIQUE INDEX "Category_name_lower_key" ON "Category" (lower("name"));

CREATE TABLE "Product" (
  "id" SERIAL PRIMARY KEY,
  "name" VARCHAR(120) NOT NULL,
  "price" DECIMAL(10, 2) NOT NULL CHECK ("price" >= 0),
  "quantity" INTEGER NOT NULL CHECK ("quantity" >= 0),
  "minStock" INTEGER NOT NULL DEFAULT 5 CHECK ("minStock" >= 0),
  "categoryId" INTEGER NOT NULL REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "Product_categoryId_idx" ON "Product"("categoryId");
