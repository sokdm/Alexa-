"use client";

// Cart state with localStorage persistence and a slide-in drawer flag.
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";

export type CartLine = {
  key: string;
  productId: string;
  slug: string;
  nameEs: string;
  nameEn: string;
  sku: string;
  image: string | null;
  priceCents: number;
  size: string | null;
  color: string | null;
  quantity: number;
  maxQuantity: number;
};

type State = { items: CartLine[]; hydrated: boolean; open: boolean };

type Action =
  | { type: "hydrate"; items: CartLine[] }
  | { type: "add"; line: CartLine }
  | { type: "setQuantity"; key: string; quantity: number }
  | { type: "remove"; key: string }
  | { type: "clear" }
  | { type: "open"; open: boolean };

const STORAGE_KEY = "tipicos-alexa-cart";

export function cartKey(productId: string, size: string | null, color: string | null): string {
  return `${productId}|${size ?? ""}|${color ?? ""}`;
}

function clamp(quantity: number, max: number): number {
  return Math.max(1, Math.min(quantity, Math.max(1, max)));
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate":
      return { ...state, items: action.items, hydrated: true };
    case "add": {
      const existing = state.items.find((item) => item.key === action.line.key);
      if (existing) {
        const quantity = clamp(existing.quantity + action.line.quantity, action.line.maxQuantity);
        return {
          ...state,
          open: true,
          items: state.items.map((item) =>
            item.key === action.line.key ? { ...item, quantity, maxQuantity: action.line.maxQuantity } : item,
          ),
        };
      }
      const line = { ...action.line, quantity: clamp(action.line.quantity, action.line.maxQuantity) };
      return { ...state, open: true, items: [...state.items, line] };
    }
    case "setQuantity":
      return {
        ...state,
        items: state.items.map((item) =>
          item.key === action.key ? { ...item, quantity: clamp(action.quantity, item.maxQuantity) } : item,
        ),
      };
    case "remove":
      return { ...state, items: state.items.filter((item) => item.key !== action.key) };
    case "clear":
      return { ...state, items: [] };
    case "open":
      return { ...state, open: action.open };
    default:
      return state;
  }
}

type CartValue = {
  items: CartLine[];
  count: number;
  subtotalCents: number;
  hydrated: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (line: CartLine) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { items: [], hydrated: false, open: false });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as CartLine[]) : [];
      dispatch({ type: "hydrate", items: Array.isArray(parsed) ? parsed : [] });
    } catch {
      dispatch({ type: "hydrate", items: [] });
    }
  }, []);

  useEffect(() => {
    if (state.hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
  }, [state.items, state.hydrated]);

  const openCart = useCallback(() => dispatch({ type: "open", open: true }), []);
  const closeCart = useCallback(() => dispatch({ type: "open", open: false }), []);
  const addItem = useCallback((line: CartLine) => dispatch({ type: "add", line }), []);
  const setQuantity = useCallback((key: string, quantity: number) => dispatch({ type: "setQuantity", key, quantity }), []);
  const removeItem = useCallback((key: string) => dispatch({ type: "remove", key }), []);
  const clearCart = useCallback(() => dispatch({ type: "clear" }), []);

  const value = useMemo<CartValue>(() => {
    const count = state.items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotalCents = state.items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
    return {
      items: state.items,
      count,
      subtotalCents,
      hydrated: state.hydrated,
      isOpen: state.open,
      openCart,
      closeCart,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
    };
  }, [state, openCart, closeCart, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
