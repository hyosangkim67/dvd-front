// src/components/SiteHeader.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AuthAPI, MemberAPI } from "../api";  // ← BFF 호출
import {
    FiBox, FiShoppingCart, FiUser, FiLogIn, FiUserPlus, FiLogOut, FiHome, FiCreditCard
} from "react-icons/fi";
import "./SiteHeader.css";

export default function SiteHeader() {
    const [me, setMe] = useState(null);   // { email, role, ... }
    const nav = useNavigate();
    const loc = useLocation();

    // 현재 로그인 정보 불러오기 (쿠키 기반)
    const loadMe = async () => {
        try {
            const detail = await MemberAPI.meDetail(); // 401이면 에러 → catch
            setMe(detail || null);
        } catch {
            setMe(null);
        }
    };

    // 최초 마운트 + 라우트 변경 시 재확인
    useEffect(() => {
        loadMe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loc.pathname]);

    const onLogout = async () => {
        try {
            // BFF에 로그아웃 요청 → AT/RT 쿠키 삭제
            await AuthAPI.logout();
        } catch (_) {
            // 에러 무시 (네트워크 문제 등)
        }
        // 프론트 상태 즉시 초기화
        setMe(null);  // useState로 관리하는 로그인 사용자 정보 날림

        // 홈으로 이동 (혹은 로그인 페이지)
        nav("/");
    };

    const isAdmin = (me?.role || "").toUpperCase() === "ADMIN";

    return (
        <header className="sh-wrap">
            {/* 로고(홈으로) */}
            <h1 className="sh-logo">
                <Link to="/" className="sh-logo-link" aria-label="홈">
                    <FiHome className="sh-logo-ico" />
                    <span>DVD Shop</span>
                </Link>
            </h1>

            {/* 아이콘 네비 */}
            <nav className="sh-nav">
                <Link to="/items" className="sh-icon" aria-label="상품">
                    <FiBox /><span className="sh-tip">상품</span>
                </Link>
                <Link to="/cart" className="sh-icon" aria-label="장바구니">
                    <FiShoppingCart /><span className="sh-tip">장바구니</span>
                </Link>
                <Link to="/orders" className="sh-icon" aria-label="주문 내역">
                    <FiCreditCard /><span className="sh-tip">주문 내역</span>
                </Link>
                <Link to="/me" className="sh-icon" aria-label="마이페이지">
                    <FiUser /><span className="sh-tip">내 정보</span>
                </Link>

                {/* 로그인 상태에 따라 노출 */}
                {!me ? (
                    <>
                        <Link to="/login" className="sh-icon" aria-label="로그인">
                            <FiLogIn /><span className="sh-tip">로그인</span>
                        </Link>
                        <Link to="/signup" className="sh-icon" aria-label="회원가입">
                            <FiUserPlus /><span className="sh-tip">회원가입</span>
                        </Link>
                    </>
                ) : (
                    <button className="sh-icon sh-btn" onClick={onLogout} aria-label="로그아웃" title="로그아웃">
                        <FiLogOut /><span className="sh-tip">로그아웃</span>
                    </button>
                )}
            </nav>

            {/* 우측 상태 */}
            <div className="sh-right">
                {me ? (
                    <>
                        <b>{me.email}</b>
                        {isAdmin && <span className="sh-badge">ADMIN</span>}
                    </>
                ) : (
                    <span className="sh-muted">미로그인</span>
                )}
            </div>
        </header>
    );
}