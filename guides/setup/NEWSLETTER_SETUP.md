# Newsletter System Setup Guide

This guide will help you set up and use the newsletter subscription system for your startup.

## Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [API Endpoints](#api-endpoints)
- [Frontend Integration](#frontend-integration)
- [Admin Dashboard](#admin-dashboard)
- [Email Configuration](#email-configuration)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## Overview

The newsletter system allows you to:
- Collect email subscriptions from your website visitors
- Send verification emails to confirm subscriptions
- Manage subscriber preferences
- Send newsletters and updates
- Track subscription analytics
- Export subscriber data

## Quick Start

### 1. Start the Server

```bash
npm run dev
```

The server will start on `http://localhost:3000`

### 2. Test Basic Subscription

```bash
curl -X POST http://localhost:3000/api/newsletter/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "preferences": {
      "frequency": "weekly",
      "categories": ["startup-updates", "product-news"]
    }
  }'
```

### 3. Check Subscription Status

```bash
curl -X GET http://localhost:3000/api/newsletter/status/test@example.com
```

## API Endpoints

### Public Endpoints (No Authentication Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/newsletter/subscribe` | Subscribe to newsletter |
| GET | `/api/newsletter/verify/:token` | Verify email subscription |
| GET | `/api/newsletter/unsubscribe/:token` | Unsubscribe from newsletter |
| GET | `/api/newsletter/status/:email` | Check subscription status |
| PUT | `/api/newsletter/preferences/:email` | Update subscription preferences |
| POST | `/api/newsletter/resend-verification` | Resend verification email |

### Protected Endpoints (Authentication Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/newsletter/my-subscriptions` | Get user's subscriptions |

### Admin Endpoints (Admin Authentication Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/newsletter/admin/subscriptions` | Get all subscriptions |
| GET | `/api/newsletter/admin/stats` | Get subscription statistics |
| GET | `/api/newsletter/admin/export` | Export subscribers |
| DELETE | `/api/newsletter/admin/subscriptions/:id` | Delete subscription |
| POST | `/api/newsletter/admin/bulk-update` | Bulk operations |

## Frontend Integration

### 1. Subscription Form

Create a subscription form on your website:

```html
<form id="newsletter-form">
  <input type="email" id="email" placeholder="Enter your email" required>
  <input type="text" id="firstName" placeholder="First name">
  <input type="text" id="lastName" placeholder="Last name">
  
  <select id="frequency">
    <option value="weekly">Weekly</option>
    <option value="daily">Daily</option>
    <option value="monthly">Monthly</option>
  </select>
  
  <div class="categories">
    <label><input type="checkbox" value="startup-updates"> Startup Updates</label>
    <label><input type="checkbox" value="product-news"> Product News</label>
    <label><input type="checkbox" value="technology"> Technology</label>
  </div>
  
  <button type="submit">Subscribe</button>
</form>
```

```javascript
document.getElementById('newsletter-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = {
    email: document.getElementById('email').value,
    firstName: document.getElementById('firstName').value,
    lastName: document.getElementById('lastName').value,
    preferences: {
      frequency: document.getElementById('frequency').value,
      categories: Array.from(document.querySelectorAll('input[type="checkbox"]:checked'))
        .map(cb => cb.value)
    }
  };
  
  try {
    const response = await fetch('/api/newsletter/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData)
    });
    
    const result = await response.json();
    
    if (result.success) {
      alert('Successfully subscribed! Please check your email to verify your subscription.');
    } else {
      alert('Error: ' + result.message);
    }
  } catch (error) {
    alert('Error subscribing to newsletter');
  }
});
```

### 2. Preference Management Page

Create a page where users can manage their preferences:

```html
<div id="preferences-form">
  <h2>Newsletter Preferences</h2>
  <form id="update-preferences">
    <select id="frequency">
      <option value="weekly">Weekly</option>
      <option value="daily">Daily</option>
      <option value="monthly">Monthly</option>
    </select>
    
    <div class="categories">
      <label><input type="checkbox" value="startup-updates"> Startup Updates</label>
      <label><input type="checkbox" value="product-news"> Product News</label>
      <label><input type="checkbox" value="technology"> Technology</label>
    </div>
    
    <div class="notifications">
      <label><input type="checkbox" id="newPosts"> New Posts</label>
      <label><input type="checkbox" id="weeklyDigest"> Weekly Digest</label>
      <label><input type="checkbox" id="productUpdates"> Product Updates</label>
      <label><input type="checkbox" id="companyNews"> Company News</label>
    </div>
    
    <button type="submit">Update Preferences</button>
  </form>
</div>
```

```javascript
// Load current preferences
async function loadPreferences(email) {
  try {
    const response = await fetch(`/api/newsletter/status/${email}`);
    const result = await response.json();
    
    if (result.success) {
      const prefs = result.data.subscription.preferences;
      document.getElementById('frequency').value = prefs.frequency;
      
      prefs.categories.forEach(category => {
        const checkbox = document.querySelector(`input[value="${category}"]`);
        if (checkbox) checkbox.checked = true;
      });
      
      Object.keys(prefs.notifications).forEach(key => {
        document.getElementById(key).checked = prefs.notifications[key];
      });
    }
  } catch (error) {
    console.error('Error loading preferences:', error);
  }
}

// Update preferences
document.getElementById('update-preferences').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const preferences = {
    frequency: document.getElementById('frequency').value,
    categories: Array.from(document.querySelectorAll('input[type="checkbox"]:checked'))
      .map(cb => cb.value),
    notifications: {
      newPosts: document.getElementById('newPosts').checked,
      weeklyDigest: document.getElementById('weeklyDigest').checked,
      productUpdates: document.getElementById('productUpdates').checked,
      companyNews: document.getElementById('companyNews').checked
    }
  };
  
  try {
    const response = await fetch(`/api/newsletter/preferences/${email}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ preferences })
    });
    
    const result = await response.json();
    
    if (result.success) {
      alert('Preferences updated successfully!');
    } else {
      alert('Error: ' + result.message);
    }
  } catch (error) {
    alert('Error updating preferences');
  }
});
```

## Admin Dashboard

### 1. Get Admin Access

First, create an admin user:

```bash
npm run seed:admin
```

This creates an admin user with:
- Email: `admin@example.com`
- Password: `Admin123!@#`

### 2. Admin Dashboard Features

#### View All Subscriptions

```javascript
async function loadSubscriptions() {
  try {
    const response = await fetch('/api/newsletter/admin/subscriptions', {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });
    
    const result = await response.json();
    
    if (result.success) {
      displaySubscriptions(result.data.subscriptions);
    }
  } catch (error) {
    console.error('Error loading subscriptions:', error);
  }
}
```

#### Get Statistics

```javascript
async function loadStats() {
  try {
    const response = await fetch('/api/newsletter/admin/stats', {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });
    
    const result = await response.json();
    
    if (result.success) {
      displayStats(result.data);
    }
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}
```

#### Export Subscribers

```javascript
async function exportSubscribers(format = 'json') {
  try {
    const response = await fetch(`/api/newsletter/admin/export?format=${format}`, {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });
    
    if (format === 'csv') {
      const blob = new Blob([response.text()], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'subscribers.csv';
      a.click();
    } else {
      const result = await response.json();
      console.log('Subscribers:', result.data.subscriptions);
    }
  } catch (error) {
    console.error('Error exporting subscribers:', error);
  }
}
```

## Email Configuration

### 1. Environment Variables

Add these to your `.env` file:

```env
# Email Configuration
EMAIL_SERVICE=sendgrid
SENDGRID_API_KEY=your_sendgrid_api_key
FROM_EMAIL=noreply@yourstartup.com
FROM_NAME=Your Startup Name

# Client URL for email links
CLIENT_URL=http://localhost:3000
```

### 2. Email Service Integration

The system is designed to work with various email services. Update the `newsletterService.js` to implement actual email sending:

```javascript
// Example with SendGrid
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async sendVerificationEmail(subscription) {
  const msg = {
    to: subscription.email,
    from: process.env.FROM_EMAIL,
    subject: 'Verify Your Newsletter Subscription',
    html: `
      <h1>Welcome to Our Newsletter!</h1>
      <p>Hi ${subscription.firstName || 'there'},</p>
      <p>Please click the link below to verify your subscription:</p>
      <a href="${verificationUrl}">Verify Subscription</a>
      <p>If you didn't subscribe, you can ignore this email.</p>
    `
  };
  
  await sgMail.send(msg);
}
```

### 3. Email Templates

Create email templates for:
- Verification emails
- Welcome emails
- Newsletter content
- Unsubscribe confirmations

## Testing

### 1. Run Unit Tests

```bash
npm test -- --testPathPattern=NewsletterSubscription
```

### 2. Run Integration Tests

```bash
npm test -- --testPathPattern=newsletter.test
```

### 3. Test API Endpoints

```bash
# Test subscription
curl -X POST http://localhost:3000/api/newsletter/subscribe \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "firstName": "Test"}'

# Test verification (use token from database)
curl -X GET http://localhost:3000/api/newsletter/verify/your-token-here

# Test admin stats
curl -X GET http://localhost:3000/api/newsletter/admin/stats \
  -H "Authorization: Bearer your-admin-token"
```

## Deployment

### 1. Environment Setup

Ensure your production environment has:
- MongoDB database
- Email service configured
- Environment variables set
- SSL certificate for HTTPS

### 2. Database Migration

The newsletter system will automatically create the necessary collections and indexes.

### 3. Email Service Setup

Configure your email service provider:
- Set up domain authentication
- Configure webhooks for bounce/complaint handling
- Set up email templates

### 4. Monitoring

Set up monitoring for:
- Email delivery rates
- Bounce rates
- Subscription growth
- API performance

## Troubleshooting

### Common Issues

#### 1. Email Not Sending

**Problem:** Verification emails not being sent
**Solution:** 
- Check email service configuration
- Verify API keys
- Check email service logs

#### 2. Duplicate Subscriptions

**Problem:** Users getting "already subscribed" error
**Solution:**
- Check if email already exists in database
- Implement proper error handling in frontend

#### 3. Verification Token Expired

**Problem:** Verification links not working
**Solution:**
- Check token expiry time (24 hours default)
- Implement resend verification functionality

#### 4. Admin Access Issues

**Problem:** Cannot access admin endpoints
**Solution:**
- Verify admin user exists
- Check JWT token validity
- Ensure proper role assignment

### Debug Mode

Enable debug logging by setting:

```env
NODE_ENV=development
LOG_LEVEL=debug
```

### Database Queries

Check subscription data directly:

```javascript
// Get all subscriptions
db.newslettersubscriptions.find()

// Get active subscriptions
db.newslettersubscriptions.find({status: "subscribed", isActive: true})

// Get subscription stats
db.newslettersubscriptions.aggregate([
  {$group: {
    _id: null,
    total: {$sum: 1},
    active: {$sum: {$cond: [{$eq: ["$status", "subscribed"]}, 1, 0]}}
  }}
])
```

## Support

For technical support or questions about the newsletter system:

1. Check the API documentation: `docs/NEWSLETTER_API.md`
2. Review the test files for usage examples
3. Check the server logs for error details
4. Contact the development team

## Next Steps

1. **Customize Email Templates:** Create branded email templates
2. **Add Analytics:** Integrate with Google Analytics or similar
3. **Implement Segmentation:** Add advanced subscriber segmentation
4. **A/B Testing:** Test different email formats and content
5. **Automation:** Set up automated email campaigns
6. **Integration:** Connect with CRM or marketing tools

The newsletter system is now ready to help you build and engage with your startup's audience!
