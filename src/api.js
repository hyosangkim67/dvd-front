// src/api.js
import axios from "axios";

export const API_BASE_URL =
        process.env.REACT_APP_BFF_URL || "";

const EMAIL_KEY = "LOGIN_EMAIL";
const ROLE_KEY = "LOGIN_ROLE";
const USERID_KEY = "LOGIN_USER_ID";

export const IMG_BASE     = process.env.REACT_APP_IMG_BASE || ""; // 예: http://192.168.0.173:4000

export const imgUrl = (path = "") => {
    if (!path) return "";
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    if (path.startsWith("/")) return `${IMG_BASE}${path}`;
    return `${IMG_BASE}/${path}`;
};

export const getEmail = () => localStorage.getItem(EMAIL_KEY) || "";
export const setEmail = (v) =>
    v ? localStorage.setItem(EMAIL_KEY, v) : localStorage.removeItem(EMAIL_KEY);

export const getRole = () => localStorage.getItem(ROLE_KEY) || "";
export const setRole = (v) =>
    v ? localStorage.setItem(ROLE_KEY, v) : localStorage.removeItem(ROLE_KEY);

export const getUserId = () => localStorage.getItem(USERID_KEY) || "";
export const setUserId = (v) =>
    v !== undefined && v !== null
        ? localStorage.setItem(USERID_KEY, String(v))
        : localStorage.removeItem(USERID_KEY);

export const clearAuth = () => {
    localStorage.removeItem(EMAIL_KEY);
    localStorage.removeItem(ROLE_KEY);
    localStorage.removeItem(USERID_KEY);
};

export const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
});

const PROTECTED_PATTERNS = [
    /^\/api\/member/,
    /^\/api\/orders/,
    /^\/api\/cart/,
    /^\/api\/auth\/logout$/,
];
const needAuth = (url = "") => PROTECTED_PATTERNS.some((r) => r.test(url));

// ===== 401 자동 리프레시 =====
let isRefreshing = false;
let queue = [];
const flushQueue = (err) => {
    queue.forEach((p) => (err ? p.reject(err) : p.resolve()));
    queue = [];
};

// 서버 세션과 로컬 캐시 동기화 유틸 (refresh 성공 직후 사용)
// 자꾸 헤더랑 로그인 상태가 안 맞아서
async function syncFromMe() {
    try {
        const me = await MemberAPI.meDetail({ ignoreLocalGuard: true });
        if (me?.role) setRole(normalizeRole(me.role));
        if (me?.email) setEmail(me.email);
        if (me?.id) setUserId(me.id);
    } catch (_) {
        /* 배고파 */
    }
}
export const authState = { refreshing: false };
api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const { response, config } = error || {};
        const status = response?.status;
        const url = config?.url || "";
        if (!response) return Promise.reject(error);

        const protectedCall = needAuth(url);

        // 보호 경로 401이면 refresh 먼저 시도
        if (protectedCall && status === 401) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    queue.push({ resolve: () => resolve(api(config)), reject });
                });
            }
            authState.refreshing = true;
            isRefreshing = true;
            try {
                await api.post("/api/auth/refresh");
                // BFF가 쿠키 재발급
                await syncFromMe();
                // 로컬 캐시 보정(헤더/페이지 일관성)
                flushQueue(null);
                return api(config);
                // 재시도
            } catch (e) {
                flushQueue(e);
                clearAuth();
                const silent = new Error("auth-redirect");
                silent.__suppressUI = true;
                if (!window.location.pathname.startsWith("/login")) {
                    window.location.replace("/login");
                }
                return Promise.reject(silent);
            } finally {
                isRefreshing = false;
                authState.refreshing = false;
            }
        }

        // 보호 경로 + 여전히 401/403 → 로그인으로
        if (protectedCall && (status === 401 || status === 403)) {
            clearAuth();
            const silent = new Error("auth-redirect");
            silent.__suppressUI = true;
            if (!window.location.pathname.startsWith("/login")) {
                window.location.replace("/login");
            }
        }
        return Promise.reject(error);
    }
);

/** ===== 편의 함수들 ===== */
const normalizeRole = (role) =>
    String(role || "").toUpperCase().replace(/^ROLE_/, "");

export const isAdmin = () => normalizeRole(getRole()) === "ADMIN";

export const AuthAPI = {
    async login(email, password) {
        await api.post("/api/auth/login", { userId: email, userPassword: password });
        setEmail(email); // 표기용 캐시
        try {
            const me = await MemberAPI.meDetail({ ignoreLocalGuard: true });
            if (me?.role) setRole(normalizeRole(me.role));
            if (me?.id) setUserId(me.id);
            if (me?.email) setEmail(me.email);
        } catch (_) {}
    },
    async logout() {
        try {
            await api.post("/api/auth/logout");
            // BFF가 쿠키 삭제
        } catch (_) {}
        clearAuth();
        // 로컬 표시도 삭제
    },
};

export const MemberAPI = {
    async signup(payload) {
        const res = await api.post("/api/member/members", payload);
        const ok = res?.data?.isSuccess ?? true;
        if (!ok) throw new Error(JSON.stringify(res?.data));
        return res?.data?.result ?? res?.data;
    },
    async meDetail(opts = {}) {
        if (!opts.ignoreLocalGuard && !getEmail()) return null;
        const res = await api.get("/api/member/me");
        const raw = res.data?.result ?? res.data ?? null;
        return raw?.detail ?? raw ?? null;
    },
    async meModify({ address, password }) {
        const body = {};
        if (address !== undefined) body.address = address;
        if (password && password.trim()) body.password = password.trim();
        const res = await api.put("/api/member/me", body);
        return res.data?.result;
    },
    async meDelete(password) {
        const res = await api.delete("/api/member/me", { data: { password } });
        return res.data?.result;
    },
};

export const CartAPI = {
    async addItem({ itemId, itemCount }) {
        const res = await api.post("/api/cart/items", { itemId, itemCount });
        return res.data?.result;
    },
    async getItems({ page = 0, size = 10 } = {}) {
        const res = await api.get("/api/cart/items", { params: { page: page + 1, size } });
        const data = res.data;
        const result = data?.result ?? data;
        const cartPage = result?.cartPage ?? {};
        const content = cartPage?.content ?? [];
        const number = (cartPage?.page ?? 1) - 1;
        const totalPages = cartPage?.totalPages ?? 1;
        return { content, number, totalPages, raw: data };
    },
    async modifyItem(cartItemId, body) {
        const res = await api.put(`/api/cart/items/${cartItemId}`, body);
        return res.data?.result;
    },
    async removeItem(cartItemId) {
        const res = await api.delete(`/api/cart/items/${cartItemId}`);
        return res.data?.result;
    },
};

export const OrdersAPI = {
    async createFromCart(orderItemInfos) {
        const res = await api.post("/api/orders", { orderItemInfos });
        return res?.data?.result ?? null;
    },
    async list({ page = 0, size = 10 } = {}) {
        const res = await api.get(`/api/orders?page=${page + 1}&size=${size}`);
        const pg = res?.data?.result?.orderPage ?? {};
        return {
            content: Array.isArray(pg.content) ? pg.content : pg.contents ?? [],
            number:
                typeof pg.number === "number"
                    ? pg.number
                    : typeof pg.pageNum === "number"
                        ? pg.pageNum
                        : page,
            size:
                typeof pg.size === "number"
                    ? pg.size
                    : typeof pg.pageSize === "number"
                        ? pg.pageSize
                        : size,
            totalPages:
                typeof pg.totalPages === "number"
                    ? pg.totalPages
                    : typeof pg.totalPageCnt === "number"
                        ? pg.totalPageCnt
                        : 1,
            raw: pg,
        };
    },
    async cancel(orderId) {
        const res = await api.put(`/api/orders/${orderId}`);
        return res?.data?.result ?? null;
    },
};

export const fmtError = (e) => {
    if (e?.response) {
        return (
            `HTTP ${e.response.status} ${e.response.statusText}\n` +
            JSON.stringify(e.response.data, null, 2)
        );
    }
    if (e?.request) return `응답이 없습니다!\n${e.message}`;
    return `Error: ${e?.message ?? "unknown"}`;
};
