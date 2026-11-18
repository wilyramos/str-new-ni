// File: frontend/components/ui/Logo.tsx
type LogoProps = {
    color?: "black" | "white";
    size?: number;
};

export default function Logo({ color = "black", size = 24 }: LogoProps) {
    const isWhite = color === "white";

    return (
        <div className="inline-flex items-center gap-2 shrink-0 select-none">
            <svg
                width={size}
                height={size}
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <rect
                    width="32"
                    height="32"
                    rx="8"
                    className={isWhite ? "fill-white" : "fill-neutral-900"}
                />
                <path
                    d="M10 10.5H22M10 16H19M10 21.5H22"
                    stroke={isWhite ? "#171717" : "#FFFFFF"}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                />
            </svg>
            <span
                style={{ fontSize: `${Math.round(size * 0.85)}px` }}
                className={`font-bold tracking-tight leading-none ${
                    isWhite ? "text-white" : "text-text-primary"
                }`}
            >
                Ereni
            </span>
        </div>
    );
}