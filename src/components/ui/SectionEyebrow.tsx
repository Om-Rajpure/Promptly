type SectionEyebrowProps = {
  label: string;
  tone?: "light" | "dark";
};

export function SectionEyebrow({
  label,
  tone = "light"
}: SectionEyebrowProps) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="h-[2px] w-6 rounded-full bg-[#C65D25]"
      />
      <span
        className={`font-mono text-[11px] font-semibold uppercase tracking-[0.16em] ${
          tone === "dark" ? "text-[#E9A66B]" : "text-[#A94B1C]"
        }`}
      >
        {label}
      </span>
    </div>
  );
}
