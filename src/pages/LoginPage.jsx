// src/pages/LoginPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthAPI, getEmail, getRole, fmtError } from "../api";
import { toast } from "react-toastify";

export default function LoginPage() {
    const nav = useNavigate();

    // 현재 로그인 상태: 쿠키 기반 + 우리가 저장한 이메일 여부로 표시
    const curEmail = getEmail();
    const curRole  = getRole();
    const loggedIn = !!curEmail;

    // 로그인용 상태
    const [email, setEmail] = useState("");
    const [pw, setPw] = useState("");
    const [loading, setLoading] = useState(false);
    const onLogin = async () => {
        if (!email.trim() || !pw) return;
        try {
            setLoading(true);
            await AuthAPI.login(email.trim(), pw); // HttpOnly 쿠키 발급 (AT/RT)
            toast.success("로그인 성공!");
            nav("/"); // 홈으로 이동
        } catch (e) {
            toast.error(fmtError(e));
        } finally {
            setLoading(false);
        }
    };

    const onLogout = async () => {
        try {
            await AuthAPI.logout(); // 서버 쿠키 정리 + 로컬 상태 정리
        } finally {
            nav(0); // 새로고침
        }
    };

    const onKeyDown = (e) => {
        if (e.key === "Enter") onLogin();
    };

    return (
        <div className="center-wrap">
            <div className="card login-card animate-pop">
                <h2 className="login-title">로그인</h2>

                {loggedIn ? (
                    <div className="logged-box">
                        <div className="logged-info">
                            현재 로그인: <b>{curEmail}</b>{" "}
                            <span className="role-pill">{curRole || "USER"}</span>
                        </div>
                        <button className="btn btn-danger" onClick={onLogout}>
                            로그아웃
                        </button>
                    </div>
                ) : (
                    <>
                        <label className="label">이메일</label>
                        <input
                            type="email"
                            value={email}
                            placeholder="you@example.com"
                            onChange={(e) => setEmail(e.target.value)}
                            onKeyDown={onKeyDown}
                            className="input big"
                            autoFocus
                        />

                        <label className="label">비밀번호</label>
                        <input
                            type="password"
                            value={pw}
                            placeholder="비밀번호를 입력하세요."
                            onChange={(e) => setPw(e.target.value)}
                            onKeyDown={onKeyDown}
                            className="input big"
                        />

                        <button
                            className="btn btn-primary big"
                            onClick={onLogin}
                            disabled={loading || !email.trim() || !pw}
                            style={{ marginTop: 20 }}
                        >
                            {loading ? "로그인 중…" : "로그인"}
                        </button>

                        <p className="hint">
                            계정이 없나요? <a href="/signup">회원가입</a>
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}