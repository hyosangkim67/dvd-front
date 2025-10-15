// src/api/index.js
import axios from "axios";

export const API_BASE_URL =
    process.env.REACT_APP_API_BASE || "http://localhost:81";

// ===== LocalStorage Keys =====
const LS_TOKEN = "ACCESS_TOKEN";
const LS_EMAIL = "LOGIN_EMAIL";

// ===== Token & Email helpers =====
export const setToken = (token) => {
    if (token) {
        localStorage.setItem(LS_TOKEN, token);
        api.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
        clearToken();
    }
};

export const clearToken = () => {
    localStorage.removeItem(LS_TOKEN);
    delete api.defaults.headers.common.Authorization;
};



export const getToken = () => localStorage.getItem(LS_TOKEN);

export const setEmail = (email) => {
    if (email) localStorage.setItem(LS_EMAIL, email);
};

export const getEmail = () => localStorage.getItem(LS_EMAIL) || "";

// ===== axios instances =====
const noa = axios.create({ baseURL: API_BASE_URL });

// 인증이 필요한 일반용
export const api = axios.create({ baseURL: API_BASE_URL });

// 앱 시작 시 저장된 토큰을 api 헤더에 반영
const bootToken = getToken();
if (bootToken) {
    api.defaults.headers.common.Authorization = `Bearer ${bootToken}`;
}

// ===== Error formatter =====
export const fmtError = (e) => {
    if (e?.response) {
        return `HTTP ${e.response.status} ${e.response.statusText}\n${JSON.stringify(
            e.response.data,
            null,
            2
        )}`;
    }
    if (e?.request) return `No response\n${e.message}`;
    return `Error: ${e?.message ?? "unknown"}`;
};

// ===== API modules =====
export const AuthAPI = {
    // 백엔드 스펙: POST /api/auth/v1/login { userId, userPassword } -> { accessToken }
    async login(email, password) {
        const res = await noa.post(
            "/api/auth/v1/login",
            { userId: email, userPassword: password },
            {
                headers: {
                    "Content-Type": "application/json",
                    // 로그인 요청에는 Authorization 헤더가 섞이지 않도록 강제 제거
                    Authorization: undefined,
                },
            }
        );

        const token = res?.data?.result?.accessToken;
        if (!token) throw new Error("토큰이 응답에 없습니다.");

        setToken(token);
        setEmail(email);
        return token;
    },

    logout() {
        clearToken();
        localStorage.removeItem(LS_EMAIL);
    },
};

// 필요 시: 장바구니 담기 (JWT 필요)
export const CartAPI = {
    async addItem(itemId, count = 1) {
        const res = await api.post("/api/cart/items", { itemId, count });
        return res.data;
    },
};