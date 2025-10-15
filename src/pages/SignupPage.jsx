// src/pages/SignupPage.jsx
import React, { useState } from "react";
import { MemberAPI, fmtError } from "../api";
import { toast } from "react-toastify";

export default function SignupPage() {
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [address, setAddress] = useState(""); // 선택 사항
    const [msg, setMsg] = useState("");
    const [loading, setLoading] = useState(false);

    const onSubmit = async () => {
        setMsg("");
        try {
            setLoading(true);
            await MemberAPI.signup({
                email: email.trim(),
                password,
                name: name.trim(),
                address: address.trim() || undefined, // 값 있으면 전송
            });
            toast.success("회원가입 완료! 로그인 해주세요.");
            window.location.href = "/login";
        } catch (e) {
            setMsg(fmtError(e));
        } finally {
            setLoading(false);
        }
    };

    const onKeyDown = (e) => {
        if (e.key === "Enter") onSubmit();
    };

    return (
        <div className="center-wrap">
            <div className="card login-card animate-pop" style={{ maxWidth: 420, width: "100%" }}>
                <h2 className="login-title">회원가입</h2>

                <label className="label">이메일</label>
                <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={onKeyDown}
                    className="input big"
                    autoFocus
                />

                <label className="label">이름</label>
                <input
                    type="text"
                    placeholder="홍길동"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={onKeyDown}
                    className="input big"
                />

                <label className="label">비밀번호</label>
                <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={onKeyDown}
                    className="input big"
                />

                <label className="label">주소 (선택)</label>
                <input
                    type="text"
                    placeholder="주소를 입력하세요! (선택)"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    onKeyDown={onKeyDown}
                    className="input big"
                />

                <button
                    className="btn btn-primary big"
                    onClick={onSubmit}
                    disabled={loading || !email.trim() || !name.trim() || !password}
                    style={{ marginTop: 20 }}
                >
                    {loading ? "처리 중…" : "회원가입"}
                </button>

                {msg && (
                    <pre style={{ color: "#b91c1c", marginTop: 12, whiteSpace: "pre-wrap" }}>
            {msg}
          </pre>
                )}
            </div>
        </div>
    );
}