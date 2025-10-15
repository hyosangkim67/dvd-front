// src/pages/ItemPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import "../App.css";
import "../index.css";

import { api, CartAPI, fmtError, getRole } from "../api";
import { ProductList } from "../components/ProductList";
import { BsViewList } from "react-icons/bs";
import { LuLayoutList } from "react-icons/lu";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

export default function ItemPage() {
    // 폼/상세 상태
    const [id, setId] = useState("");
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(false);
    const nav = useNavigate();

    // 상단 상태들 근처에 추가
    const [adminQuery, setAdminQuery] = useState("");

// 관리자 전용 검색 결과 (상품명만 포함 여부로 필터)

    const [form, setForm] = useState({
        itemNm: "",
        price: "",
        itemDetail: "",
        stockNumber: "",
        itemSellStatus: "SELL",
        itemImgIds: [],
    });
    const [files, setFiles] = useState([]);

    // 목록 상태
    const [list, setList] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    // UI/필터 상태
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState("recent"); // recent | priceAsc | priceDesc | name | stock
    const [hideSoldOut, setHideSoldOut] = useState(false);
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [viewMode, setViewMode] = useState("grid"); // grid | list

    // 권한
    const isAdmin = getRole() === "ADMIN";

    const setF = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

    useEffect(() => {
        loadList(0);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /** 목록 로드 */
// 기존 loadList 대체
    const loadList = async (p = 0, keyword = "") => {
        try {
            setLoading(true);

            // 서버가 이름 검색을 받는다고 가정: itemNm(혹은 keyword)로 전달
            const params = { page: p, size: 12 };
            const key = keyword.trim();
            if (key) params.itemNm = key;              // <- BE가 itemNm를 쓰면 이대로
            // if (key) params.keyword = key;           // <- BE가 keyword를 쓰면 이 줄로 교체

            const res = await api.get("/api/items", { params });
            const pg = res.data?.result ?? res.data ?? {};
            const content = Array.isArray(pg?.content) ? pg.content : [];
            const serverNumber = typeof pg?.number === "number" ? pg.number : p;
            const serverTotal = typeof pg?.totalPages === "number" ? pg.totalPages : 1;

            // 만약 서버가 itemNm/keyword를 아직 무시한다면 → 프론트에서 한 번 더 필터
            const rows = key
                ? content.filter(it => (it.itemNm || "").toLowerCase().includes(key.toLowerCase()))
                : content;

            // 검색 중이면 페이징 혼란 방지: 1/1 고정 (서버에서 제대로 오면 serverTotal 그대로 써도 OK)
            if (key && rows.length === content.length && serverTotal === 1) {
                setList(rows);
                setPage(0);
                setTotalPages(1);
            } else {
                setList(rows);
                setPage(key ? 0 : serverNumber);
                setTotalPages(key ? serverTotal : serverTotal);
            }
        } catch (e) {
            toast.error(`목록 로드 실패\n${fmtError(e)}`);
        } finally {
            setLoading(false);
        }
    };


    /** 등록 (ADMIN) */
    const onCreate = async () => {
        try {
            setLoading(true);

            const fd = new FormData();
            fd.append(
                "data",
                JSON.stringify({
                    itemNm: form.itemNm,
                    price: Number(form.price),
                    itemDetail: form.itemDetail,
                    stockNumber: Number(form.stockNumber),
                    itemSellStatus: form.itemSellStatus,
                })
            );
            files.forEach((f) => fd.append("images", f));

            const res = await api.post("/api/items", fd); // BFF 경로
            const newId = res.data?.result;
            toast.success(`등록 성공! ID: ${newId}`);
            setId(String(newId));
            setFiles([]);
            await onGet(newId);
            await loadList(page);
        } catch (e) {
            toast.error(`등록 실패\n${fmtError(e)}`);
        } finally {
            setLoading(false);
        }
    };

    /** 상세 조회 */
    const onGet = async (_id) => {
        const targetId = _id ?? id;
        if (!targetId) return toast.error("ID를 입력하세요.");
        try {
            setLoading(true);
            const res = await api.get(`/api/items/${targetId}`); // BFF 경로
            setItem(res.data?.result);
        } catch (e) {
            setItem(null);
            toast.error(`조회 실패\n${fmtError(e)}`);
        } finally {
            setLoading(false);
        }
    };

    /** 수정 (ADMIN) */
    const onUpdate = async () => {
        if (!id) return toast.error("수정할 ID를 입력하세요.");
        try {
            setLoading(true);

            const payload = {
                itemNm: form.itemNm,
                price: Number(form.price),
                itemDetail: form.itemDetail,
                stockNumber: Number(form.stockNumber),
                itemSellStatus: form.itemSellStatus,
                itemImgIds: form.itemImgIds ?? [],
            };

            const fd = new FormData();
            fd.append("data", JSON.stringify(payload));
            files.forEach((f) => fd.append("images", f));

            await api.put(`/api/items/${id}`, fd); // BFF 경로
            toast.success(`수정 성공! ID: ${id}`);
            setFiles([]);
            await onGet(id);
            await loadList(page);
        } catch (e) {
            toast.error(`수정 실패\n${fmtError(e)}`);
        } finally {
            setLoading(false);
        }
    };

    /** 삭제 (ADMIN) */
    const onDelete = async () => {
        if (!id) return toast.error("삭제할 ID를 입력하세요.");

        const result = await Swal.fire({
            title: "정말 삭제할까요?",
            text: "삭제하면 복구할 수 없습니다.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "네, 삭제할게요",
            cancelButtonText: "취소",
        });
        if (!result.isConfirmed) return;

        try {
            setLoading(true);
            await api.delete(`/api/items/${id}`); // BFF
            toast.success("삭제 성공");

            setItem(null);
            setId("");
            setForm({
                itemNm: "",
                price: "",
                itemDetail: "",
                stockNumber: "",
                itemSellStatus: "SELL",
                itemImgIds: [],
            });
            setFiles([]);

            await loadList(page);
        } catch (e) {
            toast.error(`삭제 실패\n${fmtError(e)}`);
        } finally {
            setLoading(false);
        }
    };

    /** 장바구니 담기 */
    const handleAddToCart = async (itemId, count = 1) => {
        try {
            await CartAPI.addItem({ itemId, itemCount: count });
            toast.success("장바구니에 담았습니다!");
        } catch (e) {
            if (e?.response?.status === 401) {
                toast.info("로그인이 필요합니다. 로그인 페이지로 이동합니다.");
                window.location.href = "/login";
                return;
            }
            toast.error(`장바구니 담기 실패\n${fmtError(e)}`);
        }
    };

    /** 카드 클릭 → 상세 */
    const openDetail = (itemId) => {
        nav(`/items/${itemId}`);
    };

    /** 유저용 목록(기존 로직 유지) */
    const viewList = useMemo(() => {
        const q = (query || "").toLowerCase().trim();
        const min = minPrice ? Number(minPrice) : null;
        const max = maxPrice ? Number(maxPrice) : null;

        const soldOut = (it) =>
            Number(it?.stockNumber ?? 0) <= 0 || it?.itemSellStatus === "SOLD_OUT";

        return (list || [])
            .filter((it) => (q ? (it.itemNm || "").toLowerCase().includes(q) : true))
            .filter((it) => (hideSoldOut ? !soldOut(it) : true))
            .filter((it) => (min !== null ? Number(it?.price ?? 0) >= min : true))
            .filter((it) => (max !== null ? Number(it?.price ?? 0) <= max : true))
            .sort((a, b) => {
                if (sort === "priceAsc") return (a.price ?? 0) - (b.price ?? 0);
                if (sort === "priceDesc") return (b.price ?? 0) - (a.price ?? 0);
                if (sort === "name") return (a.itemNm ?? "").localeCompare(b.itemNm ?? "");
                if (sort === "stock") return (b.stockNumber ?? 0) - (a.stockNumber ?? 0);
                return 0; // recent(서버순)
            });
    }, [list, query, hideSoldOut, minPrice, maxPrice, sort]);


    return (
        <div className="app-wrap">
            {/* ✅ 컨트롤 바 */}
            <div className="card" style={{ display: "grid", gap: 12 }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                    <input
                        className="input"
                        placeholder="상품명 검색…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        style={{ maxWidth: 220 }}
                    />
                    <select className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
                        <option value="recent">최근순</option>
                        <option value="priceAsc">가격 낮은순</option>
                        <option value="priceDesc">가격 높은순</option>
                        <option value="stock">재고 많은순</option>
                    </select>

                    <label style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <input
                            type="checkbox"
                            checked={hideSoldOut}
                            onChange={(e) => setHideSoldOut(e.target.checked)}
                        />
                        품절 제외
                    </label>

                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <input
                            type="number"
                            className="input"
                            placeholder="최소가"
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                            style={{ width: 100 }}
                        />
                        <span style={{ color: "#9ca3af" }}>~</span>
                        <input
                            type="number"
                            className="input"
                            placeholder="최대가"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            style={{ width: 100 }}
                        />
                    </div>

                    {/* 뷰 토글 */}
                    <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                        <button
                            className={`btn ${viewMode === "grid" ? "btn-primary" : ""}`}
                            onClick={() => setViewMode("grid")}
                            title="그리드"
                        >
                            <BsViewList />
                        </button>
                        <button
                            className={`btn ${viewMode === "list" ? "btn-primary" : ""}`}
                            onClick={() => setViewMode("list")}
                            title="리스트"
                        >
                            <LuLayoutList />
                        </button>
                    </div>
                </div>
            </div>

            {/* ADMIN만 CRUD 보이기 (기존 유지) */}
            {isAdmin && (
                <div className="card" style={{ marginBottom: 14 }}>
                    <h2 style={{ marginTop: 0, marginBottom: 12, fontSize: 16, fontWeight: 700 }}>
                        상품 관리
                    </h2>

                    <div className="form-grid">
                        <label>상품명</label>
                        <input className="input" value={form.itemNm} onChange={setF("itemNm")} />

                        <label>가격</label>
                        <input type="number" className="input" value={form.price} onChange={setF("price")} />

                        <label>재고</label>
                        <input
                            type="number"
                            className="input"
                            value={form.stockNumber}
                            onChange={setF("stockNumber")}
                        />

                        <label>설명</label>
                        <input className="input" value={form.itemDetail} onChange={setF("itemDetail")} />

                        <label>판매 상태</label>
                        <select className="select" value={form.itemSellStatus} onChange={setF("itemSellStatus")}>
                            <option value="SELL">SELL</option>
                            <option value="SOLD_OUT">SOLD_OUT</option>
                        </select>

                        <label>이미지</label>
                        <input
                            className="file"
                            type="file"
                            multiple
                            onChange={(e) => setFiles(Array.from(e.target.files || []))}
                        />
                    </div>

                    <div className="btn-row">
                        <button className="btn btn-primary" onClick={onCreate} disabled={loading}>
                            등록(POST)
                        </button>
                        <button className="btn" onClick={onUpdate} disabled={loading || !id}>
                            수정(PUT)
                        </button>
                        <button className="btn btn-danger" onClick={onDelete} disabled={loading || !id}>
                            삭제(DELETE)
                        </button>
                    </div>
                </div>
            )}


            {/* 목록 (기존 컨테이너 유지) */}
            <div className="card">
                <h2 style={{ marginTop: 0, marginBottom: 12, fontSize: 16, fontWeight: 700 }}>
                    상품 목록
                </h2>
                <ProductList
                    list={viewList}
                    loading={loading}
                    page={page}
                    totalPages={totalPages}
                    onPageChange={loadList}
                    onItemClick={openDetail}
                    onAddToCart={(iid) => handleAddToCart(iid, 1)}
                    viewMode={viewMode}
                />
            </div>
        </div>
    );
}
