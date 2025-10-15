import React from "react";
import { Package } from "lucide-react";
import { FaShoppingCart } from "react-icons/fa";
import { imgUrl } from "../api";

const isSoldOut = (it) => {
    const stock = Number(it?.stockNumber ?? 0);
    if (stock <= 0) return true;
    return it?.itemSellStatus === "SOLD_OUT";
};

export function ProductList({
                                list,
                                loading,
                                page,
                                totalPages,
                                onPageChange,
                                onItemClick,
                                onAddToCart,
                                viewMode = "grid", // "grid" | "list"
                            }) {
    const Grid = (
        <div className="products-grid">
            {list.map((it) => {
                const thumb = it.thumbnailUrl || it.itemImgDtoList?.[0]?.imgUrl || null;
                const sold = isSoldOut(it);

                return (
                    <div
                        key={it.id}
                        className="product-card"
                        onClick={() => onItemClick && onItemClick(it.id)}
                        style={{ position: "relative" }}
                    >
                        {/* 썸네일 */}
                        <div
                            style={{
                                height: 180,
                                background: "#f3f4f6",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                overflow: "hidden",
                            }}
                        >
                            {thumb ? (
                                <img
                                    loading="lazy"
                                    src={imgUrl(thumb)}
                                    alt={it.itemNm}
                                    style={{
                                        width: "100%",
                                        height: "100%",
                                        objectFit: "cover",
                                        transform: "scale(1)",
                                        transition: "transform .2s",
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.04)")}
                                    onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                                    onError={(e) => {
                                        e.currentTarget.src =
                                            "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4=";
                                    }}
                                />
                            ) : (
                                <Package size={48} color="#d1d5db" />
                            )}
                        </div>

                        {/* 본문 */}
                        <div style={{ padding: 12 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
                                <div
                                    style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                                    title={it.itemNm}
                                >
                                    {it.itemNm}
                                </div>
                                <span
                                    style={{
                                        fontSize: 12,
                                        padding: "2px 8px",
                                        borderRadius: 999,
                                        background: sold ? "#fee2e2" : "#dcfce7",
                                        color: sold ? "#991b1b" : "#065f46",
                                    }}
                                >
                  {sold ? "품절" : "판매중"}
                </span>
                            </div>

                            <div style={{ fontWeight: 700, color: "#4F46E5" }}>
                                {Number(it?.price ?? 0).toLocaleString()}원
                            </div>
                            <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>
                                재고: {Number(it?.stockNumber ?? 0)}개
                            </div>

                            <div style={{ marginTop: 10, display: "flex", justifyContent: "flex-end" }}>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onAddToCart && onAddToCart(it.id);
                                    }}
                                    disabled={sold}
                                    className="btn"
                                    style={{
                                        border: "1px solid #c7d2fe",
                                        background: sold ? "#f3f4f6" : "#e0e7ff",
                                        color: sold ? "#9ca3af" : "#1e3a8a",
                                    }}
                                    title={sold ? "품절 상품입니다" : "장바구니에 담기"}
                                >
                                    <FaShoppingCart />
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );

    const List = (
        <div className="products-list">
            {list.map((it) => {
                const thumb = it.thumbnailUrl || it.itemImgDtoList?.[0]?.imgUrl || null;
                const sold = isSoldOut(it);

                return (
                    <div key={it.id} className="product-row" onClick={() => onItemClick && onItemClick(it.id)}>
                        {/* 썸네일 */}
                        <div className="row-thumb">
                            {thumb ? (
                                <img loading="lazy" src={imgUrl(thumb)} alt={it.itemNm} />
                            ) : (
                                <Package size={28} color="#9ca3af" />
                            )}
                        </div>

                        {/* 본문 */}
                        <div className="row-main">
                            <div className="row-title" title={it.itemNm}>
                                {it.itemNm}
                            </div>
                            <div className="row-meta">
                                <span className={`chip ${sold ? "chip-sold" : "chip-sell"}`}>{sold ? "품절" : "판매중"}</span>
                                <span className="row-price">{Number(it?.price ?? 0).toLocaleString()}원</span>
                                <span className="row-stock">재고 {Number(it?.stockNumber ?? 0)}개</span>
                            </div>
                        </div>

                        {/* 액션 */}
                        <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                            <button
                                className="btn"
                                disabled={sold}
                                onClick={() => onAddToCart && onAddToCart(it.id)}
                                title={sold ? "품절 상품입니다" : "장바구니에 담기"}
                                style={{
                                    border: "1px solid #c7d2fe",
                                    background: sold ? "#f3f4f6" : "#e0e7ff",
                                    color: sold ? "#9ca3af" : "#1e3a8a",
                                }}
                            >
                                <FaShoppingCart />
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );

    return (
        <div>
            {loading && list.length === 0 ? (
                <div className="products-grid">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="product-card">
                            <div style={{ height: 180, background: "#f3f4f6", animation: "pulse 1.2s infinite" }} />
                            <div style={{ padding: 12 }}>
                                <div
                                    style={{
                                        height: 16,
                                        width: "60%",
                                        background: "#f3f4f6",
                                        borderRadius: 6,
                                        animation: "pulse 1.2s infinite",
                                    }}
                                />
                                <div
                                    style={{
                                        height: 14,
                                        width: "40%",
                                        marginTop: 8,
                                        background: "#f3f4f6",
                                        borderRadius: 6,
                                        animation: "pulse 1.2s infinite",
                                    }}
                                />
                                <div
                                    style={{
                                        height: 34,
                                        marginTop: 12,
                                        background: "#f3f4f6",
                                        borderRadius: 8,
                                        animation: "pulse 1.2s infinite",
                                    }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <>
                    {viewMode === "grid" ? Grid : List}

                    {/* 페이지네이션 */}
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "center",
                            gap: 10,
                            marginTop: 20,
                            alignItems: "center",
                        }}
                    >
                        <button
                            disabled={page <= 0}
                            onClick={() => onPageChange && onPageChange(page - 1)}
                            style={{
                                padding: "8px 12px",
                                border: "1px solid #e5e7eb",
                                borderRadius: 8,
                                background: page <= 0 ? "#f3f4f6" : "#fff",
                                color: page <= 0 ? "#9ca3af" : "#111827",
                                cursor: page <= 0 ? "not-allowed" : "pointer",
                                minWidth: 72,
                            }}
                            title="이전 페이지"
                        >
                            이전
                        </button>
                        <span style={{ fontSize: 14, color: "#6b7280", userSelect: "none" }}>
              {page + 1} / {Math.max(totalPages, 1)}
            </span>
                        <button
                            disabled={page >= totalPages - 1}
                            onClick={() => onPageChange && onPageChange(page + 1)}
                            style={{
                                padding: "8px 12px",
                                border: "1px solid #e5e7eb",
                                borderRadius: 8,
                                background: page >= totalPages - 1 ? "#f3f4f6" : "#fff",
                                color: page >= totalPages - 1 ? "#9ca3af" : "#111827",
                                cursor: page >= totalPages - 1 ? "not-allowed" : "pointer",
                                minWidth: 72,
                            }}
                            title="다음 페이지"
                        >
                            다음
                        </button>
                    </div>

                    <style>{`@keyframes pulse { 0%{opacity:.6} 50%{opacity:1} 100%{opacity:.6} }`}</style>
                </>
            )}
        </div>
    );
}