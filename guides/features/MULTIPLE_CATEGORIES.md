# Multiple Categories for Products - Implementation Guide

## 🎉 New Feature: Multiple Categories Support

Products can now belong to **multiple subcategories** simultaneously. For example, a mask can be both "Hydrating" and "Brightening" at the same time.

---

## 📦 What Changed

### Before (Single Category)
- Products had one `categoryId` field
- Could only be assigned to ONE subcategory

### After (Multiple Categories)
- Products now have **both**:
  - `categoryId` - Primary category (for backward compatibility)
  - `categoryIds` - Array of categories (NEW)
  - `categories` - Array of category names (NEW)

---

## 🔧 How to Use

### Option 1: Using `categoryIds` Array (Recommended for Multiple Categories)

**Create Product with Multiple Categories:**
```javascript
POST /api/products
{
  "name": "Multi-Purpose Sheet Mask",
  "sku": "MULTI-MASK-001",
  "brandId": "68ea3b1dcc57bf204ff99c73",
  "categoryIds": [
    "68eb4adb5bf69a32d2eaef5a",  // Hydrating Mask
    "68eb4adb5bf69a32d2eaef5b"   // Brightening Mask
  ],
  "price": 450,
  "stock": 100
}
```

### Option 2: Using Single `categoryId` (Legacy Support)

**Still works for backward compatibility:**
```javascript
POST /api/products
{
  "name": "Hydrating Sheet Mask",
  "sku": "HYDRO-MASK-001",
  "brandId": "68ea3b1dcc57bf204ff99c73",
  "categoryId": "68eb4adb5bf69a32d2eaef5a",  // Single category
  "price": 350,
  "stock": 50
}
```

---

## 📊 Response Structure

### Products Now Return Multiple Categories:
```json
{
  "success": true,
  "data": {
    "product": {
      "_id": "67abc123def456",
      "name": "Multi-Purpose Sheet Mask",
      "brandId": {
        "_id": "68ea3b1dcc57bf204ff99c73",
        "name": "Mediheal"
      },
      "categoryId": {
        "_id": "68eb4adb5bf69a32d2eaef5a",
        "name": "Hydrating Mask"
      },
      "category": "Hydrating Mask",
      "categories": ["Hydrating Mask", "Brightening Mask"],
      "categoryIds": [
        {
          "_id": "68eb4adb5bf69a32d2eaef5a",
          "name": "Hydrating Mask",
          "slug": "hydrating-mask"
        },
        {
          "_id": "68eb4adb5bf69a32d2eaef5b",
          "name": "Brightening Mask",
          "slug": "brightening-mask"
        }
      ],
      "price": 450,
      "stock": 100
    }
  }
}
```

---

## 🔍 Querying Products by Categories

### Filter by Single Category:
```javascript
GET /api/products?categoryId=68eb4adb5bf69a32d2eaef5a
```
Returns products that have this category as primary OR in the array.

### Filter by Multiple Categories:
```javascript
GET /api/products?categoryIds=68eb4adb5bf69a32d2eaef5a,68eb4adb5bf69a32d2eaef5b
```
Returns products that match ANY of the provided categories.

### Filter by Category Array (Query Parameter):
```javascript
GET /api/products?categoryIds[]=68eb4adb5bf69a32d2eaef5a&categoryIds[]=68eb4adb5bf69a32d2eaef5b
```

---

## 🎯 Use Cases

### Example 1: Multi-Functional Product
```javascript
{
  "name": "Hydrating & Brightening Hyaluronic Sheet Mask",
  "categoryIds": [
    "hydrating-mask-id",
    "brightening-mask-id",
    "anti-aging-mask-id"
  ]
}
```
This mask appears in ALL three category listings.

### Example 2: Combination Product
```javascript
{
  "name": "Cleansing & Exfoliating Face Wash",
  "categoryIds": [
    "face-wash-category",
    "exfoliant-category",
    "daily-care-category"
  ]
}
```

### Example 3: Primary Category + Additional Categories
```javascript
{
  "name": "Vitamin C Serum",
  "categoryId": "serum-category",       // Primary category
  "categoryIds": [
    "serum-category",                     // Primary (appears first)
    "brightening-category",               // Additional
    "anti-aging-category"                // Additional
  ]
}
```

---

## 🔄 Backward Compatibility

✅ **All existing code continues to work** - single `categoryId` is still supported

✅ **Products created with single `categoryId`** automatically populate:
- `category` - Category name
- `categoryId` - Category ObjectId
- `categories` - Array with single category name
- `categoryIds` - Array with single category ObjectId

---

## 📝 Frontend Integration

### Creating Products with Multiple Categories:

```javascript
const createProduct = async (productData) => {
  const response = await fetch('/api/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      ...productData,
      categoryIds: selectedCategoryIds  // Array of selected category IDs
    })
  });
  
  return response.json();
};

// Usage:
await createProduct({
  name: "Multi-Purpose Mask",
  sku: "MULTI-001",
  brandId: "brand-id",
  categoryIds: ["hydrating-id", "brightening-id", "anti-aging-id"],
  price: 500,
  stock: 100
});
```

### Displaying Product Categories:

```javascript
const ProductCategories = ({ product }) => (
  <div className="categories">
    <h4>Categories:</h4>
    <ul>
      {product.categoryIds.map((cat) => (
        <li key={cat._id}>
          <a href={`/category/${cat.slug}`}>{cat.name}</a>
        </li>
      ))}
    </ul>
  </div>
);
```

### Filtering Products by Multiple Categories:

```javascript
const fetchProductsByCategories = async (categoryIds) => {
  const params = new URLSearchParams();
  categoryIds.forEach(id => {
    params.append('categoryIds[]', id);
  });
  
  const response = await fetch(`/api/products?${params}`);
  return response.json();
};

// Usage - get products that are either hydrating OR brightening
const products = await fetchProductsByCategories([
  "hydrating-mask-id",
  "brightening-mask-id"
]);
```

---

## 🎨 Admin Panel Examples

### Multi-Select Category Dropdown:
```jsx
<MultiSelect
  options={allSubcategories}
  value={selectedCategoryIds}
  onChange={setSelectedCategoryIds}
  placeholder="Select categories..."
  isMulti
/>

// Submit:
await createProduct({
  ...formData,
  categoryIds: selectedCategoryIds.map(cat => cat.value)
});
```

---

## ⚠️ Important Notes

1. **At least ONE category is required** (can be either `categoryId` or `categoryIds` with length > 0)

2. **First category in `categoryIds` array** becomes the primary category (`categoryId`)

3. **All categories must exist** in the database - validation fails if any category doesn't exist

4. **Products can have unlimited categories** - no maximum limit

5. **Category filtering works with OR logic** - returns products that match ANY of the specified categories

---

## 🧪 Testing Examples

### Test Creating Product with Multiple Categories:
```bash
curl -X POST http://localhost:4000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Multi-Purpose Sheet Mask",
    "sku": "TEST-MULTI-001",
    "brandId": "68ea3b1dcc57bf204ff99c73",
    "categoryIds": [
      "68eb4adb5bf69a32d2eaef5a",
      "68eb4adb5bf69a32d2eaef5b"
    ],
    "price": 450,
    "stock": 100
  }'
```

### Test Querying by Category:
```bash
# Get products in ANY of these categories
curl "http://localhost:4000/api/products?categoryIds=68eb4adb5bf69a32d2eaef5a&categoryIds=68eb4adb5bf69a32d2eaef5b"
```

---

## 📊 Database Schema

### Product Model Fields:
```javascript
{
  category: String,              // Primary category name (backward compat)
  categoryId: ObjectId,          // Primary category ObjectId (backward compat)
  categories: [String],          // Array of ALL category names (NEW)
  categoryIds: [ObjectId]        // Array of ALL category ObjectIds (NEW)
}
```

### Example Document:
```javascript
{
  _id: "67abc123...",
  name: "Multi-Purpose Mask",
  category: "Hydrating Mask",                    // Primary
  categoryId: "68eb4adb5bf69a32d2eaef5a",      // Primary
  categories: [                                 // All category names
    "Hydrating Mask",
    "Brightening Mask",
    "Anti-Aging Mask"
  ],
  categoryIds: [                                // All category IDs
    "68eb4adb5bf69a32d2eaef5a",
    "68eb4adb5bf69a32d2eaef5b",
    "68eb4adb5bf69a32d2eaef5c"
  ],
  // ... other fields
}
```

---

## 🚀 Migration Notes

### For Existing Products:
- Existing products with single `categoryId` continue to work
- No migration needed for existing data
- Backend automatically creates `categories` and `categoryIds` arrays

### For New Products:
- Use `categoryIds` array for products with multiple categories
- Use `categoryId` for simple single-category products
- Both methods work simultaneously

---

## ✅ Summary

**You can now assign products to multiple subcategories!**

- ✅ Use `categoryIds` array for multiple categories
- ✅ Use `categoryId` for single category (legacy support)
- ✅ All existing functionality preserved
- ✅ Query by single or multiple categories
- ✅ No breaking changes

**Ready to use!** 🎉