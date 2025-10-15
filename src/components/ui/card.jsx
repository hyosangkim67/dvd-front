import React from "react";

export function Card({ className = "", children, style }) {
    return (
        <div
            className={className}
            style={{
                border: "1px solid #e5e7eb",
                borderRadius: 8,
                background: "#fff",
                ...style,
            }}
        >
            {children}
        </div>
    );
}
