import React from "react";

interface SymbolProps {
  variant?: "light" | "dark" | "mono";
  className?: string;
}

/**
 * Interlocking geometric OS7 emblem inspired by the OS7 brand mark.
 */
export function Os7Emblem({
  variant = "light",
  className = "h-8 w-8"
}: SymbolProps) {
  const isMono = variant === "mono";
  const isDark = variant === "dark";

  const primaryColor = isMono ? "currentColor" : isDark ? "#FAF8F5" : "#202020";
  const accentColor = isMono ? "currentColor" : "#C65D25";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Interlocking geometric charcoal / ivory bracket */}
      <path
        d="M38 18H88L80.5 30.5H43.5L29.5 54.5H55L47.8 67H10.5L32.8 27C34.8 23.4 36.4 18 38 18Z"
        fill={primaryColor}
      />
      {/* Interlocking angled orange 7 */}
      <path
        d="M46 38H88L80.5 50.5L59.8 86H45L65.7 50.5H39.2L46 38Z"
        fill={accentColor}
      />
    </svg>
  );
}

/**
 * Bold OS7. wordmark matching the cap-height and weight of PromptlyWordmark.
 */
export function Os7Wordmark({
  variant = "light",
  size = "md"
}: {
  variant?: "light" | "dark" | "mono";
  size?: "sm" | "md";
}) {
  const isMono = variant === "mono";
  const isDark = variant === "dark";
  const textColor = isMono
    ? "text-current"
    : isDark
      ? "text-[#FAF8F5]"
      : "text-[#202020]";
  const accentFill = isMono ? "currentColor" : "#C65D25";
  const textSize =
    size === "sm"
      ? "text-[17px] sm:text-[19px]"
      : "text-[18.5px] sm:text-[21px]";
  const sevenSize =
    size === "sm"
      ? "h-[14px] w-[18px] sm:h-[15.5px] sm:w-[20px]"
      : "h-[15px] w-[19px] sm:h-[17px] sm:w-[22px]";

  return (
    <span
      className={`inline-flex items-baseline font-sans font-extrabold tracking-[-0.04em] leading-none select-none ${textColor} ${textSize}`}
    >
      <span>OS</span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 26 20"
        fill="none"
        aria-hidden="true"
        className={`ml-[0.5px] translate-y-[0.5px] ${sevenSize}`}
      >
        {/* Bold angled 7 */}
        <path
          d="M1 1.5H17.5L8.2 18.5H2.8L10.8 5.2H1V1.5Z"
          fill={accentFill}
        />
        {/* Bold OS7 dot */}
        <circle cx="20.5" cy="15.2" r="3.4" fill={accentFill} />
      </svg>
    </span>
  );
}

export function PromptlySymbol({
  variant = "light",
  className = "h-8 w-8"
}: SymbolProps) {
  const isMono = variant === "mono";
  const isDark = variant === "dark";

  const frameColor = isMono ? "currentColor" : isDark ? "#FAF8F5" : "#202020";
  const windowColor = isDark ? "#202020" : "#FAF8F5";
  const tailColor = isMono ? "currentColor" : "#C65D25";
  const chevronColor = isMono ? "currentColor" : isDark ? "#E9A66B" : "#C65D25";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M25 11H61C80.5 11 92 22.8 92 41.5C92 60.2 80.5 72 61 72H38.5L40.5 60H59C70.6 60 77.5 52.4 77.5 41.5C77.5 30.6 70.6 24 59 24H34.2L26.4 58H15.2L25 11Z"
        fill={frameColor}
      />
      {!isMono && (
        <path
          d="M34.2 24H59C70.6 24 77.5 30.6 77.5 41.5C77.5 52.4 70.6 60 59 60H26.4L34.2 24Z"
          fill={windowColor}
        />
      )}
      <path
        d="M14.4 62.5H36.8C34.2 74.4 23.8 84.6 8.8 89.2C7.3 89.6 6.4 88.2 7.1 86.8L14.4 62.5Z"
        fill={tailColor}
      />
      <path
        d="M46.2 33.8L37.4 41.5L46.2 49.2"
        stroke={chevronColor}
        strokeWidth="4.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M57.8 33.8L66.6 41.5L57.8 49.2"
        stroke={chevronColor}
        strokeWidth="4.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface WordmarkProps {
  variant?: "light" | "dark" | "mono";
  className?: string;
}

export function PromptlyWordmark({
  variant = "light",
  className = "text-[21px]"
}: WordmarkProps) {
  const isMono = variant === "mono";
  const isDark = variant === "dark";
  const textColor = isMono
    ? "text-current"
    : isDark
      ? "text-[#FAF8F5]"
      : "text-[#202020]";
  const accentColor = isMono ? "text-current" : "text-[#C65D25]";

  return (
    <span
      className={`font-sans font-extrabold tracking-[-0.035em] leading-none select-none ${textColor} ${className}`}
    >
      Promptl<span className={accentColor}>y</span>
    </span>
  );
}

interface BrandLockupProps {
  variant?: "light" | "dark";
  showOs7Prefix?: boolean;
  size?: "sm" | "md";
}

export function PromptlyBrandLockup({
  variant = "light",
  showOs7Prefix = true,
  size = "md"
}: BrandLockupProps) {
  const isDark = variant === "dark";
  const symbolSize =
    size === "sm" ? "h-6 w-6 sm:h-7 sm:w-7" : "h-7 w-7 sm:h-8 sm:w-8";
  const wordSize =
    size === "sm"
      ? "text-[17px] sm:text-[19px]"
      : "text-[18.5px] sm:text-[21px]";

  return (
    <span className="inline-flex items-center gap-1.5 sm:gap-2.5 select-none">
      {showOs7Prefix && (
        <>
          <span className="inline-flex items-center gap-1 sm:gap-1.5">
            <Os7Emblem variant={variant} className={symbolSize} />
            <Os7Wordmark variant={variant} size={size} />
          </span>
          <span
            aria-hidden="true"
            className={`text-sm font-semibold leading-none ${
              isDark ? "text-white/45" : "text-[#716A63]"
            }`}
          >
            ×
          </span>
        </>
      )}

      <span className="inline-flex items-center gap-1 sm:gap-1.5">
        <PromptlySymbol variant={variant} className={symbolSize} />
        <PromptlyWordmark variant={variant} className={wordSize} />
      </span>
    </span>
  );
}
