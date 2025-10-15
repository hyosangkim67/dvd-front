// src/pages/OrdersPage.jsx
import React, { useEffect, useState } from "react";
import { OrdersAPI, fmtError } from "../api";
import { toast } from "react-toastify";
import MySwal from "sweetalert2";

export default function OrdersPage() {
    const [orders, setOrders] = useState([]);
    const [page, setPage]     = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [msg, setMsg] = useState("");

    const load = async (p=0) => {
        setMsg("");
        try {
            const pg = await OrdersAPI.list({ page: p, size: 10 });
            setOrders(pg.content || []);
            setPage(pg.number ?? p);
            setTotalPages(pg.totalPages ?? 1);
        } catch (e) {
            setMsg(fmtError(e));
        }
    };

    const handleCancel = async (order) => {
        if (order.status === "CANCEL") {
            toast.warn("이미 취소된 주문입니다.");
            return;
        }

        const result = await MySwal.fire({
            title: "이 주문을 취소할까요?",
            html: `
      <div style="font-size:13px;color:#6b7280;margin-top:6px;">
        주문번호: <b>${order.orderId}</b>
      </div>
    `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: "네, 취소합니다",
            cancelButtonText: "아니오",
            customClass: {
                popup: "my-popup",
                title: "my-title",
                confirmButton: "my-confirm",
                cancelButton: "my-cancel",
            },
            showLoaderOnConfirm: true,
            // 모달에서 바로 API 호출 → 로딩/에러 표시 깔끔
            preConfirm: async () => {
                try {
                    await OrdersAPI.cancel(order.orderId);
                } catch (e) {
                    MySwal.showValidationMessage(
                        `취소 실패\n${fmtError(e)}`
                    );
                    // 모달 닫히지 않게 에러 throw
                    throw e;
                }
            },
            allowOutsideClick: () => !MySwal.isLoading(),
        });

        if (result.isConfirmed) {
            toast.success("주문이 취소되었습니다.");
            load(page); // 목록 갱신
        }
    };

    useEffect(()=>{ load(0); }, []);

    return (
        <div
            className="fade-in" // ✅ 장바구니와 같은 페이드인
            style={{
                minHeight: "calc(100vh - 120px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "40px 16px",
            }}
        >
            <div style={{ width: "100%", maxWidth: 880 }}>
                {/* 헤더 */}
                <div style={{ marginBottom: 18, textAlign: "center" }}>
                    <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>주문 내역</h2>
                    <p style={{ margin: "8px 0 0", color: "#6b7280", fontSize: 14 }}>
                        최근 주문을 확인하고, 필요시 취소할 수 있어요.
                    </p>
                </div>

                {/* 에러 */}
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

                {/* 리스트 */}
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
                    {orders.length === 0 ? (
                        <div style={{ padding: 28, textAlign: "center", color: "#6b7280" }}>
                            주문 내역이 없습니다.
                        </div>
                    ) : (
                        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                            {orders.map((od, idx) => (
                                <li
                                    key={od.orderId}
                                    className="card-pop"
                                    style={{
                                        padding: "16px 18px",
                                        borderTop: idx === 0 ? "none" : "1px solid #f3f4f6",
                                        transition: "background .12s ease",
                                    }}
                                >
                                    {/* 상단: 주문 번호 & 상태 */}
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                                        <div style={{ fontWeight: 800 }}>
                                            주문번호 #{od.orderId}
                                        </div>
                                        <div style={{ fontSize: 12, color: "#6b7280" }}>
                                            {od.orderStatus} • {new Date(od.buyDate).toLocaleString()}
                                        </div>
                                    </div>

                                    {/* 아이템들 */}
                                    <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
                                        {(od.itemInfos || []).map((it, i) => (
                                            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 12 }}>
                                                <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                    {it.itemName}
                                                </div>
                                                <div style={{ color: "#111827", textAlign: "right" }}>
                                                    {(it.itemPrice ?? 0).toLocaleString()}원
                                                </div>
                                                <div style={{ color: "#6b7280", textAlign: "right" }}>x {it.buyCount}</div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* 합계 */}
                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "flex-end",
                                            marginTop: 12,
                                            fontWeight: 800,
                                        }}
                                    >
                                        총 {Number(od.totalPrice ?? 0).toLocaleString()}원
                                    </div>
                                    {/* 합계 & 취소 버튼 */}
                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            marginTop: 12,
                                            alignItems: "center",
                                        }}
                                    >
                                        <div style={{fontWeight: 800}}>
                                            총 {Number(od.totalPrice ?? 0).toLocaleString()}원
                                        </div>

                                        {/* ✅ 취소 버튼 */}
                                        <button
                                            onClick={() => handleCancel(od)}
                                            disabled={od.status === "CANCEL"}  // 이미 취소된 주문은 비활성화
                                            style={{
                                                padding: "6px 12px",
                                                border: "1px solid",
                                                borderColor: od.status === "CANCEL" ? "#d1d5db" : "#ef4444", // 회색 or 빨강
                                                borderRadius: 8,
                                                background: od.status === "CANCEL" ? "#f9fafb" : "#fff", // 회색 or 흰색
                                                color: od.status === "CANCEL" ? "#9ca3af" : "#ef4444", // 회색 or 빨강
                                                fontSize: 13,
                                                fontWeight: 600,
                                                cursor: od.status === "CANCEL" ? "not-allowed" : "pointer", // 취소된 건 클릭 못하게
                                            }}
                                        >
                                            {od.status === "CANCEL" ? "취소 완료" : "주문 취소"}
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}

                    {/* 페이지네이션 바 */}
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr auto",
                            gap: 12,
                            alignItems: "center",
                            padding: "14px 18px",
                            borderTop: orders.length ? "1px solid #f3f4f6" : "none",
                            background: "#fafafa",
                        }}
                    >
                        <div /> {/* 왼쪽 여백 */}
                        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                            <button
                                disabled={page <= 0}
                                onClick={() => load(page - 1)}
                                className="btn"
                                style={{
                                    padding: "8px 10px",
                                    border: "1px solid #e5e7eb",
                                    borderRadius: 10,
                                    background: page <= 0 ? "#f3f4f6" : "#fff",
                                    color: page <= 0 ? "#9ca3af" : "#111827",
                                    cursor: page <= 0 ? "not-allowed" : "pointer",
                                }}
                            >
                                이전
                            </button>
                            <span style={{ alignSelf: "center", fontSize: 14, color: "#6b7280" }}>
                {page + 1} / {Math.max(totalPages, 1)}
              </span>
                            <button
                                disabled={page >= totalPages - 1}
                                onClick={() => load(page + 1)}
                                className="btn"
                                style={{
                                    padding: "8px 10px",
                                    border: "1px solid #e5e7eb",
                                    borderRadius: 10,
                                    background: page >= totalPages - 1 ? "#f3f4f6" : "#fff",
                                    color: page >= totalPages - 1 ? "#9ca3af" : "#111827",
                                    cursor: page >= totalPages - 1 ? "not-allowed" : "pointer",
                                }}
                            >
                                다음
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}