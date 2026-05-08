const TONE_CLASSES = {
  success: "border-moss-500/30 bg-moss-500/15 text-white",
  info: "border-aurora-500/30 bg-aurora-500/15 text-white",
  warning: "border-amber-400/30 bg-amber-500/15 text-white",
  error: "border-red-400/30 bg-red-500/15 text-white",
};

export default function ToastStack({ toasts, onDismiss }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 top-4 z-[70] flex w-[min(92vw,380px)] flex-col gap-3"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto rounded-[24px] border px-4 py-4 shadow-glow backdrop-blur-xl ${
            TONE_CLASSES[toast.type] || TONE_CLASSES.info
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <p className="font-display text-base">{toast.title}</p>
              <p className="mt-1 text-sm text-white/85">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-full bg-white/10 p-2 text-white/80 transition hover:bg-white/15"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4"
              >
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
