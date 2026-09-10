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
                <a href="wishlist.html" class="icon-btn" aria-label="Wishlist" title="Wishlist">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-4.35-9.3-8.2C.7 9.7 2.1 5.8 5.6 5.2c1.8-.3 3.5.5 4.4 1.9.9-1.4 2.6-2.2 4.4-1.9 3.5.6 4.9 4.5 2.9 7.6C18.5 16.65 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>
                    <span class="cart-count wishlist-count" style="display:none">0</span>
                </a>
                <button type="button" class="icon-btn" aria-label="Search" onclick="toggleSearch()"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></button>
                ${user ? `<a href="account.html" class="icon-btn header-account-btn header-avatar-btn" aria-label="Account" title="${user.name || 'Account'}">${user.avatar ? `<img src="${user.avatar}" alt="" class="header-avatar-img">` : `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg>`}</a>` : `<button type="button" class="icon-btn header-account-btn" aria-label="Login" title="Login" onclick="openAuthModal('login')"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg></button>`}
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
            ${user
              ? `<a href="account.html" onclick="closeMobileNav()"><span class="drawer-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg></span><span>My Account</span></a>
              <a href="messages.html" onclick="closeMobileNav()"><span class="drawer-icon">💬</span><span>Messages</span></a>`
              : `<a href="javascript:void(0)" onclick="closeMobileNav();openAuthModal('login')"><span class="drawer-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg></span><span>Login / Signup</span></a>`}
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
        ${user
          ? `<a href="account.html" class="${page === 'account' ? 'active' : ''}"><span class="bn-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg></span><span>Account</span></a>`
          : `<a href="javascript:void(0)" class="${page === 'account' ? 'active' : ''}" onclick="openAuthModal('login')"><span class="bn-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg></span><span>Login</span></a>`}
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
        if (typeof closeAuthModal === "function") closeAuthModal();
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
                <button type="button" class="wish-btn-card ${typeof Wishlist !== "undefined" && Wishlist.has(p.product_id) ? "on" : ""}" title="Wishlist"
                    onclick="event.preventDefault();event.stopPropagation();typeof Wishlist!=='undefined'&&(function(pr){const r=Wishlist.toggle(pr);if(typeof Utils!=='undefined')Utils.toast(r.message,r.added?'success':'info');const b=event.currentTarget;b.classList.toggle('on',r.added);})({product_id:'${String(p.product_id).replace(/'/g,"")}'.toString(),name:${JSON.stringify(p.name||"")},selling_price:${Number(p.selling_price)||0},image_url:${JSON.stringify(p.image_url||"")},category:${JSON.stringify(p.category||"")},stock:${Number(p.stock)||0}})">♡</button>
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


/* ========== Auth Login / Signup Modal ========== */
const AUTH_SKIP_PAGES = ["login.html", "signup.html", "verify-otp.html"];

function authModalHTML() {
    return `
    <div class="auth-modal-overlay" id="authModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="authModalTitle">
      <div class="auth-modal" role="document">
        <button type="button" class="auth-modal-close" onclick="closeAuthModal()" aria-label="Close">&times;</button>
        <div class="auth-modal-brand">
          <img src="assets/images/pradex-logo-optimized.webp" alt="PRADEX" width="48" height="48" onerror="this.style.display='none'">
          <div>
            <strong>PRADEX</strong>
            <span>Build. Experiment. Innovate.</span>
          </div>
        </div>
        <div class="auth-tabs">
          <button type="button" class="auth-tab active" data-tab="login" onclick="authSwitchTab('login')">Login</button>
          <button type="button" class="auth-tab" data-tab="signup" onclick="authSwitchTab('signup')">Create Account</button>
        </div>
        <div id="authStepEmail">
          <div class="auth-pane" id="authPaneLogin">
            <h2 id="authModalTitle">Welcome back</h2>
            <p class="auth-sub">Login with your email. We will send a one-time OTP.</p>
            <form id="authLoginForm" onsubmit="return authSubmitLogin(event)">
              <div class="form-group">
                <label>Email or Username</label>
                <input type="text" name="email" class="form-control" required placeholder="you@email.com or admin" autocomplete="username">
              </div>
              <div class="form-group">
                <label>Password</label>
                <input type="password" name="password" class="form-control" required placeholder="Password" autocomplete="current-password" minlength="4">
              </div>
              <p style="text-align:right;margin:-0.25rem 0 0.75rem"><a href="forgot-password.html" style="font-size:0.8rem">Forgot password?</a></p>
              <button type="submit" class="btn btn-primary btn-block" id="authLoginBtn">Login</button>
            </form>
          </div>
          <div class="auth-pane" id="authPaneSignup" hidden>
            <h2>Create your account</h2>
            <p class="auth-sub">New to PRADEX? Create an account to track orders and checkout faster.</p>
            <form id="authSignupForm" onsubmit="return authSubmitSignup(event)">
              <div class="form-group">
                <label>Full Name</label>
                <input type="text" name="name" class="form-control" required placeholder="Your name" autocomplete="name">
              </div>
              <div class="form-group">
                <label>Email</label>
                <input type="email" name="email" class="form-control" required placeholder="you@email.com" autocomplete="email">
              </div>
              <div class="form-group">
                <label>Phone</label>
                <input type="tel" name="phone" class="form-control" pattern="[0-9]{10}" placeholder="10-digit mobile" autocomplete="tel">
              </div>
              <div class="form-group">
                <label>Password</label>
                <input type="password" name="password" class="form-control" required minlength="6" placeholder="Min 6 characters" autocomplete="new-password">
              </div>
              <button type="submit" class="btn btn-primary btn-block" id="authSignupBtn">Create Account &amp; Send OTP</button>
            </form>
          </div>
        </div>
        <div id="authStepOtp" hidden>
          <h2>Enter OTP</h2>
          <p class="auth-sub">We sent a 6-digit code to <strong id="authOtpEmail"></strong></p>
          <form id="authOtpForm" onsubmit="return authSubmitOtp(event)">
            <div class="form-group">
              <label>OTP Code</label>
              <input type="text" name="otp" class="form-control auth-otp-input" required maxlength="6" pattern="[0-9]{4,6}" placeholder="••••••" inputmode="numeric" autocomplete="one-time-code">
            </div>
            <button type="submit" class="btn btn-primary btn-block" id="authOtpBtn">Verify &amp; Continue</button>
            <button type="button" class="btn btn-outline btn-block" style="margin-top:0.5rem" onclick="authBackToEmail()">Change email</button>
          </form>
        </div>
        <p class="auth-foot">By continuing you agree to our <a href="terms.html">Terms</a> &amp; <a href="privacy-policy.html">Privacy</a>.</p>
      </div>
    </div>`;
}

window._authContext = { mode: "login", email: "", name: "", phone: "" };

function ensureAuthModal() {
    if (document.getElementById("authModal")) return;
    document.body.insertAdjacentHTML("beforeend", authModalHTML());
    document.getElementById("authModal")?.addEventListener("click", (e) => {
        if (e.target.id === "authModal") closeAuthModal();
    });
}

function openAuthModal(tab) {
    if (typeof Auth !== "undefined" && Auth.isLoggedIn()) {
        location.href = "account.html";
        return;
    }
    ensureAuthModal();
    const modal = document.getElementById("authModal");
    if (!modal) return;
    authSwitchTab(tab === "signup" ? "signup" : "login");
    document.getElementById("authStepEmail").hidden = false;
    document.getElementById("authStepOtp").hidden = true;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("auth-modal-open");
    setTimeout(() => {
        const pane = tab === "signup"
            ? document.querySelector("#authSignupForm input[name=name]")
            : document.querySelector("#authLoginForm input[name=email]");
        pane?.focus();
    }, 50);
}

function closeAuthModal() {
    const modal = document.getElementById("authModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("auth-modal-open");
}

function authSwitchTab(tab) {
    window._authContext.mode = tab === "signup" ? "signup" : "login";
    document.querySelectorAll(".auth-tab").forEach(b => {
        b.classList.toggle("active", b.getAttribute("data-tab") === window._authContext.mode);
    });
    const loginPane = document.getElementById("authPaneLogin");
    const signupPane = document.getElementById("authPaneSignup");
    if (loginPane) loginPane.hidden = window._authContext.mode !== "login";
    if (signupPane) signupPane.hidden = window._authContext.mode !== "signup";
}

function authBackToEmail() {
    document.getElementById("authStepEmail").hidden = false;
    document.getElementById("authStepOtp").hidden = true;
}

async function authSubmitLogin(e) {
    e.preventDefault();
    const login = e.target.email.value.trim();
    const password = e.target.password.value;
    const btn = document.getElementById("authLoginBtn");
    btn.disabled = true; btn.textContent = "Logging in...";
    try {
        const res = await Auth.unifiedLogin(login, password);
        if (res.success) {
            sessionStorage.setItem("ptv_login_prompt_shown", "1");
            if (typeof Utils !== "undefined") Utils.toast(res.message || "Login successful", "success");
            closeAuthModal();
            if (res.role === "admin") {
                location.href = "admin/dashboard.html";
            } else {
                const header = document.getElementById("header");
                if (header && typeof renderHeader === "function") {
                    header.innerHTML = renderHeader(header.getAttribute("data-page") || "");
                    if (typeof Cart !== "undefined") Cart.updateBadge();
                    if (typeof mountMobileNav === "function") mountMobileNav();
                }
            }
        } else if (typeof Utils !== "undefined") {
            Utils.toast(res.message || "Login failed", "error");
        }
    } catch (err) {
        if (typeof Utils !== "undefined") Utils.toast("Network error", "error");
    }
    btn.disabled = false; btn.textContent = "Login";
    return false;
}

async function authSubmitSignup(e) {
    e.preventDefault();
    const name = e.target.name.value.trim();
    const email = e.target.email.value.trim();
    const phone = (e.target.phone.value || "").trim();
    const password = (e.target.password && e.target.password.value) || "";
    const btn = document.getElementById("authSignupBtn");
    btn.disabled = true; btn.textContent = "Checking...";
    try {
        if (password.length < 6) {
            if (typeof Utils !== "undefined") Utils.toast("Password min 6 characters", "error");
            btn.disabled = false; btn.textContent = "Create Account & Send OTP";
            return false;
        }
        const exists = await Auth.checkExists(email);
        if (exists.success && exists.data && exists.data.exists) {
            if (typeof Utils !== "undefined") Utils.toast("Account already exists. Please login.", "error");
            authSwitchTab("login");
            btn.disabled = false; btn.textContent = "Create Account & Send OTP";
            return false;
        }
        btn.textContent = "Sending OTP...";
        const res = await Auth.requestOTP(email);
        if (res.success) {
            window._authContext = { mode: "signup", email, name, phone, password };
            sessionStorage.setItem("ptv_otp_email", email);
            sessionStorage.setItem("ptv_otp_purpose", "signup");
            sessionStorage.setItem("ptv_signup_name", name);
            sessionStorage.setItem("ptv_signup_phone", phone);
            sessionStorage.setItem("ptv_signup_password", password);
            document.getElementById("authOtpEmail").textContent = email;
            document.getElementById("authStepEmail").hidden = true;
            document.getElementById("authStepOtp").hidden = false;
            if (typeof Utils !== "undefined") Utils.toast(res.message || "OTP sent", "success");
            document.querySelector("#authOtpForm input[name=otp]")?.focus();
        } else if (typeof Utils !== "undefined") {
            Utils.toast(res.message || "Failed to send OTP", "error");
        }
    } catch (err) {
        if (typeof Utils !== "undefined") Utils.toast("Network error. Try again.", "error");
    }
    btn.disabled = false; btn.textContent = "Create Account & Send OTP";
    return false;
}

async function authSubmitOtp(e) {
    e.preventDefault();
    const otp = e.target.otp.value.trim();
    const ctx = window._authContext || {};
    const email = ctx.email || sessionStorage.getItem("ptv_otp_email") || "";
    const btn = document.getElementById("authOtpBtn");
    btn.disabled = true; btn.textContent = "Verifying...";
    try {
        const res = await Auth.completeSignup(email, otp, {
            name: ctx.name || sessionStorage.getItem("ptv_signup_name") || "",
            phone: ctx.phone || sessionStorage.getItem("ptv_signup_phone") || "",
            password: ctx.password || sessionStorage.getItem("ptv_signup_password") || ""
        });
        if (res.success) {
            sessionStorage.removeItem("ptv_otp_email");
            sessionStorage.removeItem("ptv_otp_purpose");
            sessionStorage.removeItem("ptv_signup_name");
            sessionStorage.removeItem("ptv_signup_phone");
            sessionStorage.removeItem("ptv_signup_password");
            sessionStorage.setItem("ptv_login_prompt_shown", "1");
            if (typeof Utils !== "undefined") Utils.toast("Account created!", "success");
            closeAuthModal();
            setTimeout(() => { location.href = "account.html"; }, 400);
        } else if (typeof Utils !== "undefined") {
            Utils.toast(res.message || "Invalid OTP", "error");
        }
    } catch (err) {
        if (typeof Utils !== "undefined") Utils.toast("Verification failed", "error");
    }
    btn.disabled = false; btn.textContent = "Verify & Continue";
    return false;
}

function maybeShowLoginPrompt() {
    try {
        if (typeof Auth === "undefined") return;
        if (Auth.isLoggedIn()) return;
        const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
        if (AUTH_SKIP_PAGES.includes(page)) return;
        if (sessionStorage.getItem("ptv_login_prompt_shown") === "1") return;
        sessionStorage.setItem("ptv_login_prompt_shown", "1");
        setTimeout(() => openAuthModal("login"), 600);
    } catch (e) {}
}

document.addEventListener("DOMContentLoaded", maybeShowLoginPrompt);
if (document.readyState !== "loading") setTimeout(maybeShowLoginPrompt, 0);


/* ========== Store availability (unavailable mode) ========== */
window._storeStatus = { store_open: true };

function storeStatusBannerHTML(s) {
    const title = s.unavailable_title || "Currently unavailable";
    const until = s.unavailable_until ? ` · Until ${s.unavailable_until}` : "";
    return `<div class="store-closed-banner" id="storeClosedBanner" role="status">
      <strong>${title}</strong>
      <span>${until}</span>
      <button type="button" class="store-closed-info" onclick="openStoreClosedModal()">Details</button>
    </div>`;
}

function storeStatusModalHTML(s) {
    const title = s.unavailable_title || "Currently unavailable";
    const msg = s.unavailable_message || "We are not accepting new orders right now.";
    const until = s.unavailable_until ? `<p class="scm-until">Until: <strong>${s.unavailable_until}</strong></p>` : "";
    const wa = (typeof CONFIG !== "undefined" && CONFIG.WHATSAPP) ? String(CONFIG.WHATSAPP).replace(/\D/g, "") : "";
    return `<div class="store-closed-overlay" id="storeClosedModal" aria-hidden="true">
      <div class="store-closed-modal" role="dialog" aria-modal="true">
        <button type="button" class="scm-close" onclick="closeStoreClosedModal()" aria-label="Close">&times;</button>
        <div class="scm-icon">⚠️</div>
        <h2>${title}</h2>
        <p class="scm-msg">${msg}</p>
        ${until}
        <div class="scm-actions">
          <a class="btn btn-outline" href="track-order.html">Track order</a>
          ${wa ? `<a class="btn btn-primary" target="_blank" rel="noopener" href="https://wa.me/${wa}">WhatsApp</a>` : ""}
        </div>
        <button type="button" class="btn btn-outline btn-block" style="margin-top:0.6rem" onclick="closeStoreClosedModal()">Continue browsing</button>
      </div>
    </div>`;
}

function openStoreClosedModal() {
    ensureStoreClosedUI();
    const m = document.getElementById("storeClosedModal");
    if (!m) return;
    m.classList.add("open");
    m.setAttribute("aria-hidden", "false");
}

function closeStoreClosedModal() {
    const m = document.getElementById("storeClosedModal");
    if (!m) return;
    m.classList.remove("open");
    m.setAttribute("aria-hidden", "true");
    try { sessionStorage.setItem("ptv_closed_modal_seen", "1"); } catch (e) {}
}

function ensureStoreClosedUI() {
    const s = window._storeStatus || {};
    if (!document.getElementById("storeClosedBanner")) {
        document.body.insertAdjacentHTML("afterbegin", storeStatusBannerHTML(s));
    }
    if (!document.getElementById("storeClosedModal")) {
        document.body.insertAdjacentHTML("beforeend", storeStatusModalHTML(s));
        document.getElementById("storeClosedModal")?.addEventListener("click", (e) => {
            if (e.target.id === "storeClosedModal") closeStoreClosedModal();
        });
    }
}

function applyStoreAvailability(s) {
    window._storeStatus = s || { store_open: true };
    const closed = s && s.store_open === false;
    document.body.classList.toggle("store-unavailable", !!closed);
    if (!closed) {
        document.getElementById("storeClosedBanner")?.remove();
        document.getElementById("storeClosedModal")?.remove();
        return;
    }
    ensureStoreClosedUI();
    // Update texts if already in DOM
    const banner = document.getElementById("storeClosedBanner");
    if (banner) {
        banner.outerHTML = storeStatusBannerHTML(s);
    }
    const modal = document.getElementById("storeClosedModal");
    if (modal) {
        const open = modal.classList.contains("open");
        modal.outerHTML = storeStatusModalHTML(s);
        if (open) document.getElementById("storeClosedModal")?.classList.add("open");
    }
    // Popup once per session
    try {
        if (sessionStorage.getItem("ptv_closed_modal_seen") !== "1") {
            setTimeout(() => openStoreClosedModal(), 500);
        }
    } catch (e) {}
}

async function initStoreAvailability() {
    try {
        if (typeof API === "undefined" || !API.getPublicConfig) return;
        const res = await API.getPublicConfig();
        if (res && res.success && res.data) applyStoreAvailability(res.data);
    } catch (e) {
        try {
            const s = API.getStoreSettings && API.getStoreSettings();
            if (s) applyStoreAvailability({
                store_open: s.store_open !== false,
                unavailable_title: s.unavailable_title,
                unavailable_message: s.unavailable_message,
                unavailable_until: s.unavailable_until
            });
        } catch (e2) {}
    }
}

document.addEventListener("DOMContentLoaded", initStoreAvailability);
if (document.readyState !== "loading") setTimeout(initStoreAvailability, 0);
