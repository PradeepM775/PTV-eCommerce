/**
 * Pradeep Tech Verse - Utilities
 */
const Utils = {
    formatPrice(amount) {
        return CONFIG.CURRENCY_SYMBOL + Number(amount).toLocaleString("en-IN");
    },

    discountPercent(original, selling) {
        if (!original || original <= selling) return 0;
        return Math.round(((original - selling) / original) * 100);
    },

    stockLabel(stock, min = 5) {
        if (stock <= 0) return { text: "Out of Stock", class: "out-of-stock" };
        if (stock <= min) return { text: "Low Stock", class: "low-stock" };
        return { text: "In Stock", class: "in-stock" };
    },

    qs(sel, ctx = document) {
        return ctx.querySelector(sel);
    },

    qsa(sel, ctx = document) {
        return [...ctx.querySelectorAll(sel)];
    },

    getParam(name) {
        return new URLSearchParams(window.location.search).get(name);
    },

    toast(message, type = "info") {
        let container = document.getElementById("toast-container");
        if (!container) {
            container = document.createElement("div");
            container.id = "toast-container";
            document.body.appendChild(container);
        }
        const el = document.createElement("div");
        el.className = `toast toast-${type}`;
        el.innerHTML = `<span>${message}</span>`;
        container.appendChild(el);
        requestAnimationFrame(() => el.classList.add("show"));
        setTimeout(() => {
            el.classList.remove("show");
            setTimeout(() => el.remove(), 300);
        }, 3200);
    },

    showLoader(target) {
        if (!target) return;
        target.innerHTML = `<div class="loader-wrap"><div class="spinner"></div><p>Loading...</p></div>`;
    },

    skeletonCards(count = 4) {
        return Array(count).fill(0).map(() => `
            <div class="product-card skeleton">
                <div class="skeleton-img"></div>
                <div class="skeleton-line"></div>
                <div class="skeleton-line short"></div>
            </div>
        `).join("");
    },

    debounce(fn, delay = 300) {
        let t;
        return (...args) => {
            clearTimeout(t);
            t = setTimeout(() => fn(...args), delay);
        };
    }
};
