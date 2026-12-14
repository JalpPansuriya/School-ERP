import { create } from 'zustand';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  description?: string;
}

interface ToastState {
  toasts: ToastItem[];
  push: (message: string, variant?: ToastVariant, description?: string) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (message, variant = 'info', description) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set({ toasts: [...get().toasts, { id, message, variant, description }] });
    window.setTimeout(() => {
      set({ toasts: get().toasts.filter((toast) => toast.id !== id) });
    }, 3800);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((toast) => toast.id !== id) }),
}));

export function toast(message: string, variant: ToastVariant = 'info', description?: string) {
  useToastStore.getState().push(message, variant, description);
}

export function comingSoon(feature: string) {
  toast(`${feature} is coming soon`, 'info', 'This part is outside the demo scope.');
}
