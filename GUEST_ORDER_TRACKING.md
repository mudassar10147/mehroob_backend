# 🔍 Guest Order Tracking - Track Orders Without Login

## Overview

Guest users can now track their orders without creating an account or logging in. They just need their **order number** and **email** or **phone number** used during checkout.

---

## 📍 Endpoint

### POST `/api/orders/track`

**Access:** Public (No authentication required)

---

## 📝 How It Works

1. User places order as guest (gets order number in response)
2. User provides **order number** + **email/phone** to track
3. System verifies the email/phone matches the order
4. Returns order details and status

---

## 🚀 Request

### URL
```
POST http://localhost:4000/api/orders/track
```

### Request Body

**Option 1: Track with Email**
```json
{
  "orderNumber": "ORD-20251016-12345",
  "email": "customer@example.com"
}
```

**Option 2: Track with Phone**
```json
{
  "orderNumber": "ORD-20251016-12345",
  "phone": "03001234567"
}
```

**Option 3: Track with Both (Either will work)**
```json
{
  "orderNumber": "ORD-20251016-12345",
  "email": "customer@example.com",
  "phone": "03001234567"
}
```

### Required Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `orderNumber` | string | ✅ Yes | Order number (e.g., ORD-20251016-12345) |
| `email` | string | ⚠️ Either | Email used during checkout |
| `phone` | string | ⚠️ Either | Phone used during checkout |

**Note:** You must provide at least one of `email` or `phone` for verification.

---

## ✅ Success Response (200 OK)

```json
{
  "success": true,
  "message": "Order found",
  "data": {
    "order": {
      "_id": "67123abc456def789012345",
      "orderNumber": "ORD-20251016-12345",
      "orderItems": [
        {
          "product": {
            "_id": "68ebad015349c8b6b11de173",
            "name": "Lavender Relief Facial Mask",
            "slug": "lavender-relief-facial-mask",
            "thumbnail": "https://example.com/image.jpg",
            "price": 500,
            "discountPrice": 450
          },
          "name": "Lavender Relief Facial Mask",
          "quantity": 1,
          "price": 450,
          "image": "https://example.com/image.jpg",
          "sku": "SKU-001"
        }
      ],
      "shippingAddress": {
        "fullName": "John Doe",
        "phone": "03001234567",
        "email": "customer@example.com",
        "address": "123 Main Street",
        "city": "Karachi",
        "state": "Sindh",
        "postalCode": "75500",
        "country": "Pakistan"
      },
      "paymentMethod": "COD",
      "paymentStatus": "pending",
      "itemsPrice": 450,
      "shippingPrice": 150,
      "taxPrice": 0,
      "totalPrice": 600,
      "orderStatus": "processing",
      "trackingNumber": null,
      "customerNotes": "Please call before delivery",
      "createdAt": "2025-10-16T10:30:00.000Z",
      "updatedAt": "2025-10-16T11:00:00.000Z",
      "paidAt": null,
      "deliveredAt": null,
      "cancelledAt": null
    }
  }
}
```

---

## ❌ Error Responses

### 1. Missing Order Number (400 Bad Request)
```json
{
  "success": false,
  "message": "Order number is required"
}
```

### 2. Missing Email/Phone (400 Bad Request)
```json
{
  "success": false,
  "message": "Email or phone number is required for verification"
}
```

### 3. Order Not Found (404 Not Found)
```json
{
  "success": false,
  "message": "Order not found. Please check your order number."
}
```

### 4. Verification Failed (403 Forbidden)
```json
{
  "success": false,
  "message": "Order verification failed. The email or phone number does not match our records."
}
```

---

## 🔐 Verification Logic

### Email Verification
- Case-insensitive comparison
- Checks against both `guestEmail` and `shippingAddress.email`

### Phone Verification  
- Normalizes phone numbers (removes spaces, dashes, parentheses)
- Flexible matching: `03001234567`, `0300-1234567`, `0300 123 4567` all match

### Examples

**✅ These will match:**
- Email: `User@Example.com` matches `user@example.com`
- Phone: `0300-123-4567` matches `03001234567`
- Phone: `0300 123 4567` matches `03001234567`

---

## 🎯 Order Status Values

| Status | Description |
|--------|-------------|
| `pending` | Order placed, awaiting confirmation |
| `processing` | Order confirmed, being prepared |
| `confirmed` | Order ready for shipment |
| `shipped` | Order dispatched for delivery |
| `delivered` | Order successfully delivered |
| `cancelled` | Order cancelled |

---

## 💡 Frontend Integration

### React Example

```jsx
import { useState } from 'react';

function OrderTracking() {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const trackOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:4000/api/orders/track', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderNumber,
          email,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setOrder(data.data.order);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to track order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="order-tracking">
      <h2>Track Your Order</h2>
      
      <form onSubmit={trackOrder}>
        <input
          type="text"
          placeholder="Order Number (e.g., ORD-20251016-12345)"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          required
        />
        
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        
        <button type="submit" disabled={loading}>
          {loading ? 'Tracking...' : 'Track Order'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {order && (
        <div className="order-details">
          <h3>Order #{order.orderNumber}</h3>
          <p className="status">Status: <strong>{order.orderStatus}</strong></p>
          <p>Total: PKR {order.totalPrice}</p>
          <p>Placed on: {new Date(order.createdAt).toLocaleDateString()}</p>
          
          <div className="items">
            <h4>Order Items:</h4>
            {order.orderItems.map((item, idx) => (
              <div key={idx} className="item">
                <img src={item.image} alt={item.name} />
                <p>{item.name}</p>
                <p>Qty: {item.quantity}</p>
                <p>PKR {item.price}</p>
              </div>
            ))}
          </div>

          <div className="shipping">
            <h4>Shipping Address:</h4>
            <p>{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.address}</p>
            <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
            <p>{order.shippingAddress.phone}</p>
          </div>
        </div>
      )}
    </div>
  );
}
```

### Using Fetch API

```javascript
async function trackOrder(orderNumber, email) {
  try {
    const response = await fetch('http://localhost:4000/api/orders/track', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        orderNumber,
        email,
      }),
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('Order found:', data.data.order);
      return data.data.order;
    } else {
      console.error('Error:', data.message);
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Failed to track order:', error);
    throw error;
  }
}

// Usage
trackOrder('ORD-20251016-12345', 'customer@example.com')
  .then(order => {
    console.log('Order Status:', order.orderStatus);
    console.log('Total:', order.totalPrice);
  });
```

### Using Axios

```javascript
import axios from 'axios';

const trackOrder = async (orderNumber, email) => {
  try {
    const response = await axios.post('http://localhost:4000/api/orders/track', {
      orderNumber,
      email,
    });
    
    return response.data.data.order;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
};
```

---

## 🧪 Testing

### Test with cURL

```bash
# Track with email
curl -X POST http://localhost:4000/api/orders/track \
  -H "Content-Type: application/json" \
  -d '{
    "orderNumber": "ORD-20251016-12345",
    "email": "customer@example.com"
  }'

# Track with phone
curl -X POST http://localhost:4000/api/orders/track \
  -H "Content-Type: application/json" \
  -d '{
    "orderNumber": "ORD-20251016-12345",
    "phone": "03001234567"
  }'
```

---

## 🎨 UX Recommendations

### 1. Order Confirmation Page
After placing order, show:
```
✅ Order Placed Successfully!
Order Number: ORD-20251016-12345

Save this order number to track your order.
We've also sent it to: customer@example.com
```

### 2. Track Order Page
Create a simple form:
- Order Number input
- Email OR Phone input
- "Track Order" button
- Display order status with visual indicators

### 3. Order Status Display
Use visual indicators:
```
⏳ Pending
🔄 Processing
✅ Confirmed
🚚 Shipped
📦 Delivered
❌ Cancelled
```

---

## 🔒 Security

- ✅ No authentication required (public endpoint)
- ✅ Requires verification (email or phone must match)
- ✅ Case-insensitive email matching
- ✅ Flexible phone number matching
- ✅ No sensitive user data exposed
- ✅ Rate limiting applied

---

## 📊 Response Data

The response includes:
- ✅ Order number and ID
- ✅ Order items with product details
- ✅ Shipping address
- ✅ Payment info (method, status)
- ✅ Pricing breakdown
- ✅ Order status
- ✅ Tracking number (if available)
- ✅ Timestamps
- ❌ Does NOT include: User account info

---

## 🚀 Workflow

### For Your Frontend

1. **After Order Placement**
   ```javascript
   // Save order number to show user
   const order = response.data.order;
   const orderNumber = order.orderNumber;
   
   // Display: "Your order number is: ORD-20251016-12345"
   ```

2. **Track Order Page**
   ```javascript
   // Let user enter order number + email/phone
   const trackResult = await trackOrder(orderNumber, email);
   
   // Show order status and details
   ```

3. **Email Order Number** (Future Enhancement)
   - Send order number via email after order placement
   - Include tracking link in email

---

## ✅ Summary

**Endpoint:** `POST /api/orders/track`

**Input:** Order number + Email/Phone

**Output:** Complete order details and status

**Use Case:** Guest users tracking their orders without login

**Security:** Verified by matching email/phone

---

**Updated:** October 16, 2025  
**Status:** ✅ Ready to Use  
**Authentication:** Not Required


