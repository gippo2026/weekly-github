interface ErrorPanelProps {
  error: Error | null | undefined;
  message: string;
  onRetry: () => void;
}

/** A stable alert region: the live area exists before an error is inserted. */
export function ErrorPanel({ error, message, onRetry }: ErrorPanelProps) {
  return (
    <div role="alert">
      {error && (
        <div className="state-panel error">
          <p>{message}</p>
          <button type="button" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
