// src/Protected.jsx
import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { MemberAPI, setEmail, setRole, setUserId } from "./api";

export default function Protected({ children }) {
    const [ok, setOk] = useState(null);   // null=로딩, true=통과, false=리다이렉트
    const loc = useLocation();

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const me = await MemberAPI.meDetail(); // ← 쿠키로 인증됨
                if (me?.email) setEmail(me.email);
                if (me?.role)  setRole(me.role);
                if (me?.id)    setUserId(me.id);
                alive && setOk(true);
            } catch {
                alive && setOk(false);
            }
        })();
        return () => { alive = false; };
    }, []);

    if (ok === null) return <div className="center-wrap">로그인 확인 중…</div>;
    return ok ? children : <Navigate to="/login" state={{ from: loc }} replace />;
}