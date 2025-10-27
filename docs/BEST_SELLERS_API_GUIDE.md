# Best-Selling Products API - Frontend Guide

## Overview
Get the top best-selling products in real-time based on actual order data. The products are automatically sorted by the number of units sold.

## Endpoint

```
GET /api/products/bestsellers
```

**Access:** Public (No authentication required)

---

## Request

### URL
```
GET http://localhost:3000/api/products/bestsellers
```

### Query Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | number | 5 | Number of best-selling products to return |

### Examples

**Get Top 5 Best Sellers (Default):**
```
GET /api/products/bestsellers
```

**Get Top 10 Best Sellers:**
```
GET /api/products/bestsellers?limit=10
```

**Get Top 3 Best Sellers:**
```
GET /api/products/bestsellers?limit=3
```

---

## Response

### Success Response (200 OK)

```json
{
  "success": true,
  "data": {
    "products": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Vitamin C Face Serum",
        "slug": "vitamin-c-face-serum",
        "sku": "VCS-001",
        "price": 2500,
        "discountPrice": 1999,
        "images": [
          "https://example.com/product1.jpg",
          "https://example.com/product2.jpg"
        ],
        "thumbnail": "https://example.com/product-thumb.jpg",
        "shortDescription": "Brightening serum for glowing skin",
        "sold": 156,
        "averageRating": 4.5,
        "totalReviews": 42,
        "brandId": {
          "_id": "507f1f77bcf86cd799439012",
          "name": "The Ordinary",
          "slug": "the-ordinary",
          "logo": "https://example.com/logo.png"
        },
        "categoryId": {
          "_id": "507f1f77bcf86cd799439013",
          "name": "Serums",
          "slug": "serums"
        }
      },
      {
        "_id": "507f1f77bcf86cd799439014",
        "name": "Hyaluronic Acid Moisturizer",
        "slug": "hyaluronic-acid-moisturizer",
        "sku": "HAM-002",
        "price": 1800,
        "discountPrice": 1499,
        "images": ["https://example.com/product3.jpg"],
        "thumbnail": "https://example.com/product3-thumb.jpg",
        "shortDescription": "Intense hydration for all skin types",
        "sold": 143,
        "averageRating": 4.7,
        "totalReviews": 38,
        "brandId": {
          "_id": "507f1f77bcf86cd799439015",
          "name": "CeraVe",
          "slug": "cerave",
          "logo": "https://example.com/cerave-logo.png"
        },
        "categoryId": {
          "_id": "507f1f77bcf86cd799439016",
          "name": "Moisturizers",
          "slug": "moisturizers"
        }
      }
      // ... 3 more products
    ],
    "total": 5
  }
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | Request success status |
| `data.products` | array | Array of best-selling products |
| `data.total` | number | Total number of products returned |

### Product Object Fields

| Field | Type | Description |
|-------|------|-------------|
| `_id` | string | Product ID |
| `name` | string | Product name |
| `slug` | string | URL-friendly product slug |
| `sku` | string | Product SKU code |
| `price` | number | Original price in PKR |
| `discountPrice` | number | Discounted price (if applicable) |
| `images` | array | Product images URLs |
| `thumbnail` | string | Product thumbnail URL |
| `shortDescription` | string | Brief product description |
| `sold` | number | Total units sold (sorting criteria) |
| `averageRating` | number | Average rating (0-5) |
| `totalReviews` | number | Total number of reviews |
| `brandId` | object | Brand details (populated) |
| `categoryId` | object | Category details (populated) |

---

## Frontend Examples

### Using Fetch API

```javascript
// Get top 5 best sellers
async function getBestSellers() {
  try {
    const response = await fetch('http://localhost:3000/api/products/bestsellers');
    const data = await response.json();
    
    if (data.success) {
      console.log('Best Sellers:', data.data.products);
      return data.data.products;
    }
  } catch (error) {
    console.error('Error fetching best sellers:', error);
  }
}

// Get top 10 best sellers
async function getTop10BestSellers() {
  try {
    const response = await fetch('http://localhost:3000/api/products/bestsellers?limit=10');
    const data = await response.json();
    
    if (data.success) {
      return data.data.products;
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

// Usage
getBestSellers().then(products => {
  products.forEach(product => {
    console.log(`${product.name} - Sold: ${product.sold} units`);
  });
});
```

### Using Axios

```javascript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

// Get best sellers
export const getBestSellers = async (limit = 5) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/products/bestsellers`, {
      params: { limit }
    });
    return response.data.data.products;
  } catch (error) {
    console.error('Error fetching best sellers:', error);
    throw error;
  }
};

// Usage
getBestSellers(5).then(products => {
  console.log('Top 5 Best Sellers:', products);
});
```

### React Component Example

```jsx
import React, { useState, useEffect } from 'react';

function BestSellersSection() {
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBestSellers();
  }, []);

  const fetchBestSellers = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3000/api/products/bestsellers?limit=5');
      const data = await response.json();
      
      if (data.success) {
        setBestSellers(data.data.products);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading best sellers...</div>;

  return (
    <div className="best-sellers-section">
      <h2>Best Selling Products</h2>
      <div className="products-grid">
        {bestSellers.map(product => (
          <div key={product._id} className="product-card">
            <img src={product.thumbnail} alt={product.name} />
            <h3>{product.name}</h3>
            <p>{product.shortDescription}</p>
            <div className="price">
              {product.discountPrice ? (
                <>
                  <span className="original-price">PKR {product.price}</span>
                  <span className="discount-price">PKR {product.discountPrice}</span>
                </>
              ) : (
                <span>PKR {product.price}</span>
              )}
            </div>
            <p className="sold-count">{product.sold} sold</p>
            <div className="rating">
              ⭐ {product.averageRating} ({product.totalReviews} reviews)
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BestSellersSection;
```

### Next.js Example

```jsx
// pages/index.js or app/page.js

export async function getServerSideProps() {
  const response = await fetch('http://localhost:3000/api/products/bestsellers?limit=5');
  const data = await response.json();

  return {
    props: {
      bestSellers: data.data.products || [],
    },
  };
}

export default function Home({ bestSellers }) {
  return (
    <section className="best-sellers">
      <h2>Best Selling Products</h2>
      <div className="products-grid">
        {bestSellers.map(product => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
```

---

## cURL Examples

### Basic Request
```bash
curl -X GET http://localhost:3000/api/products/bestsellers
```

### With Custom Limit
```bash
curl -X GET "http://localhost:3000/api/products/bestsellers?limit=10"
```

### Pretty Print Response
```bash
curl -X GET http://localhost:3000/api/products/bestsellers | json_pp
```

---

## How It Works

1. **Real-Time Calculation**: Products are sorted by the `sold` field which is updated every time an order is placed or cancelled
2. **Automatic Updates**: When users place orders, the `sold` count increases automatically
3. **No Manual Updates**: No need to manually mark products as "best sellers"
4. **Stock Filter**: Only products that are active and in stock are included
5. **Sort Order**: Products with highest `sold` count appear first

---

## Data Flow

```
User Places Order
    ↓
Order Controller updates Product.sold count
    ↓
GET /api/products/bestsellers
    ↓
Products sorted by 'sold' count (DESC)
    ↓
Top N products returned
```

---

## Use Cases

### Homepage Banner
```javascript
// Show top 3 best sellers in homepage banner
const topProducts = await getBestSellers(3);
```

### Best Sellers Section
```javascript
// Show top 5 best sellers in dedicated section
const bestSellers = await getBestSellers(5);
```

### Mobile App
```javascript
// Show top 10 for mobile app
const mobileBestSellers = await getBestSellers(10);
```

---

## Performance

- **Fast Query**: Uses MongoDB index on `sold` field
- **Efficient**: Only returns necessary fields
- **Cached**: Consider caching on frontend for 5-10 minutes
- **Lightweight**: Small payload size

---

## Best Practices

1. **Cache Results**: Cache the response for 5-10 minutes on frontend
2. **Error Handling**: Always handle network errors gracefully
3. **Loading States**: Show loading indicators while fetching
4. **Fallback**: Have a fallback if API fails
5. **Responsive**: Adjust limit based on screen size

---

## Example: Complete React Hook

```javascript
import { useState, useEffect } from 'react';

export function useBestSellers(limit = 5, refreshInterval = 300000) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBestSellers = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `http://localhost:3000/api/products/bestsellers?limit=${limit}`
        );
        
        if (!response.ok) throw new Error('Failed to fetch');
        
        const data = await response.json();
        setProducts(data.data.products);
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching best sellers:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBestSellers();
    
    // Refresh every 5 minutes (optional)
    const interval = setInterval(fetchBestSellers, refreshInterval);
    
    return () => clearInterval(interval);
  }, [limit, refreshInterval]);

  return { products, loading, error };
}

// Usage in component
function BestSellers() {
  const { products, loading, error } = useBestSellers(5);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {products.map(product => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
```

---

## Notes

- ✅ No authentication required
- ✅ Real-time calculation based on actual sales
- ✅ Automatically sorted by sales count
- ✅ Only active and in-stock products
- ✅ Default limit is 5 products
- ✅ Updates automatically when orders are placed

---

## Summary

**Endpoint:** `GET /api/products/bestsellers?limit=5`

**Response:** Top 5 products sorted by actual sales (`sold` field)

**Authentication:** None required

**Perfect for:** Homepage sections, featured products, trending items

---

**Last Updated:** October 16, 2025  
**Version:** 1.0.0  
**Status:** ✅ Production Ready


