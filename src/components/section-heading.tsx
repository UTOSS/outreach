import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  index: string;
  label: string;
  title: string;
  description?: string;
  className?: string;
  align?: "left" | "center";
};

export function SectionHeading({
  index,
  label,
  title,
  description,
  className,
  align = "left",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center gap-4",
          align === "center" && "justify-center",
        )}
      >
        <span className="u-label text-[var(--utoss-text)]">{index}</span>
        <span className="h-px w-10 bg-[var(--utoss-border-strong)]" />
        <span className="u-label">{label}</span>
      </div>
      <h2 className="u-heading max-w-3xl">{title}</h2>
      {description ? (
        <p
          className={cn(
            "max-w-2xl text-base leading-7 text-[var(--utoss-muted)] md:text-lg md:leading-8",
            align === "center" && "mx-auto",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
