"use client";

import { useEffect } from "react";

export function AuthLoginShell({ innerHtml }: { innerHtml: string }) {
  useEffect(() => {
    document.documentElement.classList.add("__variable_4cba68");
    document.body.classList.add("min-h-full");
    document.body.style.fontFamily = 'Inter, "Inter Fallback", system-ui, sans-serif';
    const forms = Array.from(document.querySelectorAll("form"));
    const onSubmit = (e: Event) => {
      e.preventDefault();
    };
    forms.forEach((f) => f.addEventListener("submit", onSubmit));
    return () => {
      document.documentElement.classList.remove("__variable_4cba68");
      document.body.classList.remove("min-h-full");
      document.body.style.fontFamily = "";
      forms.forEach((f) => f.removeEventListener("submit", onSubmit));
    };
  }, []);

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10"
      dangerouslySetInnerHTML={{ __html: innerHtml }}
    />
  );
}
