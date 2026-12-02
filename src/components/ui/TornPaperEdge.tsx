type TornPaperEdgeProps = {
  position: "top" | "bottom";
  fillColor?: string;
  className?: string;
};

export function TornPaperEdge({
  position,
  fillColor = "#FAF8F5",
  className = ""
}: TornPaperEdgeProps) {
  const isTop = position === "top";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-full overflow-hidden leading-none select-none ${className}`}
    >
      <svg
        viewBox="0 0 1440 56"
        preserveAspectRatio="none"
        className={`block h-8 w-full sm:h-11 lg:h-14 ${isTop ? "" : "rotate-180"}`}
      >
        <path
          d="M0,0 L1440,0 L1440,22 L1392,16 L1338,31 L1284,18 L1220,38 L1162,24 L1106,42 L1042,19 L985,35 L924,14 L860,39 L795,21 L734,44 L672,18 L610,36 L548,15 L485,40 L422,22 L364,45 L302,19 L238,37 L176,16 L112,34 L54,20 L0,30 Z"
          fill={fillColor}
        />
      </svg>
    </div>
  );
}
