"use client";
import { useEffect } from "react";
export default function RedirectToLogin() {
  useEffect(() => {
    window.location.replace("/app/login/");
  }, []);
  return null;
}
