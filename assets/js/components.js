/**
 * Shared Header, Footer, Mobile Nav, Bottom Nav, Search
 */
(function warmConnections() {
    ["https://script.google.com", "https://script.googleusercontent.com"].forEach(url => {
        if (document.head.querySelector(`link[rel="preconnect"][href="${url}"]`)) return;
        const link = document.createElement("link");
        link.rel = "preconnect";
        link.href = url;
        link.crossOrigin = "anonymous";
        document.head.appendChild(link);
    });
})();

function renderHeader(activePage = "") {
    const user = Auth.getUser();
    const page = activePage || "";
    return `
    <header class="site-header">
        <div class="container header-inner">
            <button class="hamburger" id="hamburgerBtn" aria-label="Menu" aria-expanded="false" onclick="toggleMobileNav()">
                <span></span><span></span><span></span>
            </button>
            <a href="index.html" class="logo">
                <img class="brand-logo-nav" src="assets/images/pradex-logo-optimized.webp" alt="PRADEX" width="56" height="56">
            </a>
            <nav class="nav-desktop">
                <a href="index.html" class="${page === 'home' ? 'active' : ''}">Home</a>
                <a href="products.html" class="${page === 'products' ? 'active' : ''}">Products</a>
                <a href="categories.html" class="${page === 'categories' ? 'active' : ''}">Categories</a>
                <a href="products.html?category=IoT%20Project%20Kits">IoT Kits</a>
                <a href="track-order.html" class="${page === 'track' ? 'active' : ''}">Track</a>
                <a href="about.html" class="${page === 'about' ? 'active' : ''}">About</a>
                <a href="contact.html" class="${page === 'contact' ? 'active' : ''}">Contact</a>
            </nav>
            <div class="header-actions">
                <button type="button" class="icon-btn" aria-label="Search" onclick="toggleSearch()"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></button>
                <a href="${user ? 'account.html' : 'login.html'}" class="icon-btn header-account-btn" aria-label="Account" title="${user ? (user.name || 'Account') : 'Login'}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg></a>
                <a href="cart.html" class="icon-btn" aria-label="Cart">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6M10 20h.01M18 20h.01"/></svg>
                    <span class="cart-count">0</span>
                </a>
            </div>
        </div>
    </header>

    <div class="nav-overlay" id="navOverlay" onclick="closeMobileNav()"></div>
    <nav class="mobile-drawer" id="mobileNav" aria-hidden="true">
        <div class="drawer-head">
            <a href="index.html" class="logo" onclick="closeMobileNav()">
                <img class="brand-logo-nav brand-logo-drawer" src="assets/images/pradex-logo-optimized.webp" alt="PRADEX" width="58" height="58">
            </a>
            <button type="button" class="drawer-close" aria-label="Close" onclick="closeMobileNav()">✕</button>
        </div>
        <div class="drawer-user">
            ${user
                ? `<p class="drawer-user-name">${user.name || "User"}</p><p class="drawer-user-email">${user.email || ""}</p>`
                : `<p class="drawer-user-name">Welcome</p><p class="drawer-user-email">Login to track orders</p>`}
        </div>
        <div class="drawer-links">
            <a href="index.html" onclick="closeMobileNav()"><span class="drawer-icon"><svg viewBox="0 0 24 24"><path d="M3 10.8 12 3l9 7.8v9.1a1.1 1.1 0 0 1-1.1 1.1H15v-6H9v6H4.1A1.1 1.1 0 0 1 3 19.9z"/></svg></span><span>Home</span></a>
            <a href="products.html" onclick="closeMobileNav()"><span class="drawer-icon"><svg viewBox="0 0 24 24"><path d="m4 7.5 8-4.5 8 4.5-8 4.5zM4 7.5V17l8 4.5V12M20 7.5V17l-8 4.5"/></svg></span><span>Products</span></a>
            <a href="categories.html" onclick="closeMobileNav()"><span class="drawer-icon"><svg viewBox="0 0 24 24"><path d="M3 7h7l2 2h9v10H3z"/></svg></span><span>Categories</span></a>
            <a href="products.html?category=IoT%20Project%20Kits" onclick="closeMobileNav()"><span class="drawer-icon"><svg viewBox="0 0 24 24"><path d="M8 3h8v4h4v8h-4v6H8v-6H4V7h4z"/></svg></span><span>IoT Project Kits</span></a>
            <a href="track-order.html" onclick="closeMobileNav()"><span class="drawer-icon"><svg viewBox="0 0 24 24"><path d="M20 10c0 5.2-8 11-8 11S4 15.2 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg></span><span>Track Order</span></a>
            <a href="about.html" onclick="closeMobileNav()"><span class="drawer-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg></span><span>About</span></a>
            <a href="contact.html" onclick="closeMobileNav()"><span class="drawer-icon"><svg viewBox="0 0 24 24"><path d="M6.5 3.5 9 8 6.8 9.8c1.4 3 3.8 5.4 6.8 6.8l1.9-2.2 4.4 2.6c-.6 2.4-2.8 4-5.3 3.5A14.5 14.5 0 0 1 3.1 9c-.5-2.5 1.1-4.8 3.4-5.5Z"/></svg></span><span>Contact</span></a>
            <a href="${user ? 'account.html' : 'login.html'}" onclick="closeMobileNav()"><span class="drawer-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg></span><span>${user ? "My Account" : "Login / Signup"}</span></a>
            <a href="cart.html" onclick="closeMobileNav()"><span class="drawer-icon"><svg viewBox="0 0 24 24"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6M10 20h.01M18 20h.01"/></svg></span><span>Cart</span></a>
            <a href="https://wa.me/${(CONFIG.WHATSAPP || '').replace(/\\D/g, '')}" target="_blank" rel="noopener" onclick="closeMobileNav()"><span class="drawer-icon"><svg viewBox="0 0 24 24"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.7 7.4L3 20l1.2-4.6a8.5 8.5 0 1 1 16.3-3.9Z"/><path d="M8.5 8.5c.8 3 2 4.2 5 5"/></svg></span><span>WhatsApp Support</span></a>
        </div>
    </nav>

    <div class="search-overlay" id="searchOverlay">
        <div class="search-box">
            <button type="button" class="search-close" onclick="closeSearch()" aria-label="Close">✕</button>
            <p class="search-box-title">Search products</p>
            <form onsubmit="submitSearch(event)">
                <input type="search" id="globalSearchInput" placeholder="ESP32, sensors, kits..." autocomplete="off" enterkeyhint="search">
                <button type="submit" class="btn btn-primary">Search</button>
            </form>
        </div>
    </div>

    <nav class="bottom-nav" id="bottomNav" aria-label="Mobile navigation">
        <a href="index.html" class="${page === 'home' ? 'active' : ''}"><span class="bn-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.8 12 3l9 7.8v9.1a1.1 1.1 0 0 1-1.1 1.1H15v-6H9v6H4.1A1.1 1.1 0 0 1 3 19.9z"/></svg></span><span>Home</span></a>
        <a href="products.html" class="${page === 'products' || page === 'categories' ? 'active' : ''}"><span class="bn-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 7.5 8-4.5 8 4.5-8 4.5zM4 7.5V17l8 4.5V12M20 7.5V17l-8 4.5"/></svg></span><span>Shop</span></a>
        <a href="cart.html" class="bn-cart ${page === 'cart' ? 'active' : ''}"><span class="bn-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6M10 20h.01M18 20h.01"/></svg></span><span>Cart</span><span class="bn-cart-count cart-count">0</span></a>
        <a href="track-order.html" class="${page === 'track' ? 'active' : ''}"><span class="bn-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5.2-8 11-8 11S4 15.2 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg></span><span>Track</span></a>
        <a href="${user ? 'account.html' : 'login.html'}" class="${page === 'account' ? 'active' : ''}"><span class="bn-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg></span><span>${user ? "Account" : "Login"}</span></a>
    </nav>`;
}

/**
 * full=true → full footer (use on Home only)
 * full=false → compact mini footer (other pages)
 */
function renderFooter(full = false) {
    const year = new Date().getFullYear();
    const wa = (CONFIG.WHATSAPP || "").replace(/\D/g, "");

    if (!full) {
        return `
        <footer class="site-footer site-footer-mini">
            <div class="container footer-mini-inner">
                <p class="footer-mini-copy">&copy; ${year} PRADEX</p>
                <div class="footer-mini-links">
                    <a href="about.html">About</a>
                    <a href="contact.html">Contact</a>
                    <a href="shipping-policy.html">Shipping</a>
                    <a href="return-policy.html">Returns</a>
                    <a href="privacy-policy.html">Privacy</a>
                    <a href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>
                </div>
            </div>
        </footer>`;
    }

    return `
    <footer class="site-footer site-footer-full">
        <div class="container">
            <div class="footer-grid">
                <div class="footer-brand">
                    <a href="index.html" class="logo">
                        <img class="brand-logo-full" src="assets/images/pradex-logo-optimized.webp" alt="PRADEX — Build. Experiment. Innovate." width="230" height="230" loading="lazy">
                    </a>
                    <p>Your trusted source for IoT boards, sensors, electronics components and complete project kits. Build. Experiment. Innovate.</p>
                    <div class="footer-social">
                        <a href="${CONFIG.SOCIAL.instagram}" aria-label="Instagram" target="_blank" rel="noopener">IG</a>
                        <a href="${CONFIG.SOCIAL.youtube}" aria-label="YouTube" target="_blank" rel="noopener">YT</a>
                        <a href="${CONFIG.SOCIAL.facebook}" aria-label="Facebook" target="_blank" rel="noopener">FB</a>
                        <a href="https://wa.me/${wa}" aria-label="WhatsApp" target="_blank" rel="noopener">WA</a>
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
                &copy; ${year} PRADEX. All rights reserved.
            </div>
        </div>
    </footer>`;
}


/** Move drawer + overlay to document.body so position:fixed is never trapped by header */
function mountMobileNav() {
    const drawer = document.getElementById("mobileNav");
    const overlay = document.getElementById("navOverlay");
    if (drawer && drawer.parentElement !== document.body) {
        document.body.appendChild(drawer);
    }
    if (overlay && overlay.parentElement !== document.body) {
        document.body.appendChild(overlay);
    }
}

function toggleMobileNav() {
    mountMobileNav();
    const drawer = document.getElementById("mobileNav");
    const overlay = document.getElementById("navOverlay");
    const btn = document.getElementById("hamburgerBtn");
    if (!drawer) return;
    const open = !drawer.classList.contains("open");
    drawer.classList.toggle("open", open);
    overlay?.classList.toggle("open", open);
    btn?.setAttribute("aria-expanded", open ? "true" : "false");
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.classList.toggle("nav-open", open);
}

function closeMobileNav() {
    mountMobileNav();
    document.getElementById("mobileNav")?.classList.remove("open");
    document.getElementById("navOverlay")?.classList.remove("open");
    document.getElementById("hamburgerBtn")?.setAttribute("aria-expanded", "false");
    document.getElementById("mobileNav")?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("nav-open");
}

function toggleSearch() {
    const el = document.getElementById("searchOverlay");
    if (!el) return;
    el.classList.add("open");
    document.body.classList.add("search-open");
    setTimeout(() => document.getElementById("globalSearchInput")?.focus(), 50);
}

function closeSearch() {
    document.getElementById("searchOverlay")?.classList.remove("open");
    document.body.classList.remove("search-open");
}

function submitSearch(e) {
    e.preventDefault();
    const q = (document.getElementById("globalSearchInput")?.value || "").trim();
    closeSearch();
    if (q) window.location.href = `products.html?search=${encodeURIComponent(q)}`;
}

document.addEventListener("DOMContentLoaded", mountMobileNav);
if (document.readyState !== "loading") setTimeout(mountMobileNav, 0);

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeMobileNav();
        closeSearch();
    }
});

function productCardHTML(p) {
    const disc = Utils.discountPercent(p.original_price, p.selling_price);
    const stock = Utils.stockLabel(p.stock, p.minimum_stock);
    const img = Utils.imageUrl(p.image_url, 600) || Utils.placeholderImage(p.name);
    const ph = Utils.placeholderImage(p.name);
    return `
    <div class="product-card">
        <a href="product.html?id=${encodeURIComponent(p.product_id)}">
            <div class="product-img-wrap">
                <img src="${img}" alt="${p.name}" loading="lazy" width="240" height="240"
                     onerror="this.onerror=null;this.src='${ph}'">
                <div class="product-badges">
                    ${disc > 0 ? `<span class="badge badge-sale">${disc}% OFF</span>` : ""}
                    ${p.new_arrival ? `<span class="badge badge-new">New</span>` : ""}
                    ${p.best_seller ? `<span class="badge badge-best">Best Seller</span>` : ""}
                </div>
            </div>
        </a>
        <div class="product-body">
            <div class="product-category">${p.category || ""}</div>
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
                <button type="button" class="btn btn-outline btn-sm" onclick="addToCart('${p.product_id}')" ${p.stock <= 0 ? "disabled" : ""}>Add</button>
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
