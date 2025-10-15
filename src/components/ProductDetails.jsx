import React from "react";
import { imgUrl } from "../api";

export function ProductDetails({ item }) {
    return (
        <div>
            <div style={{ marginBottom: 12 }}>
                <div><b>ID:</b> {item.id}</div>
                <div><b>상품명:</b> {item.itemNm}</div>
                <div><b>가격:</b> {item.price}</div>
                <div><b>재고:</b> {item.stockNumber}</div>
                <div><b>상태:</b> {item.itemSellStatus}</div>
            </div>

            {!!item.itemImgDtoList?.length && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                    {item.itemImgDtoList.map((img) => (
                        <figure key={img.id} style={{ margin: 0 }}>
                            <img
                                src={imgUrl(img.imgUrl)}
                                alt={img.oriImgName}
                                style={{ width: 160, height: 120, objectFit: "cover", borderRadius: 6, border: "1px solid #ddd" }}
                                onError={(e) => {
                                    e.currentTarget.src =
                                        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4=";
                                }}
                            />
                            <figcaption style={{ fontSize: 12, color: "#666" }}>
                                {img.repImgYn === "Y" ? "대표" : "이미지"} (id: {img.id})
                            </figcaption>
                        </figure>
                    ))}
                </div>
            )}
        </div>
    );
}