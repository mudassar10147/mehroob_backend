# E-Commerce Models Setup Guide

## Overview

This guide documents the three core e-commerce models: **Category**, **Brand**, and **Product**. These models form the foundation of the product catalog system.

---

## 📋 Models Created

### 1. Category Model (`src/models/Category.js`)

**Purpose**: Organize products into hierarchical categories and subcategories

**Key Features**:
- Hierarchical structure (parent/subcategory support)
- Auto-generated slugs
- SEO optimization fields
- Soft delete with `isActive` flag

**Schema Fields**:
- `name` (String, required, unique) - Category name
- `slug` (String, unique, auto-generated) - URL-friendly identifier
- `description` (String) - Short category description
- `blogText` (String) - Detailed blog content about category
- `parentCategory` (ObjectId → Category) - Reference to parent category (null for main categories)
- `image` (String) - Category banner/icon URL
- `seoTitle` (String) - SEO meta title
- `seoDescription` (String) - SEO meta description
- `metaKeywords` ([String]) - SEO keywords
- `addedBy` (ObjectId → User, required) - User who created the category
- `isActive` (Boolean, default: true) - Active status
- `timestamps` (Auto) - createdAt, updatedAt

**Virtual Fields**:
- `subcategories` - Populated list of child categories
- `isMainCategory` - Boolean indicating if parentCategory is null

**Example**:
```javascript
// Main Category
{
  name: "Sheet Masks",
  description: "Hydrating face sheet masks",
  parentCategory: null,
  isActive: true
}

// Subcategory
{
  name: "Acne Sheet Masks",
  description: "Sheet masks for acne-prone skin",
  parentCategory: "65f123abc..." // ObjectId of "Sheet Masks"
}
```

---

### 2. Brand Model (`src/models/Brand.js`)

**Purpose**: Store brand/manufacturer information for products

**Key Features**:
- Auto-generated slugs
- Social media links support
- Brand contact information
- Virtual product count

**Schema Fields**:
- `name` (String, required, unique) - Brand name
- `slug` (String, unique, auto-generated) - URL-friendly identifier
- `description` (String) - Short brand description
- `blogDescription` (String) - Detailed brand story
- `logo` (String) - Brand logo URL
- `bannerImage` (String) - Brand page banner URL
- `website` (String) - Brand website URL
- `email` (String) - Contact email
- `phone` (String) - Contact phone
- `address` (String) - Brand address
- `socialLinks` (Object) - Social media links
  - `facebook` (String)
  - `instagram` (String)
  - `twitter` (String)
  - `youtube` (String)
  - `linkedin` (String)
  - `tiktok` (String)
- `addedBy` (ObjectId → User, required) - User who created the brand
- `isActive` (Boolean, default: true) - Active status
- `timestamps` (Auto) - createdAt, updatedAt

**Virtual Fields**:
- `productCount` - Count of products associated with this brand

**Example**:
```javascript
{
  name: "Mediheal",
  description: "Premium Korean skincare brand",
  logo: "https://example.com/mediheal-logo.png",
  website: "https://mediheal.com",
  socialLinks: {
    instagram: "https://instagram.com/mediheal",
    facebook: "https://facebook.com/mediheal"
  },
  isActive: true
}
```

---

### 3. Product Model (`src/models/Product.js`)

**Purpose**: Store complete product information for e-commerce catalog

**Key Features**:
- Comprehensive product details
- Automatic calculations (discount, stock status, badges)
- SEO optimization
- Multi-image support
- Advanced filtering and sorting support

**Schema Fields**:

#### Core Fields
- `name` (String, required) - Product name
- `slug` (String, unique, auto-generated) - URL-friendly identifier
- `sku` (String, required, unique) - Stock Keeping Unit
- `brand` (String, auto-populated) - Brand name (for display)
- `brandId` (ObjectId → Brand, required) - Brand reference
- `category` (String, auto-populated) - Category name (for display)
- `categoryId` (ObjectId → Category, required) - Category reference
- `type` (String) - Product type (e.g., "Hydrating", "Brightening")

#### Media Fields
- `images` ([String]) - Array of product image URLs
- `thumbnail` (String) - Primary/featured image URL
- `video` (String) - Product demo video URL

#### Description Fields
- `shortDescription` (String, max 30 chars) - Brief product description
- `description` (String, max 600 chars) - Medium product description (~100 words)
- `longDescription` (String, max 3000 chars) - Detailed product description (~500 words)
- `ingredients` ([String]) - Product ingredients (optional)
- `howToUse` (String) - Usage instructions
- `skinType` ([String]) - Suitable skin types (enum: Oily, Dry, Combination, Sensitive, Normal, All)
- `benefits` ([String]) - Key product benefits
- `countryOfOrigin` (String) - Manufacturing country

#### Pricing & Stock
- `price` (Number, required, min: 0) - Base price
- `discountPrice` (Number, min: 0) - Discounted price (auto-calculated if % given)
- `discountPercent` (Number, 0-100) - Discount percentage (auto-calculated if price given)
- `currency` (String, default: "PKR") - Currency (PKR only)
- `stock` (Number, required, min: 0) - Available stock quantity
- `inStock` (Boolean, auto-set) - Stock availability (auto: stock > 0)
- `sold` (Number, default: 0) - Units sold

#### Reviews & Ratings
- `averageRating` (Number, 0-5, default: 0) - Average rating
- `totalReviews` (Number, default: 0) - Total review count
- `reviews` ([ObjectId → Review]) - Review references

#### SEO Fields
- `seoTitle` (String, 30-60 chars) - SEO meta title
- `seoDescription` (String, 50-160 chars) - SEO meta description
- `metaKeywords` ([String]) - SEO keywords

#### Tags & Badges
- `tags` ([String]) - Search/filter tags
- `isFeatured` (Boolean, default: false) - Featured product flag
- `isNewArrival` (Boolean, auto-set) - New arrival badge (< 2 months old)
- `isBestSeller` (Boolean, auto-set) - Best seller badge (top 4 by sales)

#### System Fields
- `createdBy` (ObjectId → User, required) - User who created the product
- `isActive` (Boolean, default: true) - Active status
- `timestamps` (Auto) - createdAt, updatedAt

**Virtual Fields**:
- `finalPrice` - Final price after discount (read-only)
- `calculatedDiscountPercent` - Calculated discount percentage (read-only)

**Automatic Behaviors**:
1. **Slug Generation**: Auto-generated from product name
2. **Discount Calculation**: 
   - If `discountPercent` is provided → calculates `discountPrice`
   - If `discountPrice` is provided → calculates `discountPercent`
3. **Stock Status**: `inStock` automatically set based on `stock > 0`
4. **New Arrival Badge**: `isNewArrival` automatically set if created < 2 months ago
5. **Best Seller Badge**: `isBestSeller` updated via static method for top 4 products by sales

**Static Methods**:
- `updateBestSellers()` - Updates best seller flags for top 4 products by sold units

**Example**:
```javascript
{
  name: "Hyaluronic Acid Sheet Mask",
  sku: "HSM-001",
  brandId: "65f123abc...",
  categoryId: "65f456def...",
  type: "Hydrating",
  images: ["url1", "url2", "url3"],
  thumbnail: "main-image-url",
  shortDescription: "Hydrating sheet mask",
  description: "Premium Korean sheet mask with hyaluronic acid for deep hydration",
  ingredients: ["Hyaluronic Acid", "Glycerin", "Aloe Vera"],
  skinType: ["Dry", "Normal", "Combination"],
  benefits: ["Hydrating", "Plumping", "Soothing"],
  price: 500,
  discountPercent: 20, // discountPrice will be auto-calculated as 400
  stock: 100,
  seoTitle: "Best Hyaluronic Acid Sheet Mask - Deep Hydration",
  seoDescription: "Premium Korean sheet mask with hyaluronic acid for deep hydration",
  tags: ["korean", "hydrating", "sheet-mask"],
  isFeatured: true
}
```

---

## 🔧 Database Indexes

All models include optimized indexes for better query performance:

**Category**:
- `name`, `slug`, `parentCategory`, `isActive`

**Brand**:
- `name`, `slug`, `isActive`

**Product**:
- `name`, `slug`, `sku`, `brandId`, `categoryId`, `price`, `averageRating`, `sold`, `isActive`, `isFeatured`, `isNewArrival`, `isBestSeller`, `createdAt`

---

## 📝 Usage Notes

### For Backend Development:

1. **Category Creation**:
   - Main categories: Set `parentCategory` to `null`
   - Subcategories: Set `parentCategory` to parent category's `_id`
   - Slug is auto-generated, no need to provide it

2. **Brand Creation**:
   - Only `name` is required
   - Slug is auto-generated
   - Social links are optional

3. **Product Creation**:
   - Required: `name`, `sku`, `brandId`, `categoryId`, `price`, `stock`
   - Auto-generated: `slug`, `inStock`, `isNewArrival`
   - Auto-calculated: `discountPrice` OR `discountPercent` (provide one, other is calculated)
   - Best sellers must be updated manually by calling `Product.updateBestSellers()`

### For Frontend Development:

1. **Data Flow**:
   ```
   Step 1: Create Brands → Get brand IDs
   Step 2: Create Categories → Get category IDs
   Step 3: Create Products → Use brand and category IDs
   ```

2. **Don't Send These Fields** (auto-generated):
   - `slug` - Auto-generated from name
   - `brand` (string) - Auto-populated from brandId
   - `category` (string) - Auto-populated from categoryId
   - `addedBy` / `createdBy` - Auto-filled from authenticated user
   - `inStock` - Auto-calculated
   - `isNewArrival` - Auto-calculated
   - Virtual fields

3. **Image Handling**:
   - Upload images to storage service first
   - Send back URLs in `images` array
   - Set primary image as `thumbnail`

4. **SEO Fields**:
   - Respect min/max character limits
   - Validation errors will be returned if limits exceeded

---

## 🚀 Next Steps

### Backend (to be created):
1. ✅ Models created
2. ⏳ Controllers for CRUD operations
3. ⏳ Routes and middleware
4. ⏳ Validation middleware
5. ⏳ API documentation
6. ⏳ Seed scripts for sample data
7. ⏳ Unit and integration tests

### Frontend (to be created):
1. ⏳ Admin dashboard for managing categories
2. ⏳ Admin dashboard for managing brands
3. ⏳ Admin dashboard for managing products
4. ⏳ Public product catalog
5. ⏳ Product filtering and search
6. ⏳ Product detail pages

---

## 📚 Related Documentation

- Frontend guides available in each `guides/*.txt` file
- API documentation to be created in `docs/` folder
- Seed scripts to be created in `scripts/` folder

---

**Status**: ✅ Models Created | ⏳ APIs Pending | ⏳ Testing Pending
**Last Updated**: October 11, 2025

