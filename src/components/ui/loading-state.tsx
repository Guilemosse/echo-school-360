import styles from "./async-state.module.css";

type LoadingStateProps = {
  message?: string;
  compact?: boolean;
};

export function LoadingState({
  message = "Carregando informações...",
  compact = false,
}: LoadingStateProps) {
  return (
    <div
      className={`${styles.state} ${compact ? styles.compact : ""}`}
      role="status"
      aria-live="polite"
    >
      <span className={styles.spinner} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
