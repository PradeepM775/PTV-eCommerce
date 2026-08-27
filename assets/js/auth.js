/**
 * Pradeep Tech Verse - Authentication helpers
 * OTP flow & user session (LocalStorage for client-side session)
 */
const Auth = {
    USER_KEY: "ptv_user",
    ADMIN_KEY: "ptv_admin_session",

    // ===== Customer =====
    getUser() {
        try {
            return JSON.parse(localStorage.getItem(this.USER_KEY));
        } catch {
            return null;
        }
    },

    setUser(user) {
        localStorage.setItem(this.USER_KEY, JSON.stringify(user));
        window.dispatchEvent(new CustomEvent("authChanged"));
    },

    logout() {
        localStorage.removeItem(this.USER_KEY);
        window.dispatchEvent(new CustomEvent("authChanged"));
    },

    isLoggedIn() {
        return !!this.getUser();
    },

    async requestOTP(email) {
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return { success: false, message: "Please enter a valid email" };
        }
        return API.generateOTP(email);
    },

    async verifyOTP(email, otp, extra = {}) {
        const res = await API.verifyOTP(email, otp);
        if (!res.success) return res;

        // Create or fetch user
        let userRes = await API.getUser(email);
        if (!userRes.success || !userRes.data) {
            userRes = await API.createUser({
                name: extra.name || email.split("@")[0],
                email,
                phone: extra.phone || ""
            });
        }
        if (userRes.success && userRes.data) {
            this.setUser(userRes.data);
        }
        return userRes;
    },

    // ===== Admin =====
    getAdminSession() {
        try {
            const s = JSON.parse(localStorage.getItem(this.ADMIN_KEY));
            if (s && s.expires > Date.now()) return s;
            this.adminLogout();
            return null;
        } catch {
            return null;
        }
    },

    setAdminSession(data) {
        localStorage.setItem(this.ADMIN_KEY, JSON.stringify(data));
    },

    adminLogout() {
        localStorage.removeItem(this.ADMIN_KEY);
    },

    isAdminLoggedIn() {
        return !!this.getAdminSession();
    },

    async adminLogin(username, password) {
        const res = await API.adminLogin(username, password);
        if (res.success && res.data) {
            this.setAdminSession(res.data);
        }
        return res;
    }
};
