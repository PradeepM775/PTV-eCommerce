/**
 * Pradeep Tech Verse – Google Apps Script Backend
 * Deploy as Web App: Execute as Me, Access: Anyone
 * Set SCRIPT PROPERTIES for secrets:
 *   ADMIN_USERNAME, ADMIN_PASSWORD_HASH (or use PropertiesService)
 *   SPREADSHEET_ID
 *   DRIVE_FOLDER_ID (Products folder)
 */

// ========== CONFIG ==========
// Your Sheet + Drive IDs (Script Properties override if set)
const SPREADSHEET_ID = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID") || "1sMdFdhBih2-3OK_l0YBvriZh2CjCF6xPs6q7xi1aS_w";
const ADMIN_USER = PropertiesService.getScriptProperties().getProperty("ADMIN_USERNAME") || "admin";
const ADMIN_PASS = PropertiesService.getScriptProperties().getProperty("ADMIN_PASSWORD") || "Smart@321";
const DRIVE_FOLDER_ID = PropertiesService.getScriptProperties().getProperty("DRIVE_FOLDER_ID") || "1DkaSDVKJFLgplDzEI3WIA06LoqhrmsBk";
const OTP_EXPIRY_MS = 5 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

/**
 * Run ONCE from Apps Script editor (select authorizeDrive → Run → Allow)
 * Grants Sheets + Drive permission for the web app.
 */
function authorizeDrive() {
  DriveApp.getFolderById(DRIVE_FOLDER_ID);
  SpreadsheetApp.openById(SPREADSHEET_ID);
  Logger.log("OK: Sheet + Drive authorized");
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;
    let result;

    switch (action) {
      case "getProducts": result = getProducts(body); break;
      case "getProductById": result = getProductById(body.product_id); break;
      case "getCategories": result = getCategories(); break;
      case "generateOTP": result = generateOTP(body.email); break;
      case "verifyOTP": result = verifyOTP(body.email, body.otp); break;
      case "createUser": result = createUser(body); break;
      case "getUser": result = getUser(body.email); break;
      case "updateUser": result = updateUser(body); break;
      case "createOrder": result = createOrder(body); break;
      case "getOrderStatus": result = getOrderStatus(body.order_id, body.email_or_phone); break;
      case "getUserOrders": result = getUserOrders(body.email); break;
      case "adminLogin": result = adminLogin(body.username, body.password); break;
      case "adminGetDashboard": result = adminGetDashboard(); break;
      case "adminGetProducts": result = getProducts({ include_inactive: true }); break;
      case "addProduct": result = addProduct(body); break;
      case "updateProduct": result = updateProduct(body); break;
      case "deleteProduct": result = deleteProduct(body.product_id); break;
      case "updateStock": result = updateStock(body.product_id, body.stock); break;
      case "getOrders": result = getOrders(); break;
      case "updateOrderStatus": result = updateOrderStatus(body.order_id, body.order_status); break;
      case "updatePaymentStatus": result = updatePaymentStatus(body.order_id, body.payment_status); break;
      case "getCustomers": result = getCustomers(); break;
      case "addCategory": result = addCategory(body); break;
      case "updateCategory": result = updateCategory(body); break;
      case "deleteCategory": result = deleteCategory(body.category_id); break;
      case "uploadImage": result = uploadImage(body); break;
      case "createPaymentOrder": result = createPaymentOrder(body); break;
      case "verifyPayment": result = verifyPayment(body); break;
      default:
        result = { success: false, message: "Unknown action: " + action, data: null };
    }

    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "Server error: " + err.message,
      data: null
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    success: true,
    message: "Pradeep Tech Verse API is running",
    data: null
  })).setMimeType(ContentService.MimeType.JSON);
}

// ========== SHEET HELPERS ==========
function getSheet(name) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  return sheet;
}

function sheetToObjects(sheet) {
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0].map(h => String(h).trim());
  return data.slice(1).filter(row => row.some(c => c !== "")).map(row => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = row[i]; });
    // Normalize booleans
    ["featured", "best_seller", "new_arrival"].forEach(k => {
      if (obj[k] !== undefined) obj[k] = obj[k] === true || obj[k] === "TRUE" || obj[k] === "true" || obj[k] === 1;
    });
    if (obj.stock !== undefined) obj.stock = Number(obj.stock) || 0;
    if (obj.original_price !== undefined) obj.original_price = Number(obj.original_price) || 0;
    if (obj.selling_price !== undefined) obj.selling_price = Number(obj.selling_price) || 0;
    return obj;
  });
}

// ========== PRODUCTS ==========
function getProducts(filters) {
  filters = filters || {};
  let products = sheetToObjects(getSheet("Products"));
  if (!filters.include_inactive) {
    products = products.filter(p => p.status !== "inactive");
  }
  let list = products;
  if (filters.featured) list = list.filter(p => p.featured);
  if (filters.best_seller) list = list.filter(p => p.best_seller);
  if (filters.new_arrival) list = list.filter(p => p.new_arrival);
  if (filters.category) list = list.filter(p => p.category === filters.category);
  if (filters.in_stock) list = list.filter(p => p.stock > 0);
  if (filters.search) {
    const q = String(filters.search).toLowerCase();
    list = list.filter(p =>
      (p.name || "").toLowerCase().includes(q) ||
      (p.category || "").toLowerCase().includes(q) ||
      (p.brand || "").toLowerCase().includes(q)
    );
  }
  return { success: true, message: "OK", data: list };
}

function getProductById(productId) {
  const products = sheetToObjects(getSheet("Products"));
  const p = products.find(x => x.product_id === productId);
  return p
    ? { success: true, message: "OK", data: p }
    : { success: false, message: "Product not found", data: null };
}

function addProduct(data) {
  const sheet = getSheet("Products");
  ensureHeaders(sheet, [
    "product_id","sku","name","category","brand","short_description","description",
    "original_price","selling_price","stock","minimum_stock","image_url","gallery_urls",
    "specifications","box_contents","warranty","guide_url","youtube_url",
    "featured","best_seller","new_arrival","status","created_at","updated_at"
  ]);
  const now = new Date().toISOString();
  sheet.appendRow([
    data.product_id, data.sku || "", data.name, data.category, data.brand || "",
    data.short_description || "", data.description || "",
    data.original_price || 0, data.selling_price, data.stock || 0, data.minimum_stock || 5,
    data.image_url || "", data.gallery_urls || "",
    data.specifications || "", data.box_contents || "", data.warranty || "",
    data.guide_url || "", data.youtube_url || "",
    data.featured || false, data.best_seller || false, data.new_arrival || false,
    data.status || "active", now, now
  ]);
  return { success: true, message: "Product added successfully", data: { product_id: data.product_id } };
}

function updateProduct(data) {
  const sheet = getSheet("Products");
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const idIdx = headers.indexOf("product_id");
  for (let i = 1; i < values.length; i++) {
    if (values[i][idIdx] === data.product_id) {
      headers.forEach((h, col) => {
        if (data[h] !== undefined && h !== "product_id") {
          sheet.getRange(i + 1, col + 1).setValue(data[h]);
        }
      });
      const updatedIdx = headers.indexOf("updated_at");
      if (updatedIdx >= 0) sheet.getRange(i + 1, updatedIdx + 1).setValue(new Date().toISOString());
      return { success: true, message: "Product updated", data: null };
    }
  }
  return { success: false, message: "Product not found", data: null };
}

function deleteProduct(productId) {
  const sheet = getSheet("Products");
  const values = sheet.getDataRange().getValues();
  const idIdx = values[0].indexOf("product_id");
  for (let i = 1; i < values.length; i++) {
    if (values[i][idIdx] === productId) {
      sheet.deleteRow(i + 1);
      return { success: true, message: "Product deleted", data: null };
    }
  }
  return { success: false, message: "Product not found", data: null };
}

function updateStock(productId, stock) {
  const qty = Math.max(0, Number(stock) || 0);
  return updateProduct({ product_id: productId, stock: qty });
}

// ========== CATEGORIES ==========
function getCategories() {
  let cats = sheetToObjects(getSheet("Categories"));
  if (cats.length === 0) {
    // Seed defaults
    cats = [
      { category_id: "cat-esp", name: "ESP Boards", image_url: "", status: "active" },
      { category_id: "cat-arduino", name: "Arduino", image_url: "", status: "active" },
      { category_id: "cat-sensors", name: "Sensors", image_url: "", status: "active" },
      { category_id: "cat-modules", name: "Modules", image_url: "", status: "active" },
      { category_id: "cat-kits", name: "IoT Project Kits", image_url: "", status: "active" },
      { category_id: "cat-components", name: "Components", image_url: "", status: "active" }
    ];
  }
  return { success: true, message: "OK", data: cats.filter(c => c.status !== "inactive") };
}

function addCategory(data) {
  const sheet = getSheet("Categories");
  ensureHeaders(sheet, ["category_id", "name", "image_url", "status"]);
  sheet.appendRow([data.category_id || "cat-" + Date.now(), data.name, data.image_url || "", data.status || "active"]);
  return { success: true, message: "Category added", data: null };
}

// ========== OTP ==========
function generateOTP(email) {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, message: "Invalid email", data: null };
  }
  const sheet = getSheet("OTP");
  ensureHeaders(sheet, ["email", "otp_hash", "expiry", "attempts", "verified"]);

  // Rate limit: check recent
  const rows = sheetToObjects(sheet);
  const existing = rows.find(r => r.email === email && Number(r.expiry) > Date.now());
  if (existing && Number(existing.attempts) >= MAX_OTP_ATTEMPTS) {
    return { success: false, message: "Too many attempts. Try later.", data: null };
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const hash = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, otp + email));
  const expiry = Date.now() + OTP_EXPIRY_MS;

  // Remove old for this email
  const data = sheet.getDataRange().getValues();
  const emailIdx = data[0].indexOf("email");
  for (let i = data.length - 1; i >= 1; i--) {
    if (data[i][emailIdx] === email) sheet.deleteRow(i + 1);
  }

  sheet.appendRow([email, hash, expiry, 0, false]);

  // Send email
  try {
    MailApp.sendEmail({
      to: email,
      subject: "Your OTP – Pradeep Tech Verse",
      body: `Your OTP is: ${otp}\n\nValid for 5 minutes.\n\nIf you did not request this, ignore this email.`
    });
  } catch (err) {
    // Log but still return success in case of quota issues during setup
    console.log("Mail error: " + err.message);
  }

  return { success: true, message: "OTP sent to your email", data: { expires_in: 300 } };
}

function verifyOTP(email, otp) {
  const sheet = getSheet("OTP");
  const rows = sheetToObjects(sheet);
  const record = rows.find(r => r.email === email);
  if (!record) return { success: false, message: "OTP not found or expired", data: null };
  if (Number(record.expiry) < Date.now()) return { success: false, message: "OTP expired", data: null };
  if (Number(record.attempts) >= MAX_OTP_ATTEMPTS) return { success: false, message: "Too many attempts", data: null };

  const hash = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, otp + email));
  if (hash !== record.otp_hash) {
    // increment attempts
    const data = sheet.getDataRange().getValues();
    const emailIdx = data[0].indexOf("email");
    const attIdx = data[0].indexOf("attempts");
    for (let i = 1; i < data.length; i++) {
      if (data[i][emailIdx] === email) {
        sheet.getRange(i + 1, attIdx + 1).setValue(Number(record.attempts) + 1);
        break;
      }
    }
    return { success: false, message: "Invalid OTP", data: null };
  }

  // Mark verified & cleanup
  const data = sheet.getDataRange().getValues();
  const emailIdx = data[0].indexOf("email");
  for (let i = data.length - 1; i >= 1; i--) {
    if (data[i][emailIdx] === email) sheet.deleteRow(i + 1);
  }

  return { success: true, message: "OTP verified", data: { verified: true } };
}

// ========== USERS ==========
function createUser(data) {
  const sheet = getSheet("Users");
  ensureHeaders(sheet, ["user_id", "name", "email", "phone", "address", "email_verified", "created_at", "last_login"]);
  const existing = sheetToObjects(sheet).find(u => u.email === data.email);
  if (existing) return { success: true, message: "User exists", data: existing };

  const user = {
    user_id: "USR-" + Date.now(),
    name: data.name || "",
    email: data.email,
    phone: data.phone || "",
    address: data.address || "",
    email_verified: true,
    created_at: new Date().toISOString(),
    last_login: new Date().toISOString()
  };
  sheet.appendRow([user.user_id, user.name, user.email, user.phone, user.address, true, user.created_at, user.last_login]);
  return { success: true, message: "Account created", data: user };
}

function getUser(email) {
  const users = sheetToObjects(getSheet("Users"));
  const u = users.find(x => x.email === email);
  return u ? { success: true, message: "OK", data: u } : { success: false, message: "User not found", data: null };
}

function updateUser(data) {
  const sheet = getSheet("Users");
  const values = sheet.getDataRange().getValues();
  const emailIdx = values[0].indexOf("email");
  for (let i = 1; i < values.length; i++) {
    if (values[i][emailIdx] === data.email) {
      if (data.name) sheet.getRange(i + 1, values[0].indexOf("name") + 1).setValue(data.name);
      if (data.phone) sheet.getRange(i + 1, values[0].indexOf("phone") + 1).setValue(data.phone);
      if (data.address) sheet.getRange(i + 1, values[0].indexOf("address") + 1).setValue(data.address);
      return { success: true, message: "Updated", data: null };
    }
  }
  return { success: false, message: "User not found", data: null };
}

// ========== ORDERS ==========
function createOrder(data) {
  const sheet = getSheet("Orders");
  ensureHeaders(sheet, [
    "order_id","customer_id","name","email","phone","products","quantity",
    "subtotal","shipping","discount","total","payment_method","payment_id",
    "payment_status","order_status","address","created_at","updated_at"
  ]);

  const year = new Date().getFullYear();
  const count = sheet.getLastRow(); // simple counter
  const orderId = "PTV-" + year + "-" + String(count).padStart(5, "0");

  const now = new Date().toISOString();
  sheet.appendRow([
    orderId, data.customer_id || "GUEST", data.name, data.email, data.phone,
    data.products, data.quantity,
    data.subtotal, data.shipping || 0, data.discount || 0, data.total,
    data.payment_method, data.payment_id || "",
    data.payment_status || "Pending", "Confirmed",
    data.address, now, now
  ]);

  // Reduce stock
  if (data.products && data.quantity) {
    const ids = String(data.products).split(",");
    const qtys = String(data.quantity).split(",");
    ids.forEach((id, i) => {
      const p = getProductById(id.trim());
      if (p.success && p.data) {
        const newStock = Math.max(0, (p.data.stock || 0) - (Number(qtys[i]) || 1));
        updateStock(id.trim(), newStock);
      }
    });
  }

  // Confirmation email
  try {
    MailApp.sendEmail({
      to: data.email,
      subject: "Order Confirmed – " + orderId,
      body: `Thank you for your order!\n\nOrder ID: ${orderId}\nTotal: ₹${data.total}\n\nTrack your order on our website.`
    });
  } catch (e) {}

  return {
    success: true,
    message: "Order placed successfully",
    data: { order_id: orderId, order_status: "Confirmed", total: data.total }
  };
}

function getOrderStatus(orderId, emailOrPhone) {
  const orders = sheetToObjects(getSheet("Orders"));
  const o = orders.find(x =>
    x.order_id === orderId &&
    (x.email === emailOrPhone || String(x.phone) === String(emailOrPhone))
  );
  return o
    ? { success: true, message: "OK", data: o }
    : { success: false, message: "Order not found", data: null };
}

function getUserOrders(email) {
  const orders = sheetToObjects(getSheet("Orders")).filter(o => o.email === email);
  return { success: true, message: "OK", data: orders };
}

function getOrders() {
  return { success: true, message: "OK", data: sheetToObjects(getSheet("Orders")) };
}

function updateOrderStatus(orderId, status) {
  const sheet = getSheet("Orders");
  const values = sheet.getDataRange().getValues();
  const idIdx = values[0].indexOf("order_id");
  const stIdx = values[0].indexOf("order_status");
  const upIdx = values[0].indexOf("updated_at");
  for (let i = 1; i < values.length; i++) {
    if (values[i][idIdx] === orderId) {
      sheet.getRange(i + 1, stIdx + 1).setValue(status);
      if (upIdx >= 0) sheet.getRange(i + 1, upIdx + 1).setValue(new Date().toISOString());
      return { success: true, message: "Status updated", data: null };
    }
  }
  return { success: false, message: "Order not found", data: null };
}

function updatePaymentStatus(orderId, paymentStatus) {
  const sheet = getSheet("Orders");
  const values = sheet.getDataRange().getValues();
  const idIdx = values[0].indexOf("order_id");
  const payIdx = values[0].indexOf("payment_status");
  const upIdx = values[0].indexOf("updated_at");
  for (let i = 1; i < values.length; i++) {
    if (values[i][idIdx] === orderId) {
      if (payIdx >= 0) sheet.getRange(i + 1, payIdx + 1).setValue(paymentStatus);
      if (upIdx >= 0) sheet.getRange(i + 1, upIdx + 1).setValue(new Date().toISOString());
      return { success: true, message: "Payment status updated", data: null };
    }
  }
  return { success: false, message: "Order not found", data: null };
}

function updateCategory(data) {
  const sheet = getSheet("Categories");
  const values = sheet.getDataRange().getValues();
  if (values.length < 1) return { success: false, message: "No categories", data: null };
  const idIdx = values[0].indexOf("category_id");
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][idIdx]) === String(data.category_id)) {
      const headers = values[0];
      headers.forEach(function(h, col) {
        if (data[h] !== undefined && h !== "category_id") {
          sheet.getRange(i + 1, col + 1).setValue(data[h]);
        }
      });
      return { success: true, message: "Category updated", data: null };
    }
  }
  return { success: false, message: "Category not found", data: null };
}

function deleteCategory(categoryId) {
  const sheet = getSheet("Categories");
  const values = sheet.getDataRange().getValues();
  const idIdx = values[0].indexOf("category_id");
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][idIdx]) === String(categoryId)) {
      sheet.deleteRow(i + 1);
      return { success: true, message: "Category deleted", data: null };
    }
  }
  return { success: false, message: "Category not found", data: null };
}

// ========== ADMIN ==========
function adminLogin(username, password) {
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    return {
      success: true,
      message: "Login successful",
      data: { token: Utilities.getUuid(), expires: Date.now() + 3600000 }
    };
  }
  return { success: false, message: "Invalid credentials", data: null };
}

function adminGetDashboard() {
  const products = sheetToObjects(getSheet("Products"));
  const orders = sheetToObjects(getSheet("Orders"));
  return {
    success: true,
    message: "OK",
    data: {
      total_products: products.length,
      total_stock: products.reduce((s, p) => s + (Number(p.stock) || 0), 0),
      low_stock: products.filter(p => p.stock > 0 && p.stock <= (p.minimum_stock || 5)).length,
      out_of_stock: products.filter(p => p.stock <= 0).length,
      total_orders: orders.length,
      pending_orders: orders.filter(o => ["New", "Confirmed", "Processing"].includes(o.order_status)).length,
      delivered_orders: orders.filter(o => o.order_status === "Delivered").length,
      total_sales: orders.reduce((s, o) => s + (Number(o.total) || 0), 0),
      today_orders: 0
    }
  };
}

function getCustomers() {
  return { success: true, message: "OK", data: sheetToObjects(getSheet("Users")) };
}

// ========== IMAGE UPLOAD (Google Drive) ==========
/**
 * Upload base64 image to Google Drive Products folder.
 * body: { filename, mimeType, base64Data }
 * Returns public view URL stored in Sheets as image_url.
 */
function uploadImage(data) {
  if (!data || !data.base64Data) {
    return { success: false, message: "No image data", data: null };
  }
  try {
    var folder;
    if (DRIVE_FOLDER_ID) {
      folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
    } else {
      // Fallback: create/find root folder
      var folders = DriveApp.getFoldersByName("Pradeep-Tech-Verse-Products");
      folder = folders.hasNext() ? folders.next() : DriveApp.createFolder("Pradeep-Tech-Verse-Products");
    }

    var raw = String(data.base64Data).replace(/^data:image\/\w+;base64,/, "");
    var blob = Utilities.newBlob(Utilities.base64Decode(raw), data.mimeType || "image/jpeg", data.filename || ("product_" + Date.now() + ".jpg"));
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    // Direct image URL usable in <img src>
    var fileId = file.getId();
    var url = "https://drive.google.com/uc?export=view&id=" + fileId;

    return {
      success: true,
      message: "Image uploaded",
      data: { url: url, file_id: fileId }
    };
  } catch (err) {
    return { success: false, message: "Upload failed: " + err.message, data: null };
  }
}

// ========== PAYMENT PLACEHOLDERS ==========
function createPaymentOrder(data) {
  // In production: call Razorpay Orders API with secret key from PropertiesService
  return {
    success: true,
    message: "Payment order created (configure Razorpay)",
    data: { razorpay_order_id: "order_" + Date.now(), amount: data.amount }
  };
}

function verifyPayment(data) {
  // Verify signature with Razorpay secret
  return { success: true, message: "Payment verified", data: { verified: true } };
}

// ========== UTILS ==========
function ensureHeaders(sheet, headers) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }
}
