# Category API Documentation

## 🎯 Overview

The Category API manages product categories with a **hierarchical parent-child structure**. A single `Category` model handles both **main categories** and **subcategories** through self-referencing.

**Base URL**: `/api/categories`

---

## 🌳 Understanding Parent-Child Hierarchy

### How It Works

**ONE MODEL** (`Category`) handles both categories and subcategories using the `parentCategory` field:

```javascript
// MAIN CATEGORY (Parent)
{
  "name": "Sheet Masks",
  "parentCategory": null  // ← NULL = Main Category
}

// SUBCATEGORY (Child)
{
  "name": "Acne Control Sheet Mask",
  "parentCategory": "65f123abc..."  // ← ObjectId = Subcategory
}
```

### Hierarchy Structure

```
Categories Collection (MongoDB)
│
├── Sheet Masks (parentCategory: null) ← MAIN CATEGORY
│   ├── Acne Control (parentCategory: Sheet Masks ID) ← SUBCATEGORY
│   ├── Hydrating (parentCategory: Sheet Masks ID)
│   └── Brightening (parentCategory: Sheet Masks ID)
│
├── Cleansers (parentCategory: null) ← MAIN CATEGORY
│   ├── Foam Cleanser (parentCategory: Cleansers ID)
│   └── Gel Cleanser (parentCategory: Cleansers ID)
│
└── Toners (parentCategory: null) ← MAIN CATEGORY
    └── Hydrating Toner (parentCategory: Toners ID)
```

### Key Concepts

| Concept | Description | Example |
|---------|-------------|---------|
| **Main Category** | `parentCategory = null` | Sheet Masks |
| **Subcategory** | `parentCategory = ObjectId` | Acne Control Sheet Mask |
| **Multi-Level** | Subcategories can have subcategories | Sheet Masks → Acne → Sensitive Skin |
| **Circular Prevention** | System prevents A→B→A loops | Validated automatically |

---

## 📋 Table of Contents

1. [Authentication](#authentication)
2. [Parent-Child Operations](#parent-child-operations)
3. [Public Endpoints](#public-endpoints)
4. [Admin Endpoints](#admin-endpoints)
5. [Data Models](#data-models)
6. [Frontend Integration Guide](#frontend-integration-guide)

---

## 🔐 Authentication

### Public Endpoints
- No authentication required
- Anyone can view categories and hierarchy

### Admin Endpoints
- Requires JWT token + admin role
- `Authorization: Bearer <token>`

---

## 🌳 Parent-Child Operations

### Creating a Main Category

```bash
POST /api/categories
{
  "name": "Sheet Masks",
  "description": "Hydrating face masks",
  "parentCategory": null  # ← KEY: null for main category
}
```

### Creating a Subcategory

```bash
# Step 1: Get main category ID
GET /api/categories/main
Response: { "_id": "65f123abc...", "name": "Sheet Masks" }

# Step 2: Create subcategory with parent ID
POST /api/categories
{
  "name": "Acne Control Sheet Mask",
  "parentCategory": "65f123abc..."  # ← KEY: parent's ObjectId
}
```

### Creating Multi-Level Subcategories

```bash
# Level 1: Main Category
POST /api/categories
{ "name": "Sheet Masks", "parentCategory": null }
Response ID: "aaa111"

# Level 2: Subcategory
POST /api/categories
{ "name": "Acne Control", "parentCategory": "aaa111" }
Response ID: "bbb222"

# Level 3: Sub-Subcategory
POST /api/categories
{ "name": "Sensitive Skin Acne", "parentCategory": "bbb222" }
```

---

## 🌐 Public Endpoints

### 1. Get All Categories

Get paginated list with optional filters and subcategories.

**Endpoint**: `GET /api/categories`

**Query Parameters**:
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | integer | 1 | Page number |
| limit | integer | 50 | Items per page (max: 100) |
| search | string | - | Search in name/description |
| isActive | boolean | - | Filter by active status |
| parentCategory | string | - | Filter by parent ("null" for main categories) |
| sortBy | string | name | Sort field (name, createdAt, updatedAt) |
| sortOrder | string | asc | Sort order (asc, desc) |
| includeSubcategories | boolean | true | Include subcategories in response |

**Example Requests**:
```bash
# Get all categories with subcategories
GET /api/categories

# Get only main categories
GET /api/categories?parentCategory=null

# Get subcategories of a specific category
GET /api/categories?parentCategory=65f123abc...

# Search categories
GET /api/categories?search=mask&isActive=true
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "_id": "65f123abc...",
        "name": "Sheet Masks",
        "slug": "sheet-masks",
        "description": "Hydrating face masks",
        "blogText": "Detailed information...",
        "parentCategory": null,
        "image": "https://...",
        "seoTitle": "Best Sheet Masks Collection",
        "seoDescription": "Shop premium sheet masks...",
        "metaKeywords": ["sheet masks", "skincare"],
        "addedBy": {
          "_id": "...",
          "name": "Admin User",
          "email": "admin@example.com"
        },
        "isActive": true,
        "isMainCategory": true,  // Virtual field
        "subcategories": [  // Populated if includeSubcategories=true
          {
            "_id": "65f456def...",
            "name": "Acne Control Sheet Mask",
            "slug": "acne-control-sheet-mask",
            "parentCategory": "65f123abc...",
            "isMainCategory": false
          }
        ],
        "createdAt": "2025-10-11T10:00:00.000Z",
        "updatedAt": "2025-10-11T10:00:00.000Z"
      }
    ],
    "pagination": {
      "current": 1,
      "pages": 3,
      "total": 15,
      "limit": 50
    }
  }
}
```

---

### 2. Get Main Categories Only

Get only top-level categories (`parentCategory: null`).

**Endpoint**: `GET /api/categories/main`

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| isActive | boolean | Filter by active status |
| includeSubcategories | boolean | Include nested subcategories (default: true) |

**Example Request**:
```bash
GET /api/categories/main?isActive=true&includeSubcategories=true
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "_id": "65f123abc...",
        "name": "Sheet Masks",
        "slug": "sheet-masks",
        "parentCategory": null,
        "isMainCategory": true,
        "subcategories": [
          {
            "_id": "65f456def...",
            "name": "Acne Control",
            "parentCategory": "65f123abc...",
            "subcategories": []  // Nested subcategories
          }
        ]
      }
    ],
    "total": 5
  }
}
```

---

### 3. Get Subcategories of a Category

Get all direct children of a specific category.

**Endpoint**: `GET /api/categories/:id/subcategories`

**URL Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Parent category ObjectId |

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| isActive | boolean | Filter by active status |

**Example Request**:
```bash
GET /api/categories/65f123abc.../subcategories?isActive=true
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "parentCategory": {
      "_id": "65f123abc...",
      "name": "Sheet Masks",
      "slug": "sheet-masks"
    },
    "subcategories": [
      {
        "_id": "65f456def...",
        "name": "Acne Control Sheet Mask",
        "slug": "acne-control-sheet-mask",
        "parentCategory": "65f123abc..."
      },
      {
        "_id": "65f789ghi...",
        "name": "Hydrating Sheet Mask",
        "slug": "hydrating-sheet-mask",
        "parentCategory": "65f123abc..."
      }
    ],
    "total": 2
  }
}
```

---

### 4. Get Category Hierarchy

Get complete tree structure of all categories.

**Endpoint**: `GET /api/categories/hierarchy`

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| isActive | boolean | Filter by active status |

**Example Request**:
```bash
GET /api/categories/hierarchy?isActive=true
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "hierarchy": [
      {
        "_id": "65f123abc...",
        "name": "Sheet Masks",
        "slug": "sheet-masks",
        "parentCategory": null,
        "subcategories": [
          {
            "_id": "65f456def...",
            "name": "Acne Control",
            "parentCategory": "65f123abc...",
            "subcategories": [
              {
                "_id": "65f789ghi...",
                "name": "Sensitive Skin Acne",
                "parentCategory": "65f456def...",
                "subcategories": []
              }
            ]
          }
        ]
      }
    ],
    "totalMainCategories": 5
  }
}
```

---

### 5. Get Category by ID

**Endpoint**: `GET /api/categories/:id`

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "category": {
      "_id": "65f123abc...",
      "name": "Sheet Masks",
      "slug": "sheet-masks",
      "description": "...",
      "parentCategory": null,
      "subcategories": [...],
      "isMainCategory": true
    }
  }
}
```

---

### 6. Get Category by Slug

**Endpoint**: `GET /api/categories/slug/:slug`

**Example**: `GET /api/categories/slug/sheet-masks`

---

### 7. Get Category Statistics

**Endpoint**: `GET /api/categories/stats`

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "totalCategories": 15,
    "activeCategories": 14,
    "inactiveCategories": 1,
    "mainCategories": 5,
    "subcategories": 10,
    "topCategoriesByProducts": [...]
  }
}
```

---

## 🔒 Admin Endpoints

### 1. Create Category

Create main category or subcategory.

**Endpoint**: `POST /api/categories`

**Authentication**: Required (Admin)

**Request Headers**:
```
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "name": "Acne Control Sheet Mask",
  "description": "Sheet masks for acne-prone skin",
  "blogText": "Detailed blog content about acne control...",
  "parentCategory": "65f123abc...",  // null for main category, ObjectId for subcategory
  "image": "https://example.com/image.jpg",
  "seoTitle": "Best Acne Control Sheet Masks",
  "seoDescription": "Shop premium acne control sheet masks...",
  "metaKeywords": ["acne", "sheet mask", "skincare"],
  "isActive": true
}
```

**Required Fields**:
- `name` (string, 2-100 characters)

**Optional Fields**:
- `description` (string, max 1000 characters)
- `blogText` (string, max 10000 characters)
- `parentCategory` (ObjectId or null)
- `image` (valid URL)
- `seoTitle` (string, 10-60 characters)
- `seoDescription` (string, 50-160 characters)
- `metaKeywords` (array of strings)
- `isActive` (boolean, default: true)

**Success Response** (201 Created):
```json
{
  "success": true,
  "message": "Subcategory created successfully",
  "data": {
    "category": {
      "_id": "65f456def...",
      "name": "Acne Control Sheet Mask",
      "slug": "acne-control-sheet-mask",
      "parentCategory": {
        "_id": "65f123abc...",
        "name": "Sheet Masks",
        "slug": "sheet-masks"
      },
      "isMainCategory": false
    }
  }
}
```

---

### 2. Update Category

Update category details or change parent.

**Endpoint**: `PUT /api/categories/:id`

**Authentication**: Required (Admin)

**Features**:
- ✅ Change category name
- ✅ Move category to different parent
- ✅ Convert subcategory to main category (set `parentCategory: null`)
- ✅ Convert main category to subcategory
- ✅ Prevents circular references

**Request Body** (all fields optional):
```json
{
  "name": "Updated Name",
  "description": "Updated description",
  "parentCategory": "65f789ghi...",  // Change parent or set null
  "isActive": false
}
```

**Circular Reference Prevention**:
```bash
# This will be REJECTED:
Category A (parent: null)
  └── Category B (parent: A)
        └── Category C (parent: B)

# Trying to set: A.parentCategory = C
# Result: ERROR - "Cannot create circular category reference"
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Category updated successfully",
  "data": {
    "category": {...}
  }
}
```

---

### 3. Delete Category (Soft)

Soft delete by setting `isActive: false`.

**Endpoint**: `DELETE /api/categories/:id`

**Authentication**: Required (Admin)

**Protection**: Cannot delete if category has subcategories.

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Category deleted successfully"
}
```

**Error Response** (400 Bad Request):
```json
{
  "success": false,
  "message": "Cannot delete category. It has 3 subcategories. Please delete or reassign them first."
}
```

---

### 4. Delete Category (Hard)

Permanently delete from database.

**Endpoint**: `DELETE /api/categories/:id/hard`

**Authentication**: Required (Admin)

**Protection**: 
- Cannot delete if has subcategories
- Cannot delete if has products

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Category permanently deleted"
}
```

---

### 5. Restore Category

Restore soft-deleted category.

**Endpoint**: `PUT /api/categories/:id/restore`

**Authentication**: Required (Admin)

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Category restored successfully",
  "data": {
    "category": {...}
  }
}
```

---

## 📊 Data Models

### Category Object

```typescript
{
  _id: ObjectId,              // MongoDB ID
  name: string,               // Category name (required, unique)
  slug: string,               // URL-friendly (auto-generated)
  description?: string,       // Short description (max 1000 chars)
  blogText?: string,          // Detailed content (max 10000 chars)
  parentCategory: ObjectId | null,  // ← KEY FIELD
    // null = Main Category
    // ObjectId = Subcategory (parent's ID)
  image?: string,             // Category image URL
  seoTitle?: string,          // SEO title (10-60 chars)
  seoDescription?: string,    // SEO description (50-160 chars)
  metaKeywords?: string[],    // SEO keywords
  addedBy: ObjectId,          // User who created (auto-filled)
  isActive: boolean,          // Active status (default: true)
  
  // Virtual Fields (read-only)
  isMainCategory: boolean,    // true if parentCategory is null
  subcategories: Category[],  // Array of child categories
  
  // Timestamps (auto)
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🎨 Frontend Integration Guide

### For Frontend Cursor Agent

This guide explains how to integrate the Category API into your frontend application.

---

### Scenario 1: Display Category Dropdown (Product Form)

**Goal**: Show dropdown for selecting category when creating product.

**Step 1: Fetch Main Categories**
```javascript
const response = await fetch('http://localhost:4000/api/categories/main?isActive=true');
const data = await response.json();
const mainCategories = data.data.categories;

// Format for dropdown
const categoryOptions = mainCategories.map(cat => ({
  value: cat._id,
  label: cat.name,
  subcategories: cat.subcategories || []
}));
```

**Step 2: Show Two-Level Dropdown**
```jsx
<select name="mainCategory" onChange={(e) => {
  const selected = categoryOptions.find(c => c.value === e.target.value);
  setSubcategories(selected.subcategories);
}}>
  <option value="">Select Main Category</option>
  {categoryOptions.map(cat => (
    <option key={cat.value} value={cat.value}>{cat.label}</option>
  ))}
</select>

{subcategories.length > 0 && (
  <select name="subcategory">
    <option value="">Select Subcategory (Optional)</option>
    {subcategories.map(sub => (
      <option key={sub._id} value={sub._id}>{sub.name}</option>
    ))}
  </select>
)}
```

---

### Scenario 2: Create Main Category (Admin Panel)

```javascript
const createMainCategory = async (formData) => {
  const response = await fetch('http://localhost:4000/api/categories', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: formData.name,
      description: formData.description,
      parentCategory: null,  // ← KEY: null for main category
      image: formData.image,
      isActive: true
    })
  });
  
  const data = await response.json();
  console.log('Main category created:', data.data.category);
  return data.data.category._id;  // Use this ID for subcategories
};
```

---

### Scenario 3: Create Subcategory (Admin Panel)

```javascript
const createSubcategory = async (parentId, formData) => {
  const response = await fetch('http://localhost:4000/api/categories', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: formData.name,
      description: formData.description,
      parentCategory: parentId,  // ← KEY: parent's ObjectId
      isActive: true
    })
  });
  
  return await response.json();
};

// Usage:
const sheetMasksId = '65f123abc...';  // From main category
await createSubcategory(sheetMasksId, {
  name: 'Acne Control Sheet Mask',
  description: 'For acne-prone skin'
});
```

---

### Scenario 4: Display Category Hierarchy (Navigation Menu)

```javascript
const fetchHierarchy = async () => {
  const response = await fetch('http://localhost:4000/api/categories/hierarchy?isActive=true');
  const data = await response.json();
  return data.data.hierarchy;
};

// Render recursive menu
const CategoryMenu = ({ categories }) => (
  <ul>
    {categories.map(cat => (
      <li key={cat._id}>
        <a href={`/category/${cat.slug}`}>{cat.name}</a>
        {cat.subcategories.length > 0 && (
          <CategoryMenu categories={cat.subcategories} />
        )}
      </li>
    ))}
  </ul>
);

// Usage:
const hierarchy = await fetchHierarchy();
<CategoryMenu categories={hierarchy} />
```

---

### Scenario 5: Admin Category Management UI

**Recommended UI Structure**:

```
Category Management Page
├── Main Categories Table
│   ├── Row: Sheet Masks [Edit] [View Subcategories]
│   ├── Row: Cleansers [Edit] [View Subcategories]
│   └── Row: Toners [Edit] [View Subcategories]
│
└── When "View Subcategories" clicked:
    ├── Subcategories Table (filtered by parent)
    │   ├── Row: Acne Control [Edit] [Delete]
    │   └── Row: Hydrating [Edit] [Delete]
    └── [Add Subcategory] button
```

**Code Example**:
```javascript
// Fetch main categories
const mainCategories = await fetch('/api/categories/main');

// Fetch subcategories for a specific parent
const subcategories = await fetch(`/api/categories/${parentId}/subcategories`);

// Create category form
const FormComponent = () => {
  const [isSubcategory, setIsSubcategory] = useState(false);
  const [parents, setParents] = useState([]);

  return (
    <form>
      <input name="name" placeholder="Category Name" />
      <textarea name="description" />
      
      <label>
        <input 
          type="checkbox" 
          checked={isSubcategory}
          onChange={(e) => setIsSubcategory(e.target.checked)}
        />
        This is a subcategory
      </label>
      
      {isSubcategory && (
        <select name="parentCategory">
          <option value="">Select Parent Category</option>
          {parents.map(p => (
            <option value={p._id}>{p.name}</option>
          ))}
        </select>
      )}
      
      <button type="submit">Create Category</button>
    </form>
  );
};
```

---

### Important Notes for Frontend

1. **Don't Send These Fields** (auto-generated):
   - `slug` - Generated from name
   - `addedBy` - Filled from auth token
   - `isMainCategory` - Virtual field
   - `subcategories` - Virtual field

2. **Parent Category Field**:
   - Send `null` for main categories
   - Send `ObjectId` string for subcategories
   - Backend validates parent exists

3. **Hierarchy Display**:
   - Use `/api/categories/hierarchy` for tree view
   - Use `/api/categories/main` for dropdown
   - Use `/api/categories?parentCategory=null` for filtered list

4. **Product Integration**:
   - Products reference category by ID
   - Can use main category or subcategory
   - Display full path: "Sheet Masks > Acne Control"

---

## ⚠️ Error Responses

| Status | Message | Cause |
|--------|---------|-------|
| 400 | Category with this name already exists | Duplicate name |
| 400 | Cannot create circular category reference | Circular parent-child loop |
| 400 | A category cannot be its own parent | Self-reference attempt |
| 400 | Cannot delete category. It has X subcategories | Has children |
| 404 | Parent category not found | Invalid parent ID |
| 404 | Category not found | Invalid category ID |

---

## 🧪 Testing Examples

```bash
# 1. Create main category
curl -X POST http://localhost:4000/api/categories \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Sheet Masks","parentCategory":null}'

# 2. Get main category ID from response
# ID: 65f123abc...

# 3. Create subcategory
curl -X POST http://localhost:4000/api/categories \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Acne Control","parentCategory":"65f123abc..."}'

# 4. Get hierarchy
curl http://localhost:4000/api/categories/hierarchy

# 5. Get subcategories
curl http://localhost:4000/api/categories/65f123abc.../subcategories
```

---

## 📝 Summary

**Parent-Child System**:
- ✅ ONE model handles both categories and subcategories
- ✅ `parentCategory = null` → Main Category
- ✅ `parentCategory = ObjectId` → Subcategory
- ✅ Unlimited nesting levels supported
- ✅ Circular reference prevention
- ✅ Cascade protection (can't delete if has children)

**API Endpoints**: 13 total
- **7 Public** (view hierarchy, search, filter)
- **6 Admin** (create, update, delete, restore)

**Frontend Integration**: Clear examples for all scenarios

---

**API Version**: 1.0.0  
**Last Updated**: October 11, 2025  
**Base URL**: `http://localhost:4000/api/categories`

