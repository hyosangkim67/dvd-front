// src/components/Footer.jsx
import React from "react";

export default function Footer() {
    return (
        <footer
            style={{
                marginTop: "20px",
                width: 1000,             // 고정 폭
                maxWidth: "100%",        // 화면이 더 좁으면 자동 줄어듦 (반응형 안전장치)
                margin: "10px auto",     // 중앙 정렬
                padding: "0 16px",
                textAlign: "center",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",


            }}
        >
            {/* 상단 라인 */}
            <div
                style={{
                    height: 2,
                    background:
                        "linear-gradient(90deg, #a78bfa 0%, #60a5fa 50%, #34d399 100%)",
                    opacity: 0.6,
                }}
            />

            {/* ✨ 고정 폭 컨테이너 */}
            <div style={{ maxWidth: 980, margin: "10px", padding: "0 16px" }}>
                <div
                    style={{
                        fontSize: 13,
                        color: "#6b7280",
                        letterSpacing: 0.2,
                        display: "inline-flex",
                        gap: 10,
                        alignItems: "center",
                    }}
                >
                    <a
                        title="GitHub"
                        style={iconLinkStyle}
                        href="https://github.com/mbc-group-4-two/mbc-dvd-market"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                        >
                            <path
                                d="M12 .5a12 12 0 0 0-3.79 23.4c.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.83 1.23 1.83 1.23 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.75-1.6-2.67-.3-5.48-1.34-5.48-5.96 0-1.32.47-2.39 1.24-3.23-.12-.3-.54-1.52.12-3.16 0 0 1.01-.32 3.3 1.23a11.4 11.4 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.66 1.64.24 2.86.12 3.16.77.84 1.24 1.91 1.24 3.23 0 4.63-2.81 5.65-5.49 5.95.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z"/>
                        </svg>
                    </a>
                    <span>Juno</span>
                    <span style={{opacity: 0.4}}>•</span>
                    <span>Jaesang</span>
                    <span style={{opacity: 0.4}}>•</span>
                    <span>Chaeha</span>
                </div>
            </div>
        </footer>
    );
}

const iconLinkStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 28,
    height: 28,
    borderRadius: 8,
    color: "#374151",
    background: "#f3f4f6",
    border: "1px solid #e5e7eb",
    transition: "transform .15s ease, box-shadow .15s ease",
    textDecoration: "none",
    boxShadow: "0 1px 0 rgba(0,0,0,.03)",
};