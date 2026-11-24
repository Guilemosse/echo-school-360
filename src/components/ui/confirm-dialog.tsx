
"use client";

import { useEffect } from "react";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "primary" | "danger";
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "primary",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        background: "rgba(11, 31, 42, 0.65)",
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
        style={{
          width: "100%",
          maxWidth: 460,
          padding: 24,
          borderRadius: 24,
          background: "var(--echo-v2-surface, #ffffff)",
          color: "var(--echo-v2-ink, #1d3341)",
          boxShadow: "0 28px 80px rgba(9, 32, 43, 0.28)",
        }}
      >
        <h2
          id="confirm-dialog-title"
          style={{ margin: "0 0 12px", fontSize: 20 }}
        >
          {title}
        </h2>

        <p
          id="confirm-dialog-message"
          style={{
            margin: "0 0 24px",
            color: "var(--echo-v2-muted, #586d77)",
            fontSize: 14,
            lineHeight: 1.6,
          }}
        >
          {message}
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={onCancel}
            style={{
              padding: "10px 16px",
              border: "1px solid var(--echo-v2-border, #dce7e7)",
              borderRadius: 12,
              background: "#FFFFFF",
              color: "var(--echo-v2-ink, #1d3341)",
              cursor: "pointer",
            }}
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            style={{
              padding: "10px 16px",
              border: "1px solid transparent",
              borderRadius: 12,
              background: variant === "danger" ? "#B42318" : "var(--echo-v2-teal, #237c80)",
              color: "#FFFFFF",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
