# Product API - Quick Start Guide for Frontend

## ✅ **STATUS: Controller Created - Routes & Validation Pending**

The Product controller is ready with all CRUD operations. Here's what you need to know for frontend development.

---

## 🎯 **Product Model Overview**

Products are the core of the e-commerce system. They reference:
- **Brand** (via `brandId`) - Required
- **Category** (via `categoryId`) - Required

---

## 📦 **Product Fields**

### **Required Fields**:
```javascript
{
  "name": "Hyaluronic Acid Sheet Mask",
  "sku": "HSM-001",          // Unique product code
  "brandId": "65f123...",    // MongoDB ObjectId
  "categoryId": "65f456...", // MongoDB ObjectId
  "price": 500,              // Number
  "stock": 100               // Number
}
```

### **Optional Fields**:
```javascript
{
  // Media
  "images": ["url1", "url2"],
  "thumbnail": "main-image-url",
  "video": "demo-video-url",
  
  // Descriptions
  "shortDescription": "Brief desc (max 30 chars)",
  "description": "Medium desc (max 600 chars)",
  "longDescription": "Full desc (max 3000 chars)",
  
  // Product Details
  "type": "Hydrating",
  "ingredients": ["Hyaluronic Acid", "Glycerin"],
  "howToUse": "Apply for 15-20 minutes",
  "skinType": ["Dry", "Normal"],  // Enum: Oily, Dry, Combination, Sensitive, Normal, All
  "benefits": ["Hydrating", "Plumping"],
  "countryOfOrigin": "South Korea",
  
  // Pricing (one or the other)
  "discountPrice": 400,      // Backend calculates discountPercent
  "discountPercent": 20,     // Backend calculates discountPrice
  
  // SEO
  "seoTitle": "Best Hyaluronic Acid Sheet Mask (30-60 chars)",
  "seoDescription": "Description for search engines (50-160 chars)",
  "metaKeywords": ["sheet mask", "hydrating"],
  
  // Tags & Features
  "tags": ["korean", "hydrating"],
  "isFeatured": true,
  "isActive": true
}
```

### **Auto-Generated Fields** (Don't Send):
```javascript
{
  "slug": "hyaluronic-acid-sheet-mask",  // From name
  "brand": "Mediheal",                     // From brandId
  "category": "Sheet Masks",               // From categoryId
  "inStock": true,                         // From stock > 0
  "isNewArrival": true,                    // If created < 2 months ago
  "isBestSeller": false,                   // Top 4 by sales
  "finalPrice": 400,                       // Virtual field
  "calculatedDiscountPercent": 20,         // Virtual field
  "createdBy": "...",                      // From auth token
  "createdAt": "...",
  "updatedAt": "..."
}
```

---

## 🚀 **API Endpoints** (To Be Created)

### **Public Endpoints** (No Auth):
```
GET  /api/products                    - Get all (pagination, filters)
GET  /api/products/featured           - Get featured products
GET  /api/products/new                - Get new arrivals
GET  /api/products/bestsellers        - Get best sellers
GET  /api/products/stats              - Get statistics
GET  /api/products/brand/:brandId     - Get by brand
GET  /api/products/category/:categoryId - Get by category
GET  /api/products/slug/:slug         - Get by slug
GET  /api/products/:id                - Get by ID
```

### **Admin Endpoints** (Auth Required):
```
POST   /api/products                  - Create product
PUT    /api/products/:id              - Update product
DELETE /api/products/:id              - Delete permanently
PUT    /api/products/:id/deactivate   - Deactivate (soft delete)
PUT    /api/products/:id/restore      - Restore deactivated
PUT    /api/products/:id/stock        - Update stock
PUT    /api/products/bestsellers/update - Update best sellers
```

---

## 📝 **Frontend Usage Examples**

### **1. Create Product (Admin Panel)**

```javascript
// Step 1: Fetch brands and categories for dropdowns
const brands = await fetch('/api/brands?isActive=true').then(r => r.json());
const categories = await fetch('/api/categories/main?isActive=true').then(r => r.json());

// Step 2: Create product
const createProduct = async (formData) => {
  const response = await fetch('http://localhost:4000/api/products', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: formData.name,
      sku: formData.sku,
      brandId: formData.selectedBrandId,      // From dropdown
      categoryId: formData.selectedCategoryId, // From dropdown
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock),
      images: formData.uploadedImageUrls,     // Upload images first
      thumbnail: formData.uploadedImageUrls[0],
      shortDescription: formData.shortDesc,
      description: formData.description,
      skinType: formData.selectedSkinTypes,    // Array
      discountPercent: formData.discount || undefined,
      isFeatured: formData.isFeatured
    })
  });
  
  return await response.json();
};
```

### **2. Display Product Catalog (Public)**

```javascript
const fetchProducts = async (filters = {}) => {
  const params = new URLSearchParams({
    page: filters.page || 1,
    limit: filters.limit || 20,
    ...(filters.brandId && { brandId: filters.brandId }),
    ...(filters.categoryId && { categoryId: filters.categoryId }),
    ...(filters.minPrice && { minPrice: filters.minPrice }),
    ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
    ...(filters.skinType && { skinType: filters.skinType }),
    ...(filters.search && { search: filters.search }),
    sortBy: filters.sortBy || 'createdAt',
    sortOrder: filters.sortOrder || 'desc'
  });
  
  const response = await fetch(`http://localhost:4000/api/products?${params}`);
  return await response.json();
};

// Usage:
const products = await fetchProducts({
  categoryId: '65f123...',
  minPrice: 100,
  maxPrice: 1000,
  skinType: 'Dry',
  page: 1
});
```

### **3. Display Product Detail Page**

```javascript
const fetchProductBySlug = async (slug) => {
  const response = await fetch(`http://localhost:4000/api/products/slug/${slug}`);
  const data = await response.json();
  
  if (data.success) {
    const product = data.data.product;
    
    return {
      id: product._id,
      name: product.name,
      brand: product.brandId.name,
      brandSlug: product.brandId.slug,
      category: product.categoryId.name,
      images: product.images,
      price: product.price,
      discountPrice: product.discountPrice,
      finalPrice: product.finalPrice,  // Virtual field
      stock: product.stock,
      inStock: product.inStock,
      description: product.description,
      ingredients: product.ingredients,
      benefits: product.benefits,
      // ... all other fields
    };
  }
};
```

### **4. Product Filtering UI**

```jsx
const ProductFilters = () => {
  return (
    <div className="filters">
      {/* Brand Filter */}
      <select onChange={(e) => setFilters({...filters, brandId: e.target.value})}>
        <option value="">All Brands</option>
        {brands.map(b => <option value={b._id}>{b.name}</option>)}
      </select>
      
      {/* Category Filter */}
      <select onChange={(e) => setFilters({...filters, categoryId: e.target.value})}>
        <option value="">All Categories</option>
        {categories.map(c => (
          <optgroup label={c.name}>
            <option value={c._id}>{c.name}</option>
            {c.subcategories.map(sub => (
              <option value={sub._id}>└─ {sub.name}</option>
            ))}
          </optgroup>
        ))}
      </select>
      
      {/* Price Range */}
      <input 
        type="number" 
        placeholder="Min Price"
        onChange={(e) => setFilters({...filters, minPrice: e.target.value})}
      />
      <input 
        type="number" 
        placeholder="Max Price"
        onChange={(e) => setFilters({...filters, maxPrice: e.target.value})}
      />
      
      {/* Skin Type */}
      <select onChange={(e) => setFilters({...filters, skinType: e.target.value})}>
        <option value="">All Skin Types</option>
        <option value="Oily">Oily</option>
        <option value="Dry">Dry</option>
        <option value="Combination">Combination</option>
        <option value="Sensitive">Sensitive</option>
        <option value="Normal">Normal</option>
        <option value="All">All</option>
      </select>
      
      {/* Sort */}
      <select onChange={(e) => setFilters({...filters, sortBy: e.target.value})}>
        <option value="createdAt">Newest</option>
        <option value="price">Price</option>
        <option value="sold">Best Selling</option>
        <option value="averageRating">Rating</option>
      </select>
    </div>
  );
};
```

### **5. Admin Product Management**

```javascript
// Delete product (permanent)
const deleteProduct = async (productId) => {
  if (!confirm('Delete permanently? Cannot be undone!')) return;
  
  const response = await fetch(`http://localhost:4000/api/products/${productId}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  
  if (response.ok) alert('Product deleted');
};

// Deactivate product (soft delete)
const deactivateProduct = async (productId) => {
  const response = await fetch(`http://localhost:4000/api/products/${productId}/deactivate`, {
    method: 'PUT',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  
  if (response.ok) alert('Product deactivated');
};

// Update stock
const updateStock = async (productId, newStock) => {
  const response = await fetch(`http://localhost:4000/api/products/${productId}/stock`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ stock: newStock })
  });
  
  return await response.json();
};
```

---

## 🔄 **Query Parameters**

### **Get All Products**:
```
?page=1                  - Page number
&limit=20                - Items per page
&search=mask             - Search in name, description, tags
&brandId=65f...          - Filter by brand
&categoryId=65f...       - Filter by category
&minPrice=100            - Minimum price
&maxPrice=1000           - Maximum price
&skinType=Dry            - Filter by skin type
&isActive=true           - Only active products
&isFeatured=true         - Only featured products
&isNewArrival=true       - Only new arrivals
&isBestSeller=true       - Only best sellers
&inStock=true            - Only in-stock products
&sortBy=price            - Sort by field
&sortOrder=asc           - Sort order (asc/desc)
```

---

## ⚠️ **Important Notes**

### **Don't Send These** (Auto-Generated):
- `slug` - Generated from name
- `brand` (string) - Populated from brandId
- `category` (string) - Populated from categoryId
- `inStock` - Calculated from stock
- `isNewArrival` - Auto-set if < 2 months old
- `isBestSeller` - Updated via admin endpoint
- `finalPrice` - Virtual field
- `calculatedDiscountPercent` - Virtual field
- `createdBy` - From auth token

### **Discount Logic**:
Send EITHER `discountPrice` OR `discountPercent`, not both:
- Send `discountPercent: 20` → Backend calculates `discountPrice`
- Send `discountPrice: 400` → Backend calculates `discountPercent`

### **Image Handling**:
1. Upload images to storage (Cloudinary, AWS S3, etc.)
2. Get URLs from upload response
3. Send URLs in `images` array
4. Set first image as `thumbnail`

### **Validation**:
- SKU must be unique
- Brand must exist (verify `brandId`)
- Category must exist (verify `categoryId`)
- Stock must be >= 0
- Price must be >= 0
- SEO fields have min/max lengths

---

## 🎨 **Recommended UI Structure**

### **Admin Product Form**:
```
Product Information
├── Name *
├── SKU * (unique)
├── Brand * (dropdown from /api/brands)
├── Category * (dropdown from /api/categories)
├── Type
│
Media
├── Images * (upload multiple)
├── Thumbnail * (auto-select first image)
├── Video URL
│
Descriptions
├── Short Description (max 30 chars)
├── Description (max 600 chars)
├── Long Description (max 3000 chars)
│
Product Details
├── Type (e.g., Hydrating, Brightening)
├── Ingredients (array input)
├── How To Use
├── Skin Type (multi-select)
├── Benefits (array input)
├── Country of Origin
│
Pricing & Stock
├── Price *
├── Discount (% or fixed price)
├── Stock *
│
SEO
├── SEO Title (30-150 chars)
├── SEO Description (50-1000 chars)
├── Meta Keywords
│
Options
├── Tags
├── Featured Product (checkbox)
├── Active (checkbox)
```

---

## 📊 **Response Format**

```javascript
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "product": {
      "_id": "...",
      "name": "Hyaluronic Acid Sheet Mask",
      "slug": "hyaluronic-acid-sheet-mask",
      "sku": "HSM-001",
      "brand": "Mediheal",
      "brandId": {
        "_id": "...",
        "name": "Mediheal",
        "slug": "mediheal",
        "logo": "..."
      },
      "category": "Sheet Masks",
      "categoryId": {
        "_id": "...",
        "name": "Sheet Masks",
        "slug": "sheet-masks"
      },
      "price": 500,
      "discountPrice": 400,
      "finalPrice": 400,
      "stock": 100,
      "inStock": true,
      "isNewArrival": true,
      "isBestSeller": false,
      // ... all other fields
    }
  }
}
```

---

## 🎉 **Summary**

✅ **Controller Created**: 18 methods for complete CRUD  
⏳ **Routes Pending**: Will be created next  
⏳ **Validation Pending**: Will be created next  
⏳ **Testing Pending**: Will test after routes  

**Key Points for Frontend**:
1. Products reference Brand and Category (must exist first)
2. Only 6 fields are required (name, sku, brandId, categoryId, price, stock)
3. Upload images first, then send URLs
4. Discount: send percent OR price, not both
5. DELETE = permanent, DEACTIVATE = soft (can restore)

---

**Created**: October 12, 2025  
**Status**: Controller Complete - Routes & Documentation Next  
**API Base**: `/api/products` (when routes are registered)

