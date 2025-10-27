# ✅ Guest Order Viewing - Fixed!

## Problem Solved

Guest users were getting **401 Unauthorized** when trying to view their order details after placing an order.

## Solution

Updated `GET /api/orders/:id` to support **both authenticated and guest users**.

---

## 📍 How It Works Now

### For Guest Users (No Login)
**GET** `/api/orders/:id?email=EMAIL&phone=PHONE`

You need to provide email OR phone as query parameters for verification.

### For Logged-In Users
**GET** `/api/orders/:id` with Authorization header

No additional parameters needed.

---

## 🚀 Frontend Usage

### Option 1: After Order Placement (Guest)

```javascript
// After placing order, you get:
const orderResponse = await placeOrder(orderData);
const orderId = orderResponse.data.order._id;
const email = orderResponse.data.order.shippingAddress.email;

// View order immediately with email
const orderDetails = await fetch(
  `http://localhost:4000/api/orders/${orderId}?email=${encodeURIComponent(email)}`
);
```

### Option 2: View with Phone

```javascript
const orderId = "68f1028742bca0fc29b46610";
const phone = "03001234567";

const response = await fetch(
  `http://localhost:4000/api/orders/${orderId}?phone=${encodeURIComponent(phone)}`
);

const data = await response.json();
console.log(data.data.order);
```

### Option 3: View with Email

```javascript
const orderId = "68f1028742bca0fc29b46610";
const email = "customer@example.com";

const response = await fetch(
  `http://localhost:4000/api/orders/${orderId}?email=${encodeURIComponent(email)}`
);

const data = await response.json();
console.log(data.data.order);
```

### Option 4: Logged-In User

```javascript
const orderId = "68f1028742bca0fc29b46610";

const response = await fetch(
  `http://localhost:4000/api/orders/${orderId}`,
  {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  }
);

const data = await response.json();
console.log(data.data.order);
```

---

## 🔧 Complete React Example

```jsx
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';

function OrderDetails() {
  const { orderId } = useParams();
  const [searchParams] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      
      // Get email/phone from URL query params or localStorage
      const email = searchParams.get('email') || 
                    localStorage.getItem('orderEmail');
      const phone = searchParams.get('phone') || 
                    localStorage.getItem('orderPhone');
      
      // Build URL with query params
      let url = `http://localhost:4000/api/orders/${orderId}`;
      const params = new URLSearchParams();
      
      if (email) params.append('email', email);
      if (phone) params.append('phone', phone);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setOrder(data.data.order);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!order) return <div>Order not found</div>;

  return (
    <div className="order-details">
      <h2>Order #{order.orderNumber}</h2>
      <p className="status">Status: <strong>{order.orderStatus}</strong></p>
      
      <div className="items">
        {order.orderItems.map((item, idx) => (
          <div key={idx} className="item">
            <img src={item.image} alt={item.name} />
            <div>
              <h4>{item.name}</h4>
              <p>Quantity: {item.quantity}</p>
              <p>Price: PKR {item.price}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="pricing">
        <p>Subtotal: PKR {order.itemsPrice}</p>
        <p>Shipping: PKR {order.shippingPrice}</p>
        <p><strong>Total: PKR {order.totalPrice}</strong></p>
      </div>

      <div className="shipping">
        <h3>Shipping Address</h3>
        <p>{order.shippingAddress.fullName}</p>
        <p>{order.shippingAddress.address}</p>
        <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
        <p>{order.shippingAddress.phone}</p>
      </div>
    </div>
  );
}
```

---

## 📝 Workflow

### After Order Placement

```javascript
// 1. Place order (guest)
const orderResponse = await fetch('/api/orders', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(orderData)
});

const result = await orderResponse.json();

// 2. Save order details
const orderId = result.data.order._id;
const email = result.data.order.shippingAddress.email;

// Save to localStorage for later access
localStorage.setItem('lastOrderId', orderId);
localStorage.setItem('orderEmail', email);

// 3. Redirect to order details page
window.location.href = `/orders/${orderId}?email=${encodeURIComponent(email)}`;
```

---

## 🔐 Security

### Guest Access
- ✅ Requires email OR phone verification
- ✅ Email is case-insensitive
- ✅ Phone format is flexible (ignores spaces, dashes)

### Logged-In Access
- ✅ Requires valid JWT token
- ✅ User must own the order OR be admin

---

## 🧪 Testing

### Test Guest Access (cURL)

```bash
# With email
curl "http://localhost:4000/api/orders/68f1028742bca0fc29b46610?email=customer@example.com"

# With phone
curl "http://localhost:4000/api/orders/68f1028742bca0fc29b46610?phone=03001234567"

# With both (either will work)
curl "http://localhost:4000/api/orders/68f1028742bca0fc29b46610?email=customer@example.com&phone=03001234567"
```

### Test Logged-In Access (cURL)

```bash
curl "http://localhost:4000/api/orders/68f1028742bca0fc29b46610" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## ✅ What Changed

### 1. Added Optional Auth Middleware
`src/middleware/auth.js`
- New `optionalAuth` middleware
- Doesn't fail if no token
- Sets `req.user` only if valid token provided

### 2. Updated Order Route
`src/routes/order.js`
- Changed from `auth` to `optionalAuth`
- Allows both authenticated and guest access

### 3. Updated Controller
`src/controllers/orderController.js`
- Checks if `req.user` exists (authenticated)
- If yes: verify ownership
- If no: verify with email/phone from query params

---

## 📍 All Order Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/orders` | POST | ❌ No | Place order |
| `/api/orders/track` | POST | ❌ No | Track by order# + email/phone |
| `/api/orders/:id` | GET | ⚠️ Optional | View order (email/phone OR token) |
| `/api/orders/my-orders` | GET | ✅ Yes | User's order history |
| `/api/orders/:id/cancel` | PUT | ✅ Yes | Cancel order |

---

## ✅ Status

**Fixed!** Guest users can now view their orders by providing:
- Order ID + Email (query param)
- OR Order ID + Phone (query param)
- OR JWT Token (for logged-in users)

---

**Restart your backend and test!** 🚀


