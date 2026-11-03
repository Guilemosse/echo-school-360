import styles from "./async-state.module.css";

type ErrorStateProps = {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
};

export function ErrorState({
  title = "Não foi possível carregar os dados",
  message = "Tente novamente em instantes.",
  onRetry,
  retryLabel = "Tentar novamente",
}: ErrorStateProps) {
  return (
    <section className={styles.state} role="alert">
      <strong>{title}</strong>
      <p className={styles.description}>{message}</p>
      {onRetry && (
        <button
          type="button"
          className={styles.button}
          onClick={onRetry}
        >
          {retryLabel}
        </button>
      )}
    </section>
  );
}
