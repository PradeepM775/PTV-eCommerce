/**
 * Pradeep Tech Verse - Cart (LocalStorage)
 */
const Cart = {
    KEY: "ptv_cart",

    get() {
        try {
            return JSON.parse(localStorage.getItem(this.KEY)) || [];
        } catch {
            return [];
        }
    },

    save(items) {
        localStorage.setItem(this.KEY, JSON.stringify(items));
        this.updateBadge();
        window.dispatchEvent(new CustomEvent("cartUpdated"));
    },

    add(product, qty = 1) {
        if (!product || !product.product_id) return { success: false, message: "Invalid product" };
        if (product.stock <= 0) return { success: false, message: "Out of stock" };

        const items = this.get();
        const existing = items.find(i => i.product_id === product.product_id);

        if (existing) {
            const newQty = existing.quantity + qty;
            if (newQty > product.stock) {
                return { success: false, message: `Only ${product.stock} available` };
            }
            existing.quantity = newQty;
        } else {
            if (qty > product.stock) {
                return { success: false, message: `Only ${product.stock} available` };
            }
            items.push({
                product_id: product.product_id,
                name: product.name,
                image_url: product.image_url,
                selling_price: product.selling_price,
                original_price: product.original_price,
                stock: product.stock,
                quantity: qty
            });
        }
        this.save(items);
        return { success: true, message: "Added to cart" };
    },

    remove(productId) {
        const items = this.get().filter(i => i.product_id !== productId);
        this.save(items);
        return { success: true, message: "Removed from cart" };
    },

    updateQty(productId, qty) {
        const items = this.get();
        const item = items.find(i => i.product_id === productId);
        if (!item) return { success: false, message: "Item not found" };
        if (qty <= 0) return this.remove(productId);
        if (qty > item.stock) return { success: false, message: `Only ${item.stock} available` };
        item.quantity = qty;
        this.save(items);
        return { success: true, message: "Quantity updated" };
    },

    clear() {
        this.save([]);
    },

    count() {
        return this.get().reduce((s, i) => s + i.quantity, 0);
    },

    subtotal() {
        return this.get().reduce((s, i) => s + i.selling_price * i.quantity, 0);
    },

    updateBadge() {
        const badges = document.querySelectorAll(".cart-count");
        const count = this.count();
        badges.forEach(b => {
            b.textContent = count;
            b.style.display = count > 0 ? "flex" : "none";
        });
    }
};

// Initialize badge on load
document.addEventListener("DOMContentLoaded", () => Cart.updateBadge());
