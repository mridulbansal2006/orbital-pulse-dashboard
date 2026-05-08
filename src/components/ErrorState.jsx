export default function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  compact = false,
}) {
  return (
    <div
      className={`rounded-[26px] border border-red-400/25 bg-red-500/10 ${
        compact ? "p-4" : "p-6"
      }`}
    >
      <div className="flex items-start gap-4">
        <div className="mt-1 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-red-500/15 text-red-100">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-5 w-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v4m0 4h.01M10.29 3.86l-7.23 12.5A1 1 0 003.93 18h16.14a1 1 0 00.87-1.64l-7.23-12.5a1 1 0 00-1.74 0z"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="font-display text-lg text-white">{title}</h3>
          <p className="mt-2 text-sm text-red-100/80">
            {message || "Please try again."}
          </p>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="surface-button mt-4 text-white"
            >
              Retry
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
