function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <circle cx="12" cy="12" r="4" />
      <path strokeLinecap="round" d="M12 2.5v2.2m0 14.6v2.2M4.93 4.93l1.55 1.55m11.04 11.04l1.55 1.55M2.5 12h2.2m14.6 0h2.2M4.93 19.07l1.55-1.55m11.04-11.04l1.55-1.55" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"
      />
    </svg>
  );
}

export default function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === "dark";

  return (
    <button type="button" onClick={onToggle} className="surface-button gap-3 text-white">
      <span className="rounded-full bg-white/10 p-2">
        {isDark ? <SunIcon /> : <MoonIcon />}
      </span>
      <span>{isDark ? "Light mode" : "Dark mode"}</span>
    </button>
  );
}
