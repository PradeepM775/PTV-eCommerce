/**
 * Product reviews – LocalStorage (per browser). Structure ready for sheet API later.
 */
const Reviews = {
    KEY: "ptv_reviews",

    _all() {
        try { return JSON.parse(localStorage.getItem(this.KEY) || "{}"); }
        catch { return {}; }
    },

    _save(data) {
        localStorage.setItem(this.KEY, JSON.stringify(data));
    },

    forProduct(productId) {
        const id = String(productId || "");
        const list = this._all()[id] || [];
        return list.slice().sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
    },

    summary(productId) {
        const list = this.forProduct(productId);
        if (!list.length) return { count: 0, avg: 0 };
        const sum = list.reduce((a, r) => a + (Number(r.rating) || 0), 0);
        return { count: list.length, avg: Math.round((sum / list.length) * 10) / 10 };
    },

    add(productId, { name, rating, text }) {
        const id = String(productId || "");
        if (!id) return { success: false, message: "Invalid product" };
        const r = Math.min(5, Math.max(1, Number(rating) || 5));
        const entry = {
            id: "R-" + Date.now(),
            name: (name || "Customer").trim().slice(0, 40),
            rating: r,
            text: (text || "").trim().slice(0, 500),
            created_at: new Date().toISOString()
        };
        const data = this._all();
        data[id] = data[id] || [];
        data[id].unshift(entry);
        if (data[id].length > 30) data[id] = data[id].slice(0, 30);
        this._save(data);
        return { success: true, message: "Review submitted", data: entry };
    },

    starsHTML(avg, size) {
        const a = Number(avg) || 0;
        const full = Math.floor(a);
        const half = a - full >= 0.5 ? 1 : 0;
        let s = "";
        for (let i = 0; i < 5; i++) {
            if (i < full) s += "★";
            else if (i === full && half) s += "☆";
            else s += "☆";
        }
        return `<span class="rev-stars" style="letter-spacing:1px;color:#f5a623;font-size:${size || "1rem"}">${s}</span>`;
    }
};
