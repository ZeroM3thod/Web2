"use client";
import { createContext, useContext, useState, useCallback, useEffect } from "react";

type ToastType = "default" | "ok" | "err";
interface ToastState { message: string; type: ToastType; show: boolean }

const ToastContext = createContext<{
  showToast: (msg: string, type?: ToastType) => void;
} | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastState>({
    message: "", type: "default", show: false,
  });

  const showToast = useCallback((msg: string, type: ToastType = "default") => {
    setToast({ message: msg, type, show: true });
    setTimeout(() => setToast((t) => ({ ...t, show: false })), 3200);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className={`toast-container ${toast.show ? "show" : ""} ${toast.type}`}
      >
        {toast.message}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be inside ToastProvider");
  return ctx.showToast;
}