// src/pages/CartPage.jsx
import React, { useEffect, useState, useMemo } from "react";
import { CartAPI, OrdersAPI, fmtError } from "../api";
import { useNavigate } from "react-router-dom";
import { FiShoppingBag } from "react-icons/fi";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

export default function CartPage() {
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [msg, setMsg] = useState("");
     const [placing, setPlacing] = useState(false);
     const nav = useNavigate();

    const load = async (p = 0) => {
        setMsg("");
        try {
            const pg = await CartAPI.getItems({ page: p, size: 10 });
            setItems(pg.content || []);
            setPage(pg.number < 0 ? 0 : pg.number);
            setTotalPages(pg.totalPages ?? 1);
            console.log("[Cart] response raw:", pg.raw);
        } catch (e) {
            setMsg(fmtError(e));
        }
    };

    const onPlaceOrder = async () => {
           try {
                if (!items?.length) {
                    toast.info("주문할 상품이 없습니다.")
                       return;
                     }
                 setPlacing(true);
                 // 장바구니 아이템을 주문 payload로 변환
                     const orderItems = items.map(it => ({
                       itemId: it.itemId,
                       count : Number(it.count ?? it.itemCount ?? 1),
                     })).filter(x => x.itemId && x.count > 0);

                     const res = await OrdersAPI.createFromCart(orderItems);
                 // 장바구니 비워짐 → 새로고침/재조회
                     await load(0);
                 // 주문 완료 안내 + 주문 목록으로 이동
               toast.success(`주문이 생성되었습니다. (주문번호: ${res?.orderId ?? "-"})`);
               nav("/orders");
           } catch (e) {

                 toast.error(`주문 생성 실패\n${fmtError(e)}`);
           } finally {
               setPlacing(false);
               }
         };

    useEffect(() => { load(0); }, []);

    const onChangeQty = async (cartItemId, next) => {
        try {
            await CartAPI.modifyItem(cartItemId, { itemCount: Number(next) || 1 });
            await load(page);
        } catch (e) {
            setMsg("수량 변경 실패\n" + fmtError(e));
        }
    };

    const onRemove = async (cartItemId) => {
        const result = await Swal.fire({
            title: "정말 삭제할까요?",
            text: "삭제하면 되돌릴 수 없습니다.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "삭제",
            cancelButtonText: "취소",
            confirmButtonColor: "#EF4444", // 빨강
            cancelButtonColor: "#9CA3AF",  // 회색
            customClass: {
                popup: "my-popup",        // ✅ 전체 창 스타일
                title: "my-title",        // ✅ 타이틀 글자 작게
                confirmButton: "my-confirm",
                cancelButton: "my-cancel",
            },

        });

        if (!result.isConfirmed) return;

        try {
            await CartAPI.removeItem(cartItemId);
            await load(page);

            // 성공 알림
            await Swal.fire({
                icon: "success",
                title: "삭제 완료",
                text: "상품이 삭제되었습니다.",
                confirmButtonColor: "#4F46E5", // 보라톤
                customClass: {
                    popup: "my-popup",        // ✅ 전체 창 스타일
                    title: "my-title",        // ✅ 타이틀 글자 작게
                    confirmButton: "my-confirm",
                    cancelButton: "my-cancel",
                },

            });
        } catch (e) {
            await Swal.fire({
                icon: "error",
                title: "삭제 실패",
                text: fmtError(e),
                confirmButtonColor: "#4F46E5",
                customClass: {
                    popup: "my-popup",        // ✅ 전체 창 스타일
                    title: "my-title",        // ✅ 타이틀 글자 작게
                    confirmButton: "my-confirm",
                    cancelButton: "my-cancel",
                },

            });
        }
    };

    // ✅ 총합(소계 합계)
    const total = useMemo(() => {
        return (items || []).reduce((sum, it) => {
            const price = Number(it.price ?? it.itemPrice ?? 0);
            const cnt   = Number(it.count ?? it.itemCount ?? 1);
            return sum + price * cnt;
        }, 0);
    }, [items]);

    return (
        <div
            style={{
                minHeight: "calc(100vh - 120px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "40px 16px",
            }}
        >
            <div style={{ width: "100%", maxWidth: 880, animation: "fadeIn .2s ease" }}>
                {/* 헤더 */}
                <div style={{ marginBottom: 18, textAlign: "center" }}>
                    <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>장바구니</h2>
                    <p style={{ margin: "8px 0 0", color: "#6b7280", fontSize: 14 }}>
                        담긴 상품을 확인하고 수량을 조정할 수 있어요.
                    </p>
                </div>

                {/* 에러 메시지 */}
                {msg && (
                    <div
                        role="alert"
                        style={{
                            padding: "12px 14px",
                            borderRadius: 10,
                            border: "1px solid #fecaca",
                            background: "#fef2f2",
                            color: "#991b1b",
                            marginBottom: 16,
                            whiteSpace: "pre-wrap",
                        }}
                    >
                        {msg}
                    </div>
                )}

                {/* 본문 카드 */}
                <div
                    className="card"
                    style={{
                        padding: 0,
                        border: "1px solid #e5e7eb",
                        borderRadius: 14,
                        background: "#fff",
                        boxShadow: "0 2px 14px rgba(0,0,0,0.04)",
                        overflow: "hidden",
                    }}
                >
                    {/* 리스트 영역 */}
                    {items.length === 0 ? (
                        <div style={{ padding: 28, textAlign: "center", color: "#6b7280" }}>
                            장바구니가 비어있습니다!
                        </div>
                    ) : (
                        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                            {items.map((it, idx) => {
                                const cartItemId = it.cartItemId ?? it.id;
                                const title = it.itemName ?? it.itemNm ?? `상품 #${it.itemId}`;
                                const price = Number(it.price ?? it.itemPrice ?? 0);
                                const count = Number(it.count ?? it.itemCount ?? 1);
                                return (
                                    <li
                                        key={cartItemId}
                                        style={{
                                            display: "grid",
                                            gridTemplateColumns: "minmax(160px,1fr) 120px 120px 96px",
                                            gap: 12,
                                            alignItems: "center",
                                            padding: "14px 18px",
                                            borderTop: idx === 0 ? "none" : "1px solid #f3f4f6",
                                        }}
                                    >
                                        <div style={{
                                            fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
                                        }}>
                                            {title}
                                        </div>
                                        <div style={{ textAlign: "right", color: "#111827" }}>
                                            {price.toLocaleString()}원
                                        </div>
                                        <div style={{ display: "flex", justifyContent: "flex-end" }}>
                                            <input
                                                type="number" min={1} value={count}
                                                onChange={(e) => onChangeQty(cartItemId, e.target.value)}
                                                style={{
                                                    width: 92, padding: "10px 12px", border: "1px solid #e5e7eb",
                                                    borderRadius: 10, outline: "none", textAlign: "right", fontWeight: 600,
                                                }}
                                                onFocus={(e) => (e.currentTarget.style.borderColor = "#a5b4fc")}
                                                onBlur={(e) => (e.currentTarget.style.borderColor = "#e5e7eb")}
                                            />
                                        </div>
                                        <div style={{ display: "flex", justifyContent: "flex-end" }}>
                                            <button
                                                onClick={() => onRemove(cartItemId)}
                                                style={{
                                                    padding: "10px 12px", borderRadius: 10, border: "1px solid #fecaca",
                                                    background: "#fee2e2", color: "#b91c1c", fontWeight: 700, cursor: "pointer",
                                                    transition: "transform 120ms ease",
                                                }}
                                                onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-1px)")}
                                                onMouseLeave={(e) => (e.currentTarget.style.transform = "none")}
                                            >
                                                삭제
                                            </button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    {/* 합계 + 주문 버튼 (오른쪽) */}
                    {items.length > 0 && (
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr auto",
                                alignItems: "center",
                                gap: 12,
                                padding: "14px 18px",
                                borderTop: "1px solid #f3f4f6",
                                background: "#fafafa",
                            }}
                        >
                            <div style={{ fontWeight: 700 }}>
                                총 합계: &nbsp; {total.toLocaleString()}원
                            </div>
                            <button
                                className={`btn btn-primary order-btn ${placing ? "placing" : ""}`}
                                onClick={onPlaceOrder}
                                disabled={placing || items.length === 0}
                                title="장바구니 품목으로 주문 생성"
                                aria-label="주문 생성"
                            >
                                <FiShoppingBag size={20} />
                            </button>
                        </div>
                    )}
                </div>

                {/* 페이지네이션 (주문 버튼은 여기서 제거!) */}
                {items.length > 0 && (
                    <div
                        style={{
                            display: "flex", gap: 8, justifyContent: "center",
                            marginTop: 16, alignItems: "center"
                        }}
                    >
                        <button disabled={page <= 0} onClick={() => load(page - 1)}>이전</button>
                        <span style={{ fontSize: 14, color: "#6b7280" }}>
      {page + 1} / {Math.max(totalPages, 1)}
    </span>
                        <button disabled={page >= totalPages - 1} onClick={() => load(page + 1)}>다음</button>
                    </div>
                )}
                    </div>
            {/* keyframes (페이지에 1회만 필요) */}
            <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
                </div>)}


