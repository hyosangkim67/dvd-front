// src/pages/Home.jsx
import React from "react";
import { Link } from "react-router-dom";
import { getEmail, isAdmin } from "../api";
import { FaSignInAlt, FaUserPlus, FaFilm, FaShoppingCart, FaUser } from "react-icons/fa";

export default function Home() {
    const email = getEmail();

    return (
        <main className="app-main">
            <div className="app-content">
                <section className="card hero-card animate-pop" style={{ padding: 0, overflow: "hidden", position: "relative" }}>

                    <div className="hero-grid">
                        {/* 텍스트 영역 */}
                        <div className="hero-text">
                            <h1 className="home-title">
                                <span className="home-title-emoji">🎬</span> DVD Shop
                            </h1>

                            {!email ? (
                                <>
                                    <p className="home-sub">로그인하고 DVD를 담아 보세요!</p>
                                    <div className="home-actions">
                                        <Link className="btn-icon tip" to="/login" aria-label="로그인">
                                            <FaSignInAlt size={22}/>
                                            <span className="tip-bubble">로그인</span>
                                        </Link>
                                        <Link className="btn-icon tip" to="/signup" aria-label="회원가입">
                                            <FaUserPlus size={22}/>
                                            <span className="tip-bubble">회원가입</span>
                                        </Link>
                                        <Link className="btn-icon tip" to="/items" aria-label="상품">
                                            <FaFilm size={22}/>
                                            <span className="tip-bubble">상품</span>
                                        </Link>
                                    </div>
                                </>
                            ) : (
                                <>
                                <p className="home-welcome">
                                        환영합니다, <b>{email}</b> 님!
                                    </p>
                                    <div className="home-actions">
                                        <Link className="btn-icon tip" to="/items" aria-label="상품">
                                            <FaFilm size={22} />
                                            <span className="tip-bubble">상품</span>
                                        </Link>
                                        <Link className="btn-icon tip" to="/cart" aria-label="장바구니">
                                            <FaShoppingCart size={22} />
                                            <span className="tip-bubble">장바구니</span>
                                        </Link>
                                        <Link className="btn-icon tip" to="/me" aria-label="마이페이지">
                                            <FaUser size={22} />
                                            <span className="tip-bubble">마이페이지</span>
                                        </Link>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* 이미지 영역 */}
                        <div className="hero-visual">
                            <div className="hero-image-wrap floaty">
                                <img
                                    src="/welcome.gif"
                                    alt="welcome"
                                    className="hero-image"
                                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                                />
                                {/* 이미지가 없을 때 대체 박스 */}
                                <div className="hero-image-fallback">
                                    <div className="film-strips">
                                        <span />
                                        <span />
                                        <span />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}