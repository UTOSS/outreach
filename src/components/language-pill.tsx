export function LanguagePill({
  language,
  inverted = false,
}: {
  language: string;
  inverted?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 text-xs ${
        inverted ? "text-white/70" : "text-[var(--utoss-muted)]"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          inverted ? "bg-white/70" : "bg-[var(--utoss-muted)]"
        }`}
      />
      <span>{language}</span>
    </div>
  );
}
