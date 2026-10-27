export const SHARED_STATE_CHANGE_EVENT =
  "echo-school:shared-state-change";

type SharedStateChange = {
  key: string;
};

export function writeSharedStorage(
  key: string,
  value: string
) {
  window.localStorage.setItem(key, value);
  window.dispatchEvent(
    new CustomEvent<SharedStateChange>(
      SHARED_STATE_CHANGE_EVENT,
      {
        detail: { key },
      }
    )
  );
}

export function subscribeToSharedStorage(
  key: string,
  listener: () => void
) {
  function handleStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) {
      listener();
    }
  }

  function handleSameTabChange(event: Event) {
    const change =
      event as CustomEvent<SharedStateChange>;

    if (change.detail?.key === key) {
      listener();
    }
  }

  window.addEventListener("storage", handleStorage);
  window.addEventListener(
    SHARED_STATE_CHANGE_EVENT,
    handleSameTabChange
  );

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(
      SHARED_STATE_CHANGE_EVENT,
      handleSameTabChange
    );
  };
}
