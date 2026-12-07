"use client";

import React, { createContext, useContext, useState } from "react";
import { INITIAL_NOTIFICATIONS, MERCHANT_ACCOUNTS } from "@/data/mockData";

export type EnvironmentMode = "sandbox" | "live";
export type LocaleCode = "EN" | "FR" | "ES" | "DE" | "IT" | "PT";

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  tone: "success" | "brand" | "warning";
}

interface ToastItem {
  id: string;
  message: string;
  tone?: "default" | "success" | "warning";
}

interface WorkspaceContextValue {
  envMode: EnvironmentMode;
  setEnvMode: (mode: EnvironmentMode) => void;
  locale: LocaleCode;
  setLocale: (loc: LocaleCode) => void;
  activeAccountId: string;
  setActiveAccountId: (id: string) => void;
  activeAccount: (typeof MERCHANT_ACCOUNTS)[number];
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  showToast: (message: string, tone?: ToastItem["tone"]) => void;
  toasts: ToastItem[];
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [envMode, setEnvMode] = useState<EnvironmentMode>("sandbox");
  const [locale, setLocale] = useState<LocaleCode>("EN");
  const [activeAccountId, setActiveAccountId] = useState<string>(MERCHANT_ACCOUNTS[0].id);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [commandOpen, setCommandOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const activeAccount =
    MERCHANT_ACCOUNTS.find((a) => a.id === activeAccountId) ?? MERCHANT_ACCOUNTS[0];

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const showToast = (message: string, tone: ToastItem["tone"] = "default") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  return (
    <WorkspaceContext.Provider
      value={{
        envMode,
        setEnvMode,
        locale,
        setLocale,
        activeAccountId,
        setActiveAccountId,
        activeAccount,
        notifications,
        markAllNotificationsRead,
        commandOpen,
        setCommandOpen,
        showToast,
        toasts,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return ctx;
}
