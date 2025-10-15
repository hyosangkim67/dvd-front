import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api, CartAPI, fmtError, imgUrl } from "../api";
import { FaArrowLeft, FaCartPlus } from "react-icons/fa";
import { toast } from "react-toastify";

export default function ItemDetailPage() {
    const { id } = useParams();
    const nav = useNavigate();

    const [item, setItem] = useState(null);
    const [qty, setQty] = useState(1);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState("");

    useEffect(() => {
        if (!id || String(id).trim() === "") return;
        const load = async () => {
            try {
                setLoading(true);
                const res = await api.get(`/api/items/${encodeURIComponent(id)}`);
                setItem(res.data?.result ?? null);
            } catch (e) {
                setItem(null);
                setMsg(fmtError(e));
                toast.error(`상세 조회 실패!\n${fmtError(e)}`);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    const addToCart = async () => {
        try {
            await CartAPI.addItem({
                itemId: Number(id),
                itemCount: Math.max(1, Number(qty || 1)),
            });
            toast.success("장바구니에 담았습니다!");
        } catch (e) {
            toast.error(fmtError(e));
        }
    };

    if (loading) {
        return (
            <main className="app-main">
                <div className="app-content">
                    <div className="card animate-pop" style={{ textAlign: "center" }}>
                        불러오는 중…
                    </div>
                </div>
            </main>
        );
    }

    if (!item) {
        return (
            <main className="app-main">
                <div className="app-content">
                    <div className="card animate-pop">
                        <p style={{ color: "#b91c1c" }}>상품을 불러올 수 없습니다.</p>
                        {msg && <pre style={{ whiteSpace: "pre-wrap" }}>{msg}</pre>}
                        <div className="btn-row" style={{ justifyContent: "flex-start" }}>
                            <Link className="btn" to="/items">
                                목록으로
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    // ───────────────── 본문 화면 ─────────────────
    const images = item.itemImgDtoList ?? [];
    const mainImg = images[0]?.imgUrl || item.thumbnailUrl || null;
    const soldOut =
        Number(item.stockNumber ?? 0) <= 0 || item.itemSellStatus === "SOLD_OUT";

    return (
        <main className="app-main page-top">
            <div className="app-content">
                {/* 카드 */}
                <div className="card animate-pop fade-up" style={{ animationDelay: ".02s" }}>
                    {/* 상단 타이틀/뱃지 */}
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                        <h1 className="h1-compact fade-up" style={{ margin: 0, animationDelay: ".05s" }}>
                            {item.itemNm}
                        </h1>
                        <span
                            className={`badge ${soldOut ? "badge-sold" : "badge-sell"} fade-up`}
                            style={{ marginLeft: "auto", animationDelay: ".08s" }}
                        >
              {soldOut ? "품절" : "판매 중"}
            </span>
                    </div>

                    {/* 본문 */}
                    <div className="detail-wrap">
                        {/* 이미지 영역 */}
                        <div>
                            <div className="thumb img-pop" style={{ height: 320, marginBottom: 12 }}>
                                {mainImg ? (
                                    <img
                                        src={imgUrl(mainImg)}
                                        alt={item.itemNm}
                                        onError={(e) => {
                                            e.currentTarget.src =
                                                "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4=";
                                        }}
                                    />
                                ) : (
                                    <div style={{ color: "#9ca3af" }}>이미지 없음</div>
                                )}
                            </div>

                            {/* 썸네일 리스트 */}
                            {!!images.length && (
                                <div className="thumbs">
                                    {images.map((im) => (
                                        <img
                                            key={im.id}
                                            className="thumb-mini"
                                            src={imgUrl(im.imgUrl)}
                                            alt={im.oriImgName}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                // 간단히 배열에서 클릭한 이미지를 앞으로 이동 (간단한 UX)
                                                const i = images.findIndex((g) => g.id === im.id);
                                                if (i > 0) images.unshift(images.splice(i, 1)[0]);
                                            }}
                                            onError={(e) => {
                                                e.currentTarget.style.opacity = 0.4;
                                            }}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* 정보/액션 */}
                        <div className="fade-up" style={{ animationDelay: ".08s" }}>
                            <div className="price-pop" style={{ fontSize: 28, fontWeight: 800, color: "#4F46E5", marginBottom: 8 }}>
                                {Number(item.price ?? 0).toLocaleString()}원
                            </div>

                            <div style={{ color: "var(--muted)", marginBottom: 12 }}>
                                재고: {Number(item.stockNumber ?? 0)}개 • 상태: {item.itemSellStatus}
                            </div>

                            <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.7, marginTop: 16 }}>
                                {item.itemDetail || "상품 설명이 없습니다."}
                            </p>

                            <div
                                className="fade-up"
                                style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 18, animationDelay: ".12s" }}
                            >
                                <input
                                    className="input"
                                    type="number"
                                    min={1}
                                    value={qty}
                                    onChange={(e) => setQty(e.target.value)}
                                    style={{ width: 96, textAlign: "right" }}
                                />
                                <button className="btn btn-primary lift" onClick={addToCart} disabled={soldOut} title="장바구니 담기">
                                    <FaCartPlus />
                                </button>
                                {soldOut && <span style={{ color: "#b91c1c" }}>품절 상품입니다</span>}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 하단: 목록으로(뒤로가기) */}
                <div className="btn-row" style={{ justifyContent: "flex-start", marginTop: 20 }}>
                    <Link to="/items" className="fab-back" title="뒤로가기">
                        <FaArrowLeft />
                    </Link>
                </div>
            </div>
        </main>
    );
}