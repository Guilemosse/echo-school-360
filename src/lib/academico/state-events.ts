export const ACADEMIC_DATA_CHANGED_EVENT =
  "echo-school:academic-data-changed";

export function notifyAcademicDataChanged(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(
    new CustomEvent(ACADEMIC_DATA_CHANGED_EVENT),
  );
}

export function subscribeAcademicDataChanged(
  callback: () => void,
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener(
    ACADEMIC_DATA_CHANGED_EVENT,
    callback,
  );

  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(
      ACADEMIC_DATA_CHANGED_EVENT,
      callback,
    );

    window.removeEventListener("storage", callback);
  };
}
