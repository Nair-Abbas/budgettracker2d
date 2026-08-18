'use client';

import { ThemeProvider } from "@/components/theme-provider";
import { ToastProvider } from "@/components/toast";
import { PWAProvider } from "@/components/pwa-provider";
import BudgetApp from "@/components/budget-app";

export default function Home() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <PWAProvider>
          <BudgetApp />
        </PWAProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

