// src/pages/MyPage.jsx
import React, { useEffect, useState } from "react";
import { MemberAPI, AuthAPI, fmtError, getEmail, getRole } from "../api";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

export default function MyPage() {
    const [me, setMe] = useState(null);
    const [addr, setAddr] = useState("");
    const [pw, setPw] = useState("");
    const [msg, setMsg] = useState("");
    const [loading, setLoading] = useState(true);

    const email = getEmail();
    const role = getRole();

    const load = async () => {
        setMsg("");
        try {
            const m = await MemberAPI.meDetail();
            setMe(m);
            setAddr(m?.address ?? "");
        } catch (e) {
            setMsg(fmtError(e));
        }
    };

    useEffect(() => {
        load();
    }, []);

    const onSave = async () => {
        setMsg("");
        try {
            await MemberAPI.meModify({address: addr, password: pw});
            setPw("");
            toast.info("저장되었습니다.");
            await load();
        } catch (e) {
            setMsg(fmtError(e));
        }
    };

    const MySwal = withReactContent(Swal);

    const onDelete = async () => {
        const {value: confirmPw} = await MySwal.fire({
            title: "정말 탈퇴하시겠어요?",
            html: `
      <input id="pw-input" type="password" placeholder="비밀번호 입력"
        style="width:100%;padding:10px;margin-top:12px;
               border-radius:8px;border:1px solid #e5e7eb;
               font-size:14px;outline:none;" />`,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: "탈퇴",
            cancelButtonText: "취소",
            customClass: {
                popup: "my-popup",        // ✅ 전체 창 스타일
                title: "my-title",        // ✅ 타이틀 글자 작게
                confirmButton: "my-confirm",
                cancelButton: "my-cancel",
            },
            preConfirm: () => {
                const pw = document.getElementById("pw-input").value;
                if (!pw) {
                    Swal.showValidationMessage("비밀번호를 입력하세요!");
                }
                return pw;
            },
        });

        if (!confirmPw) return;

        try {
            await MemberAPI.meDelete(confirmPw);
            await AuthAPI.logout();
            toast.success("탈퇴가 완료되었습니다.");
            window.location.replace("/login");
        } catch (e) {
            toast.error(`탈퇴 실패\n${fmtError(e)}`);
        }
    };




    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const data = await MemberAPI.meDetail();
                if (alive) setMe(data ?? null);
            } finally {
                if (alive) setLoading(false);
            }
        })();
        return () => { alive = false; };
    }, []);

    if (loading) return null; // 로딩 UI 원하면 추가

    // ❌ 인증 안 됨: 안내만 보여주고 폼 숨김
    if (!me) {
        return (
            <div
                style={{
                    display: "flex",
                    justifyContent: "center", // 가로 중앙
                    alignItems: "center",     // 세로 중앙
                    minHeight: "100vh",       // 화면 전체 높이
                }}
            >
                <div
                    className="card"
                    style={{
                        width: "100%",
                        maxWidth: 720,
                        animation: "fadeIn .2s ease",
                        textAlign: "center", // 카드 안쪽 텍스트도 중앙정렬
                    }}
                >
                    <div style={{color: "#888"}}>
                        로그인 상태가 아닙니다.
                    </div>
                </div>
            </div>


        );
    }
    return (
        <div
            style={{
                minHeight: "calc(100vh - 120px)", // 헤더/푸터 공간 제외
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "40px 16px",
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: 720,
                        animation: "fadeIn .2s ease",
                    }}
                >
                    {/* 헤더 */}
                    <div style={{marginBottom: 18, textAlign: "center"}}>
                        <h2 style={{margin: 0, fontSize: 24, fontWeight: 800}}>내 정보</h2>
                        <p style={{margin: "8px 0 0", color: "#6b7280", fontSize: 14}}>
                            계정 정보를 확인하고 수정할 수 있어요.
                        </p>
                    </div>

                    {/* 에러 알림 */}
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

                    {/* 상단 카드: 내 기본 정보 */}
                    <div
                        className="card"
                        style={{
                            padding: 18,
                            border: "1px solid #e5e7eb",
                            borderRadius: 14,
                            background: "#fff",
                            boxShadow: "0 2px 14px rgba(0,0,0,0.04)",
                            marginBottom: 18,
                        }}
                    >
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "140px 1fr",
                                rowGap: 10,
                                columnGap: 12,
                                alignItems: "center",
                            }}
                        >
                            <div style={{color: "#6b7280", fontSize: 13}}>회원번호</div>
                            <div style={{fontWeight: 700}}>{me?.id ?? "-"}</div>

                            <div style={{color: "#6b7280", fontSize: 13}}>이메일</div>
                            <div>{me?.email ?? email ?? "-"}</div>

                            <div style={{color: "#6b7280", fontSize: 13}}>이름</div>
                            <div>{me?.name ?? "-"}</div>

                            <div style={{color: "#6b7280", fontSize: 13}}>주소</div>
                            <div>{me?.address ?? "-"}</div>

                            <div style={{color: "#6b7280", fontSize: 13}}>권한</div>
                            <div>
              <span
                  style={{
                      display: "inline-block",
                      padding: "4px 10px",
                      borderRadius: 999,
                      border: "1px solid #c7d2fe",
                      background: "#eef2ff",
                      color: "#1e3a8a",
                      fontSize: 12,
                      fontWeight: 700,
                  }}
              >
                {role || me?.role || "USER"}
              </span>
                            </div>
                        </div>
                    </div>

                {/* 수정 카드 */}
                <div
                    className="card"
                        style={{
                            padding: 20,
                            border: "1px solid #e5e7eb",
                            borderRadius: 14,
                            background: "#fff",
                            boxShadow: "0 2px 14px rgba(0,0,0,0.04)",
                            marginBottom: 22,
                        }}
                    >
                        <h3
                            style={{
                                margin: 0,
                                marginBottom: 14,
                                fontSize: 16,
                                fontWeight: 800,
                            }}
                        >
                            정보 수정
                        </h3>

                        <div style={{display: "grid", gap: 12}}>
                            <div>
                                <label
                                    style={{display: "block", fontSize: 12, color: "#6b7280", marginBottom: 6}}
                                >
                                    주소
                                </label>
                                <input
                                    className="input"
                                    placeholder="수원시"
                                    value={addr}
                                    onChange={(e) => setAddr(e.target.value)}
                                    style={{
                                        width: "100%",
                                        padding: "12px 14px",
                                        border: "1px solid #e5e7eb",
                                        borderRadius: 10,
                                        fontSize: 14,
                                        outline: "none",
                                    }}
                                    onFocus={(e) => (e.currentTarget.style.borderColor = "#a5b4fc")}
                                    onBlur={(e) => (e.currentTarget.style.borderColor = "#e5e7eb")}
                                />
                            </div>

                            <div>
                                <label
                                    style={{display: "block", fontSize: 12, color: "#6b7280", marginBottom: 6}}
                                >
                                    새 비밀번호 (선택)
                                </label>
                                <input
                                    className="input"
                                    type="password"
                                    placeholder="새 비밀번호"
                                    value={pw}
                                    onChange={(e) => setPw(e.target.value)}
                                    style={{
                                        width: "100%",
                                        padding: "12px 14px",
                                        border: "1px solid #e5e7eb",
                                        borderRadius: 10,
                                        fontSize: 14,
                                        outline: "none",
                                    }}
                                    onFocus={(e) => (e.currentTarget.style.borderColor = "#a5b4fc")}
                                    onBlur={(e) => (e.currentTarget.style.borderColor = "#e5e7eb")}
                                />
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                gap: 10,
                                marginTop: 16,
                                justifyContent: "flex-end",
                                flexWrap: "wrap",
                            }}
                        >
                            <button
                                className="btn btn-primary"
                                onClick={onSave}
                                style={{
                                    padding: "10px 14px",
                                    borderRadius: 10,
                                    border: "1px solid #4f46e5",
                                    background: "#4f46e5",
                                    color: "#fff",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                    transition: "transform 120ms ease, box-shadow 120ms ease",
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-1px)")}
                                onMouseLeave={(e) => (e.currentTarget.style.transform = "none")}
                            >
                                저장
                            </button>
                            <button
                                className="btn btn-danger"
                                onClick={onDelete}
                                style={{
                                    padding: "10px 14px",
                                    borderRadius: 10,
                                    border: "1px solid #fecaca",
                                    background: "#fee2e2",
                                    color: "#b91c1c",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                    transition: "transform 120ms ease, box-shadow 120ms ease",
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-1px)")}
                                onMouseLeave={(e) => (e.currentTarget.style.transform = "none")}
                            >
                                회원 탈퇴
                            </button>
                        </div>
                    </div>

                </div>

                {/* keyframes (페이지에 1회만 필요) */}
                <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
            </div>
        );
    }