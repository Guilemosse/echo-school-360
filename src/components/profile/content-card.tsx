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
    <article
      style={{
        padding: 20,
        border: "1px solid #e0e6ee",
        borderRadius: 12,
        background: "#fff",
      }}
    >
      {status && (
        <span
          style={{
            display: "inline-block",
            marginBottom: 12,
            padding: "5px 8px",
            borderRadius: 20,
            background: "#eef7f3",
            color: "#36765f",
            fontSize: 9,
            fontWeight: 800,
          }}
        >
          {status}
        </span>
      )}

      <h3
        style={{
          margin: "0 0 8px",
          color: "#14284c",
          fontSize: 15,
        }}
      >
        {title}
      </h3>

      <p
        style={{
          margin: 0,
          color: "#718096",
          fontSize: 12,
          lineHeight: 1.6,
        }}
      >
        {description}
      </p>
    {children && (
      <div style={{marginTop: 14}}>{children}</div>
    )}
    </article>
  );
}
