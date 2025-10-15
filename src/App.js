// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import SiteHeader from "./components/SiteHeader";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import ItemPage from "./pages/ItemPage";
import CartPage from "./pages/CartPage";
import MyPage from "./pages/MyPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ItemDetailPage from "./pages/ItemDetailPage";
import Protected from "./Protected";
import OrderPage from "./pages/OrderPage";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


export default function App() {
    return (
        <BrowserRouter>
            <div className="app">
                <SiteHeader />

                <main className="app-main">
                    <div className="app-content">
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/items/:id" element={<ItemDetailPage />} />
                            <Route path="/items" element={<ItemPage />} />
                            <Route path="/cart" element={<Protected><CartPage /></Protected>} />
                            <Route path="/me" element={<Protected><MyPage /></Protected>} />
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/signup" element={<SignupPage />} />
                            <Route path="/orders" element={<Protected><OrderPage /></Protected>} />
                        </Routes>
                    </div>
                </main>

                <Footer />
                <ToastContainer
                    position="top-right"
                    autoClose={2500}
                    hideProgressBar
                    newestOnTop
                    closeOnClick
                    pauseOnHover
                    draggable
                />
            </div>
        </BrowserRouter>
    );
}
