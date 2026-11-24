import styles from "./content-card.module.css";

type ContentCardProps = {
  title: string;
  description: string;
  status?: string;
  children?: React.ReactNode;
};

export function ContentCard({
  title,
  description,
  status,
  children,
}: ContentCardProps) {
  return (
    <article className={styles.card}>
      {status && (
        <span className={styles.status}>
          {status}
        </span>
      )}

      <h3 className={styles.title}>{title}</h3>

      <p className={styles.description}>
        {description}
      </p>

      {children && (
        <div className={styles.content}>{children}</div>
      )}
    </article>
  );
}
