"use client";
import { AnimatePresence, motion } from "framer-motion";

type Props = {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  risk?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Modal confirmation for destructive actions (cancel booking, delete event). */
export default function ConfirmDialog({ open, title, body, confirmLabel = "Confirm", risk, onConfirm, onCancel }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[95] grid place-items-center bg-ink/40 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel}>
          <motion.div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-body"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.92, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }} transition={{ type: "spring", stiffness: 340, damping: 26 }}
            className="sticker w-full max-w-md p-6">
            <p className="eyebrow mb-2">Please confirm</p>
            <h2 id="confirm-title" className="mb-2 font-display text-2xl font-black tracking-tight text-ink">{title}</h2>
            <p id="confirm-body" className="mb-6 text-sm leading-relaxed text-inksoft">{body}</p>
            <div className="flex gap-3">
              <button type="button" onClick={onCancel} className="btn-ghost flex-1">Keep it</button>
              <button type="button" onClick={onConfirm} className={(risk ? "btn-risk" : "btn-go") + " flex-1"}>{confirmLabel}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
