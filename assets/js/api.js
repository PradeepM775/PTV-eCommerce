/**
 * Pradeep Tech Verse - API Layer
 * All data access goes through this module.
 * Frontend never talks directly to Google Sheets structure.
 * Easy to swap backend later (Firebase, Supabase, Node, etc.)
 */

const API = {
    /**
     * Generic request helper
     */
    async request(action, data = {}, method = "POST") {
        const url = (CONFIG.APPS_SCRIPT_URL || "").trim();
        const urlMissing = !url || url.includes("YOUR_") || !url.startsWith("http");

        // No real backend configured → local/demo data
        if (urlMissing) {
            return this._demoHandler(action, data);
        }

        // DEMO_MODE true but URL is set → still try live; on failure fall back to local
        try {
            // text/plain avoids CORS preflight issues with Google Apps Script
            const res = await fetch(url, {
                method: "POST",
                redirect: "follow",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify({ action, ...data })
            });

            const text = await res.text();
            let json;
            try {
                json = JSON.parse(text);
            } catch (parseErr) {
                console.error("Apps Script non-JSON response:", text.slice(0, 200));
                throw new Error("Apps Script returned invalid JSON. Redeploy Web App (Anyone access).");
            }
            return json;
        } catch (err) {
            console.error("API Error:", err);
            if (CONFIG.DEMO_MODE) {
                console.warn("Falling back to local/demo data");
                return this._demoHandler(action, data);
            }
            return {
                success: false,
                message: "Network error: " + (err.message || "Check Apps Script URL & deployment"),
                data: null
            };
        }
    },

    // ========== PRODUCTS ==========
    async getProducts(filters = {}) {
        return this.request("getProducts", filters);
    },

    async getProductById(productId) {
        return this.request("getProductById", { product_id: productId });
    },

    async getFeaturedProducts() {
        return this.request("getProducts", { featured: true });
    },

    async getBestSellers() {
        return this.request("getProducts", { best_seller: true });
    },

    async getNewArrivals() {
        return this.request("getProducts", { new_arrival: true });
    },

    // ========== CATEGORIES ==========
    async getCategories() {
        return this.request("getCategories");
    },

    // ========== AUTH / OTP ==========
    async generateOTP(email) {
        return this.request("generateOTP", { email });
    },

    async verifyOTP(email, otp) {
        return this.request("verifyOTP", { email, otp });
    },

    async createUser(userData) {
        return this.request("createUser", userData);
    },

    async getUser(email) {
        return this.request("getUser", { email });
    },

    async updateUser(userData) {
        return this.request("updateUser", userData);
    },

    // ========== ORDERS ==========
    async createOrder(orderData) {
        return this.request("createOrder", orderData);
    },

    async getOrderStatus(orderId, emailOrPhone) {
        return this.request("getOrderStatus", { order_id: orderId, email_or_phone: emailOrPhone });
    },

    async getUserOrders(email) {
        return this.request("getUserOrders", { email });
    },

    // ========== ADMIN ==========
    async adminLogin(username, password) {
        return this.request("adminLogin", { username, password });
    },

    async adminGetDashboard() {
        return this.request("adminGetDashboard");
    },

    async adminGetProducts() {
        return this.request("adminGetProducts");
    },

    async adminAddProduct(product) {
        return this.request("addProduct", product);
    },

    async adminUpdateProduct(product) {
        return this.request("updateProduct", product);
    },

    async adminDeleteProduct(productId) {
        return this.request("deleteProduct", { product_id: productId });
    },

    async adminUpdateStock(productId, quantity) {
        return this.request("updateStock", { product_id: productId, stock: quantity });
    },

    /**
     * Upload product image (base64) → Google Drive via Apps Script
     * @param {{filename:string, mimeType:string, base64Data:string}} payload
     */
    async uploadImage(payload) {
        return this.request("uploadImage", payload);
    },

    async adminGetOrders() {
        return this.request("getOrders");
    },

    async adminUpdateOrderStatus(orderId, status) {
        return this.request("updateOrderStatus", { order_id: orderId, order_status: status });
    },

    async adminGetCustomers() {
        return this.request("getCustomers");
    },

    async adminGetCategories() {
        return this.request("getCategories");
    },

    async adminAddCategory(category) {
        return this.request("addCategory", category);
    },

    async adminUpdateCategory(category) {
        return this.request("updateCategory", category);
    },

    async adminDeleteCategory(categoryId) {
        return this.request("deleteCategory", { category_id: categoryId });
    },

    // ========== PAYMENT PLACEHOLDERS (Razorpay ready) ==========
    async createPaymentOrder(amount, orderId) {
        // In production: call backend to create Razorpay order
        return this.request("createPaymentOrder", { amount, order_id: orderId });
    },

    async verifyPayment(paymentData) {
        return this.request("verifyPayment", paymentData);
    },

    // ========== DEMO HANDLER ==========
    _demoHandler(action, data) {
        // Simulate network delay
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(this._demoLogic(action, data));
            }, 300 + Math.random() * 400);
        });
    },

    _demoLogic(action, data) {
        switch (action) {
            case "getProducts": {
                let products = this._localProducts();
                if (!data.include_inactive) products = products.filter(p => p.status !== "inactive");
                if (data.featured) products = products.filter(p => p.featured);
                if (data.best_seller) products = products.filter(p => p.best_seller);
                if (data.new_arrival) products = products.filter(p => p.new_arrival);
                if (data.category) products = products.filter(p => p.category === data.category);
                if (data.in_stock) products = products.filter(p => p.stock > 0);
                if (data.search) {
                    const q = data.search.toLowerCase();
                    products = products.filter(p =>
                        (p.name || "").toLowerCase().includes(q) ||
                        (p.category || "").toLowerCase().includes(q) ||
                        (p.brand || "").toLowerCase().includes(q)
                    );
                }
                return { success: true, message: "OK", data: products };
            }
            case "getProductById": {
                const p = this._localProducts().find(x => x.product_id === data.product_id);
                return p
                    ? { success: true, message: "OK", data: p }
                    : { success: false, message: "Product not found", data: null };
            }
            case "getCategories":
                return { success: true, message: "OK", data: DEMO_CATEGORIES };

            case "generateOTP":
                // In real mode Apps Script generates & emails. Here we just acknowledge.
                console.log("[DEMO] OTP would be sent to", data.email, "→ Use 123456");
                return { success: true, message: "OTP sent to your email (Demo: use 123456)", data: { expires_in: 300 } };

            case "verifyOTP":
                if (data.otp === "123456") {
                    return { success: true, message: "OTP verified", data: { verified: true } };
                }
                return { success: false, message: "Invalid OTP. Try 123456 in demo mode.", data: null };

            case "createUser":
                return {
                    success: true,
                    message: "Account created",
                    data: {
                        user_id: "USR-" + Date.now(),
                        name: data.name,
                        email: data.email,
                        phone: data.phone || "",
                        email_verified: true
                    }
                };

            case "getUser":
                // Return mock user if exists in localStorage
                const stored = localStorage.getItem("ptv_user");
                if (stored) {
                    const u = JSON.parse(stored);
                    if (u.email === data.email) return { success: true, message: "OK", data: u };
                }
                return { success: false, message: "User not found", data: null };

            case "createOrder": {
                const orderId = "PTV-" + new Date().getFullYear() + "-" + String(Math.floor(Math.random() * 90000) + 10000);
                const order = {
                    order_id: orderId,
                    ...data,
                    order_status: "Confirmed",
                    payment_status: data.payment_method === "cod" ? "Pending" : "Paid",
                    created_at: new Date().toISOString()
                };
                // Store in localStorage for demo tracking
                const orders = JSON.parse(localStorage.getItem("ptv_demo_orders") || "[]");
                orders.push(order);
                localStorage.setItem("ptv_demo_orders", JSON.stringify(orders));
                return { success: true, message: "Order placed successfully", data: order };
            }

            case "getOrderStatus": {
                const orders = JSON.parse(localStorage.getItem("ptv_demo_orders") || "[]");
                const order = orders.find(o =>
                    o.order_id === data.order_id &&
                    (o.email === data.email_or_phone || o.phone === data.email_or_phone)
                );
                return order
                    ? { success: true, message: "OK", data: order }
                    : { success: false, message: "Order not found", data: null };
            }

            case "getUserOrders": {
                const orders = JSON.parse(localStorage.getItem("ptv_demo_orders") || "[]");
                const userOrders = orders.filter(o => o.email === data.email);
                return { success: true, message: "OK", data: userOrders };
            }

            case "adminLogin":
                // Demo credentials – NEVER hardcode real ones
                if (data.username === "admin" && data.password === "admin123") {
                    return {
                        success: true,
                        message: "Login successful",
                        data: { token: "demo-admin-token-" + Date.now(), expires: Date.now() + 3600000 }
                    };
                }
                return { success: false, message: "Invalid credentials", data: null };

            case "adminGetDashboard": {
                const prods = this._localProducts();
                return {
                    success: true,
                    message: "OK",
                    data: {
                        total_products: prods.length,
                        total_stock: prods.reduce((s, p) => s + (Number(p.stock) || 0), 0),
                        low_stock: prods.filter(p => p.stock > 0 && p.stock <= (p.minimum_stock || 5)).length,
                        out_of_stock: prods.filter(p => p.stock <= 0).length,
                        total_orders: (JSON.parse(localStorage.getItem("ptv_demo_orders") || "[]")).length,
                        pending_orders: 0,
                        delivered_orders: 0,
                        total_sales: 0,
                        today_orders: 0
                    }
                };
            }

            case "adminGetProducts":
                return { success: true, message: "OK", data: this._localProducts() };

            case "addProduct": {
                const list = this._localProducts();
                if (list.some(p => p.product_id === data.product_id)) {
                    return { success: false, message: "Product ID already exists", data: null };
                }
                const product = {
                    ...data,
                    stock: Number(data.stock) || 0,
                    original_price: Number(data.original_price) || 0,
                    selling_price: Number(data.selling_price) || 0,
                    minimum_stock: Number(data.minimum_stock) || 5,
                    status: data.status || "active",
                    created_at: new Date().toISOString().slice(0, 10),
                    updated_at: new Date().toISOString()
                };
                list.push(product);
                this._saveLocalProducts(list);
                return { success: true, message: "Product added successfully", data: product };
            }

            case "updateProduct": {
                const list = this._localProducts();
                const idx = list.findIndex(p => p.product_id === data.product_id);
                if (idx < 0) return { success: false, message: "Product not found", data: null };
                list[idx] = { ...list[idx], ...data, updated_at: new Date().toISOString() };
                this._saveLocalProducts(list);
                return { success: true, message: "Product updated", data: list[idx] };
            }

            case "deleteProduct": {
                let list = this._localProducts();
                const before = list.length;
                list = list.filter(p => p.product_id !== data.product_id);
                if (list.length === before) return { success: false, message: "Product not found", data: null };
                this._saveLocalProducts(list);
                return { success: true, message: "Product deleted", data: null };
            }

            case "updateStock": {
                const list = this._localProducts();
                const idx = list.findIndex(p => p.product_id === data.product_id);
                if (idx < 0) return { success: false, message: "Product not found", data: null };
                list[idx].stock = Math.max(0, Number(data.stock) || 0);
                list[idx].updated_at = new Date().toISOString();
                this._saveLocalProducts(list);
                return { success: true, message: "Stock updated", data: list[idx] };
            }

            case "uploadImage": {
                // Local/demo: store as data URL (for production, Apps Script uploads to Google Drive)
                const url = data.base64Data && String(data.base64Data).startsWith("data:")
                    ? data.base64Data
                    : (data.base64Data ? "data:" + (data.mimeType || "image/jpeg") + ";base64," + data.base64Data : "");
                if (!url) return { success: false, message: "No image data", data: null };
                return { success: true, message: "Image ready (local). Connect Apps Script for Google Drive storage.", data: { url, file_id: "local" } };
            }

            case "getOrders":
                return { success: true, message: "OK", data: JSON.parse(localStorage.getItem("ptv_demo_orders") || "[]") };

            case "updateOrderStatus": {
                const orders = JSON.parse(localStorage.getItem("ptv_demo_orders") || "[]");
                const idx = orders.findIndex(o => o.order_id === data.order_id);
                if (idx >= 0) {
                    orders[idx].order_status = data.order_status;
                    localStorage.setItem("ptv_demo_orders", JSON.stringify(orders));
                    return { success: true, message: "Status updated", data: orders[idx] };
                }
                return { success: false, message: "Order not found", data: null };
            }

            case "getCustomers":
                return { success: true, message: "OK", data: [] };

            case "createPaymentOrder":
                return {
                    success: true,
                    message: "Demo payment order created",
                    data: { razorpay_order_id: "order_demo_" + Date.now(), amount: data.amount }
                };

            case "verifyPayment":
                return { success: true, message: "Payment verified (demo)", data: { verified: true } };

            default:
                return { success: false, message: "Unknown action: " + action, data: null };
        }
    },

    /** Local product store (used until Google Sheets is connected) */
    _localProducts() {
        try {
            const raw = localStorage.getItem("ptv_products");
            if (raw) return JSON.parse(raw);
        } catch (e) {}
        // Seed once from DEMO_PRODUCTS
        const seed = JSON.parse(JSON.stringify(DEMO_PRODUCTS));
        localStorage.setItem("ptv_products", JSON.stringify(seed));
        return seed;
    },

    _saveLocalProducts(list) {
        localStorage.setItem("ptv_products", JSON.stringify(list));
    }
};
