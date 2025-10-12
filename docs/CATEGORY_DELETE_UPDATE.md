# Category Delete Behavior - Updated

## 🔄 **IMPORTANT CHANGE**

The delete behavior has been updated based on user requirements.

---

## Delete Options

### Option 1: DELETE (Permanent) - **DEFAULT**
**Endpoint**: `DELETE /api/categories/:id`

**Behavior**: Permanently deletes the category from database (cannot be undone)

**Protection**:
- Cannot delete if category has subcategories
- Cannot delete if category has products
- Admin authentication required

**Usage**:
```javascript
// Frontend: Delete button
const deleteCategory = async (categoryId) => {
  const response = await fetch(`http://localhost:4000/api/categories/${categoryId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${adminToken}`
    }
  });
  
  if (response.ok) {
    alert('Category deleted permanently');
    // Remove from UI
  }
};
```

**Response**:
```json
{
  "success": true,
  "message": "Category deleted permanently"
}
```

---

### Option 2: DEACTIVATE (Soft Delete) - **OPTIONAL**
**Endpoint**: `PUT /api/categories/:id/deactivate`

**Behavior**: Sets `isActive` to `false` (can be restored later)

**Usage**:
```javascript
// Frontend: Deactivate button  
const deactivateCategory = async (categoryId) => {
  const response = await fetch(`http://localhost:4000/api/categories/${categoryId}/deactivate`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${adminToken}`
    }
  });
  
  if (response.ok) {
    alert('Category deactivated (can be restored)');
    // Update UI to show as inactive
  }
};
```

**Response**:
```json
{
  "success": true,
  "message": "Category deactivated successfully",
  "data": {
    "category": {
      "_id": "...",
      "name": "Sheet Masks",
      "isActive": false
    }
  }
}
```

---

### Option 3: RESTORE (Reactivate)
**Endpoint**: `PUT /api/categories/:id/restore`

**Behavior**: Sets `isActive` back to `true`

**Usage**:
```javascript
// Frontend: Restore button (for inactive categories)
const restoreCategory = async (categoryId) => {
  const response = await fetch(`http://localhost:4000/api/categories/${categoryId}/restore`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${adminToken}`
    }
  });
  
  if (response.ok) {
    alert('Category restored successfully');
    // Update UI to show as active
  }
};
```

---

## Frontend UI Recommendations

### Admin Category Management Page

**For Active Categories**:
```jsx
<tr>
  <td>{category.name}</td>
  <td>
    <button onClick={() => editCategory(category._id)}>Edit</button>
    <button onClick={() => deactivateCategory(category._id)}>Deactivate</button>
    <button onClick={() => deleteCategory(category._id)} className="danger">
      Delete Permanently
    </button>
  </td>
</tr>
```

**For Inactive Categories**:
```jsx
<tr className="inactive">
  <td>{category.name} (Inactive)</td>
  <td>
    <button onClick={() => restoreCategory(category._id)}>Restore</button>
    <button onClick={() => deleteCategory(category._id)} className="danger">
      Delete Permanently
    </button>
  </td>
</tr>
```

---

## Comparison

| Action | Endpoint | Reversible | Use Case |
|--------|----------|------------|----------|
| **Delete** | `DELETE /:id` | ❌ No | Remove category permanently |
| **Deactivate** | `PUT /:id/deactivate` | ✅ Yes | Hide category temporarily |
| **Restore** | `PUT /:id/restore` | - | Reactivate deactivated category |

---

## When to Use Each

### Use DELETE (Permanent) when:
- ✅ Category was created by mistake
- ✅ Category is no longer needed
- ✅ You want to clean up the database
- ⚠️ **WARNING**: Cannot be undone!

### Use DEACTIVATE (Soft Delete) when:
- ✅ Category might be needed later
- ✅ Testing or seasonal categories
- ✅ Want to hide from public but keep data
- ✅ Can restore anytime

---

## API Endpoints Summary

```
Admin Endpoints:
├── DELETE /api/categories/:id           → Delete permanently (cannot undo)
├── PUT    /api/categories/:id/deactivate → Deactivate (can restore)
└── PUT    /api/categories/:id/restore    → Restore deactivated
```

---

**Updated**: October 12, 2025  
**Change**: DELETE now permanently deletes, added separate /deactivate endpoint

