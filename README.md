# Pradeep Tech Verse – E-Commerce Website

Modern, responsive e-commerce store for **IoT boards, sensors, electronics & project kits**.

**Stack (v1 – low cost, easy maintain):**
- Frontend: HTML5, CSS3, JavaScript
- Hosting: GitHub Pages
- Database: Google Sheets
- Backend: Google Apps Script
- Storage: Google Drive
- Auth: Email OTP (+ Google Sign-In ready)
- Cart: LocalStorage
- Payment: Demo mode (Razorpay-ready architecture)

---

## Quick Start (Demo Mode – No backend required)

1. Open `index.html` in a browser (or use any static server).
2. Demo products, cart, checkout, track order, and admin all work offline via LocalStorage + demo data.
3. **Admin login:** `/admin/login.html` → username `admin` / password `admin123`
4. **Customer OTP (demo):** use `123456`

When you are ready for production, follow the setup below and set `DEMO_MODE = false` in `assets/js/config.js`.

---

## Full Setup Guide

### 1. Create Google Sheets Database

1. Go to [Google Sheets](https://sheets.google.com) → New spreadsheet.
2. Name it `Pradeep-Tech-Verse-DB`.
3. Create these worksheets (tabs) with **exact header row**:

**Products**
```
product_id | sku | name | category | brand | short_description | description | original_price | selling_price | stock | minimum_stock | image_url | gallery_urls | specifications | box_contents | warranty | guide_url | youtube_url | featured | best_seller | new_arrival | status | created_at | updated_at
```

**Orders**
```
order_id | customer_id | name | email | phone | products | quantity | subtotal | shipping | discount | total | payment_method | payment_id | payment_status | order_status | address | created_at | updated_at
```

**Users**
```
user_id | name | email | phone | address | email_verified | created_at | last_login
```

**OTP**
```
email | otp_hash | expiry | attempts | verified
```

**Categories**
```
category_id | name | image_url | status
```

**Coupons** (optional)
```
code | type | value | minimum_order | maximum_discount | expiry | usage_limit | status
```

4. Copy the Spreadsheet ID from the URL:  
   `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`

### 2. Create Google Drive Folders

Create folder structure:
```
Pradeep-Tech-Verse/
  ├── Products/
  ├── Categories/
  ├── Guides/
  └── Invoices/
```
Copy the folder ID of `Products` (from URL) for image uploads.

### 3. Set up Google Apps Script

1. Open the Spreadsheet → **Extensions → Apps Script**.
2. Delete default code and paste the contents of `gas/Code.gs`.
3. In Apps Script: **Project Settings → Script properties** add:
   - `SPREADSHEET_ID` = your sheet ID
   - `ADMIN_USERNAME` = your admin username
   - `ADMIN_PASSWORD` = strong password (never commit this)
4. Save the project.

### 4. Deploy Apps Script as Web App

1. **Deploy → New deployment**
2. Type: **Web app**
3. Execute as: **Me**
4. Who has access: **Anyone**
5. Deploy → Copy the **Web App URL**.

### 5. Connect Frontend

Open `assets/js/config.js` and set:
```js
APPS_SCRIPT_URL: "https://script.google.com/macros/s/XXXX/exec",
DEMO_MODE: false,  // after testing
```

### 6. Deploy to GitHub Pages

1. Create a new GitHub repository (e.g. `pradeep-tech-verse`).
2. Upload all files from this folder (or `git push`).
3. **Settings → Pages → Source:** Deploy from branch `main` / root.
4. Site will be live at `https://YOUR_USERNAME.github.io/pradeep-tech-verse/`.

### 7. Testing Checklist

| Feature              | How to test                                      |
|----------------------|--------------------------------------------------|
| Products             | Home & Products page load demo/real data         |
| Product details      | Click any product                                |
| Cart                 | Add / change qty / remove                        |
| Checkout             | Place demo order → Payment Success               |
| Track Order          | Use Order ID + email from success page           |
| Customer Login       | Login → OTP (demo: 123456) → Account             |
| Admin Login          | `/admin/login.html`                              |
| Add Product          | Admin → Add Product (persists when GAS connected)|
| Stock Update         | Admin → Inventory                                |
| Order Status         | Admin → Orders → change status → Track reflects  |

### 8. Preparing Razorpay Integration

1. Create Razorpay account → get **Key ID** and **Key Secret**.
2. Store **Key Secret** only in Apps Script Properties (never in frontend).
3. Implement in `Code.gs`:
   - `createPaymentOrder` → call Razorpay Orders API
   - `verifyPayment` → verify signature with secret
4. On frontend checkout: load Razorpay Checkout.js, open modal with order_id from backend, on success call `verifyPayment`.
5. On verified payment: save order, reduce stock, send email.

### 9. Security Notes

- Never put admin password, Google credentials, or Razorpay secret in frontend JS.
- OTP is hashed in Sheets; raw OTP only sent via email.
- Admin session expires (client-side check + backend verification recommended).
- Sanitize all inputs in Apps Script.
- Rate-limit OTP generation.

### 10. Future Upgrade Path

All data access goes through `assets/js/api.js`. To migrate to Firebase / Supabase / Node + MySQL:

1. Keep the same action names (`getProducts`, `createOrder`, …).
2. Replace the `request()` implementation to call the new backend.
3. No need to rewrite product cards, cart, or admin UI.

---

## Project Structure

```
pradeep-tech-verse/
├── index.html
├── products.html
├── product.html
├── cart.html
├── checkout.html
├── login.html
├── signup.html
├── verify-otp.html
├── account.html
├── orders.html
├── track-order.html
├── payment-success.html
├── payment-failed.html
├── about.html
├── contact.html
├── categories.html
├── shipping-policy.html
├── return-policy.html
├── privacy-policy.html
├── terms.html
├── admin/
│   ├── login.html
│   ├── dashboard.html
│   ├── products.html
│   ├── add-product.html
│   ├── orders.html
│   ├── inventory.html
│   ├── customers.html
│   ├── categories.html
│   └── settings.html
├── assets/
│   ├── css/
│   │   ├── style.css
│   │   └── admin.css
│   ├── js/
│   │   ├── config.js
│   │   ├── api.js
│   │   ├── cart.js
│   │   ├── auth.js
│   │   ├── utils.js
│   │   └── components.js
│   └── images/
├── gas/
│   └── Code.gs
└── README.md
```

---

## Demo Credentials

| Role     | Credentials                          |
|----------|--------------------------------------|
| Admin    | `admin` / `admin123`                 |
| Customer | Any email + OTP `123456` (demo mode) |

**Change admin password immediately when deploying Apps Script.**

---

Built for makers. **Build. Learn. Innovate.**  
© Pradeep Tech Verse
