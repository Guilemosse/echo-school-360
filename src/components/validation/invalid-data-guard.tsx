"use client";

import { useEffect, useRef, useState } from "react";
import {
  isGuardIgnored,
  isGuardedControl,
  issueOf,
  scanForm,
  syncCustomValidity,
} from "@/lib/validation/form-guard";
import type { FieldIssue } from "@/lib/validation/form-guard";

const MARK = "data-guard-invalid";

function markFields(form: HTMLFormElement | null, issues: FieldIssue[]) {
  form
    ?.querySelectorAll(`[${MARK}]`)
    .forEach((el) => el.removeAttribute(MARK));
  issues.forEach((issue) => issue.element.setAttribute(MARK, "true"));
}


export function InvalidDataGuard() {
  const [issues, setIssues] = useState<FieldIssue[]>([]);
  const activeForm = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    let pendingForm: HTMLFormElement | null = null;
    let pendingControl: HTMLElement | null = null;
    let flushScheduled = false;
    let retried = false;

    function show(form: HTMLFormElement | null, next: FieldIssue[]) {
      activeForm.current = form;
      markFields(form, next);
      setIssues(next);
    }

    function flush() {
      flushScheduled = false;
      const form = pendingForm;
      const control = pendingControl;
      pendingForm = null;
      pendingControl = null;

      if (form) {
        syncCustomValidity(form);
        const next = scanForm(form);

        if (next.length === 0) {
          // Bloqueio causado por uma mensagem antiga já corrigida: reenvia uma vez.
          show(null, []);
          if (!retried && typeof form.requestSubmit === "function") {
            retried = true;
            form.requestSubmit();
            retried = false;
          }
          return;
        }

        show(form, next);
        next[0].element.focus();
        return;
      }

      if (control && isGuardedControl(control)) {
        const issue = issueOf(control);
        if (issue) {
          show(null, [issue]);
          control.focus();
        }
      }
    }

    function onInvalid(event: Event) {
      const target = event.target;
      if (!isGuardedControl(target)) return;

      event.preventDefault();

      if (target.form) pendingForm = target.form;
      else pendingControl = target;

      if (!flushScheduled) {
        flushScheduled = true;
        window.setTimeout(flush, 0);
      }
    }

    
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const button = target.closest("button, input");
      if (
        !(
          button instanceof HTMLButtonElement ||
          button instanceof HTMLInputElement
        )
      ) {
        return;
      }
      if (button.type !== "submit" || button.formNoValidate) return;

      if (button.form && !isGuardIgnored(button.form)) {
        syncCustomValidity(button.form);
      }
    }

    
    function onSubmit(event: Event) {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || isGuardIgnored(form)) return;

      syncCustomValidity(form);
      const next = scanForm(form);

      if (next.length > 0) {
        event.preventDefault();
        event.stopImmediatePropagation();
        show(form, next);
        next[0].element.focus();
        return;
      }

      show(null, []);
    }

    
    function onEdit(event: Event) {
      const form = activeForm.current;
      const target = event.target;
      if (!form || !(target instanceof Element) || target.closest("form") !== form) return;

      syncCustomValidity(form);
      const next = scanForm(form);
      markFields(form, next);
      setIssues(next);
      if (next.length === 0) activeForm.current = null;
    }

    window.addEventListener("invalid", onInvalid, true);
    window.addEventListener("click", onClick, true);
    window.addEventListener("submit", onSubmit, true);
    window.addEventListener("input", onEdit, true);
    window.addEventListener("change", onEdit, true);

    return () => {
      window.removeEventListener("invalid", onInvalid, true);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("submit", onSubmit, true);
      window.removeEventListener("input", onEdit, true);
      window.removeEventListener("change", onEdit, true);
    };
  }, []);

  function dismiss() {
    markFields(activeForm.current, []);
    activeForm.current = null;
    setIssues([]);
  }

  if (issues.length === 0) return null;

  return (
    <aside className="invalid-data-alert" role="alert">
      <div className="invalid-data-alert-header">
        <strong>Dados inválidos</strong>

        <button
          type="button"
          className="invalid-data-alert-close"
          onClick={dismiss}
          aria-label="Fechar alerta de dados inválidos"
        >
          ✕
        </button>
      </div>

      <p>O formulário não foi enviado. Corrija os campos abaixo e tente novamente.</p>

      <ul>
        {issues.map((issue, index) => (
          <li key={`${issue.label}-${index}`}>
            <strong>{issue.label}:</strong> {issue.message}
          </li>
        ))}
      </ul>
    </aside>
  );
}
