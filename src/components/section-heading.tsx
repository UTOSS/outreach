import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  index: string;
  label: string;
  className?: string;
  align?: "left" | "center";
};

export function SectionHeading({
  index,
  label,
  className,
  align = "left",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      <h2 className="u-heading">
        <span className="text-[var(--utoss-muted)] opacity-60">{index}.</span>{" "}
        {label}
      </h2>
    </div>
  );
}
