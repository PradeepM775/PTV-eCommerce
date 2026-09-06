/**
 * Wishlist – LocalStorage
 */
const Wishlist = {
    KEY: "ptv_wishlist",

    all() {
        try { return JSON.parse(localStorage.getItem(this.KEY) || "[]"); }
        catch { return []; }
    },

    save(list) {
        localStorage.setItem(this.KEY, JSON.stringify(list));
        window.dispatchEvent(new CustomEvent("wishlistUpdated"));
        this.updateBadge();
    },

    has(productId) {
        return this.all().some(x => String(x.product_id) === String(productId));
    },

    toggle(product) {
        if (!product || !product.product_id) return { success: false, message: "Invalid product" };
        let list = this.all();
        const id = String(product.product_id);
        if (this.has(id)) {
            list = list.filter(x => String(x.product_id) !== id);
            this.save(list);
            return { success: true, added: false, message: "Removed from wishlist", count: list.length };
        }
        list.unshift({
            product_id: product.product_id,
            name: product.name || "",
            selling_price: product.selling_price || 0,
            image_url: product.image_url || "",
            category: product.category || "",
            stock: product.stock,
            added_at: new Date().toISOString()
        });
        // cap 50
        if (list.length > 50) list = list.slice(0, 50);
        this.save(list);
        return { success: true, added: true, message: "Added to wishlist", count: list.length };
    },

    remove(productId) {
        const list = this.all().filter(x => String(x.product_id) !== String(productId));
        this.save(list);
        return { success: true };
    },

    count() { return this.all().length; },

    updateBadge() {
        const n = this.count();
        document.querySelectorAll(".wishlist-count").forEach(b => {
            b.textContent = n;
            b.style.display = n > 0 ? "flex" : "none";
        });
    }
};

document.addEventListener("DOMContentLoaded", () => Wishlist.updateBadge());
