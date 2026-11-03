import type { ReactNode } from "react";
import styles from "./async-state.module.css";

type EmptyStateProps = {
  title?: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({
  title = "Nenhum registro encontrado",
  description,
  action,
}: EmptyStateProps) {
  return (
    <section className={styles.state} aria-label={title}>
      <strong>{title}</strong>
      {description && <p className={styles.description}>{description}</p>}
      {action}
    </section>
  );
}
