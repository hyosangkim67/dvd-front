import React from "react";
import { Navigate } from "react-router-dom";
import { getEmail } from "./api";

export default function Protected({ children }) {
    const loggedIn = !!getEmail();   // <- 이메일 있으면 로그인 상태로 간주
    return loggedIn ? children : <Navigate to="/login" replace />;
}