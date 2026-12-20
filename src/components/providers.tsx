"use client";

// Client-side provider stack: translations, cart, toasts, and the preloader.
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { I18nProvider } from "@/i18n";
import { CartProvider } from "@/store/cart";
import { Preloader } from "@/components/ui";

type ToastVariant = "success" | "error" | "info";
type ToastItem = { id: number; message: string; variant: ToastVariant };
type ToastValue = { toast: (message: string, variant?: ToastVariant) => void };

const ToastContext = createContext<ToastValue | null>(null);

function ToastViewport({ items }: { items: ToastItem[] }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[80] flex flex-col items-center gap-2 px-4 md:bottom-6 md:left-auto md:right-6 md:items-end">
      <AnimatePresence>
        {items.map((item) => {
          const Icon = item.variant === "error" ? AlertTriangle : item.variant === "info" ? Info : CheckCircle2;
          const tone =
            item.variant === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-gold/40 bg-white text-ink";
          return (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              role="status"
              className={`pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl ${tone}`}
            >
              <Icon size={18} className={item.variant === "error" ? "text-red-600" : "text-magenta"} />
              <span>{item.message}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const toast = useCallback((message: string, variant: ToastVariant = "success") => {
    counter.current += 1;
    const id = counter.current;
    setItems((previous) => [...previous.slice(-3), { id, message, variant }]);
    window.setTimeout(() => {
      setItems((previous) => previous.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport items={items} />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <CartProvider>
        <ToastProvider>
          <Preloader />
          {children}
        </ToastProvider>
      </CartProvider>
    </I18nProvider>
  );
}
