/**
 * Shared Header & Footer components
 */
function renderHeader(activePage = "") {
    const user = Auth.getUser();
    return `
    <header class="site-header">
        <div class="container header-inner">
            <a href="index.html" class="logo">
                <span class="logo-icon">PT</span>
                <span>Pradeep Tech Verse</span>
            </a>
            <nav class="nav-desktop">
                <a href="index.html" class="${activePage === 'home' ? 'active' : ''}">Home</a>
                <a href="products.html" class="${activePage === 'products' ? 'active' : ''}">Products</a>
                <a href="categories.html" class="${activePage === 'categories' ? 'active' : ''}">Categories</a>
                <a href="products.html?category=IoT%20Project%20Kits">IoT Project Kits</a>
                <a href="track-order.html" class="${activePage === 'track' ? 'active' : ''}">Track Order</a>
                <a href="about.html" class="${activePage === 'about' ? 'active' : ''}">About</a>
                <a href="contact.html" class="${activePage === 'contact' ? 'active' : ''}">Contact</a>
            </nav>
            <div class="header-actions">
                <button class="icon-btn" aria-label="Search" onclick="toggleSearch()">🔍</button>
                <a href="${user ? 'account.html' : 'login.html'}" class="icon-btn" aria-label="Account" title="${user ? user.name : 'Login'}">👤</a>
                <a href="cart.html" class="icon-btn" aria-label="Cart">
                    🛒
                    <span class="cart-count">0</span>
                </a>
                <button class="hamburger" aria-label="Menu" onclick="toggleMobileNav()">
                    <span></span><span></span><span></span>
                </button>
            </div>
        </div>
        <nav class="mobile-nav" id="mobileNav">
            <a href="index.html">Home</a>
            <a href="products.html">Products</a>
            <a href="categories.html">Categories</a>
            <a href="products.html?category=IoT%20Project%20Kits">IoT Project Kits</a>
            <a href="track-order.html">Track Order</a>
            <a href="about.html">About</a>
            <a href="contact.html">Contact</a>
            <a href="${user ? 'account.html' : 'login.html'}">${user ? 'My Account' : 'Login / Signup'}</a>
            <a href="cart.html">Cart</a>
        </nav>
    </header>`;
}

function renderFooter() {
    return `
    <footer class="site-footer">
        <div class="container">
            <div class="footer-grid">
                <div class="footer-brand">
                    <a href="index.html" class="logo">
                        <span class="logo-icon">PT</span>
                        <span>Pradeep Tech Verse</span>
                    </a>
                    <p>Your trusted source for IoT boards, sensors, electronics components and complete project kits. Build. Learn. Innovate.</p>
                    <div class="footer-social">
                        <a href="${CONFIG.SOCIAL.instagram}" aria-label="Instagram">IG</a>
                        <a href="${CONFIG.SOCIAL.youtube}" aria-label="YouTube">YT</a>
                        <a href="${CONFIG.SOCIAL.facebook}" aria-label="Facebook">FB</a>
                        <a href="https://wa.me/${CONFIG.WHATSAPP}" aria-label="WhatsApp">WA</a>
                    </div>
                </div>
                <div class="footer-col">
                    <h4>Quick Links</h4>
                    <a href="products.html">All Products</a>
                    <a href="categories.html">Categories</a>
                    <a href="track-order.html">Track Order</a>
                    <a href="about.html">About Us</a>
                    <a href="contact.html">Contact</a>
                </div>
                <div class="footer-col">
                    <h4>Categories</h4>
                    <a href="products.html?category=ESP%20Boards">ESP Boards</a>
                    <a href="products.html?category=Arduino">Arduino</a>
                    <a href="products.html?category=Sensors">Sensors</a>
                    <a href="products.html?category=IoT%20Project%20Kits">Project Kits</a>
                    <a href="products.html?category=Modules">Modules</a>
                </div>
                <div class="footer-col">
                    <h4>Policies</h4>
                    <a href="shipping-policy.html">Shipping Policy</a>
                    <a href="return-policy.html">Return & Refund</a>
                    <a href="privacy-policy.html">Privacy Policy</a>
                    <a href="terms.html">Terms & Conditions</a>
                </div>
            </div>
            <div class="footer-bottom">
                &copy; ${new Date().getFullYear()} Pradeep Tech Verse. All rights reserved.
            </div>
        </div>
    </footer>`;
}

function toggleMobileNav() {
    document.getElementById("mobileNav")?.classList.toggle("open");
}

function toggleSearch() {
    const q = prompt("Search products:");
    if (q) window.location.href = `products.html?search=${encodeURIComponent(q)}`;
}

function productCardHTML(p) {
    const disc = Utils.discountPercent(p.original_price, p.selling_price);
    const stock = Utils.stockLabel(p.stock, p.minimum_stock);
    return `
    <div class="product-card">
        <a href="product.html?id=${encodeURIComponent(p.product_id)}">
            <div class="product-img-wrap">
                <img src="${p.image_url}" alt="${p.name}" loading="lazy">
                <div class="product-badges">
                    ${disc > 0 ? `<span class="badge badge-sale">${disc}% OFF</span>` : ""}
                    ${p.new_arrival ? `<span class="badge badge-new">New</span>` : ""}
                    ${p.best_seller ? `<span class="badge badge-best">Best Seller</span>` : ""}
                </div>
            </div>
        </a>
        <div class="product-body">
            <div class="product-category">${p.category}</div>
            <a href="product.html?id=${encodeURIComponent(p.product_id)}">
                <h3 class="product-name">${p.name}</h3>
            </a>
            <div class="product-price">
                <span class="price-current">${Utils.formatPrice(p.selling_price)}</span>
                ${p.original_price > p.selling_price ? `<span class="price-original">${Utils.formatPrice(p.original_price)}</span>` : ""}
                ${disc > 0 ? `<span class="price-discount">${disc}% off</span>` : ""}
            </div>
            <div class="stock-status ${stock.class}">${stock.text}</div>
            <div class="product-actions">
                <button class="btn btn-outline btn-sm" onclick="addToCart('${p.product_id}')" ${p.stock <= 0 ? "disabled" : ""}>Add to Cart</button>
                <a href="product.html?id=${encodeURIComponent(p.product_id)}" class="btn btn-primary btn-sm">View</a>
            </div>
        </div>
    </div>`;
}

async function addToCart(productId) {
    const res = await API.getProductById(productId);
    if (!res.success || !res.data) {
        Utils.toast("Product not found", "error");
        return;
    }
    const result = Cart.add(res.data, 1);
    Utils.toast(result.message, result.success ? "success" : "error");
}
