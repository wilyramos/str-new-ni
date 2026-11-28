import { cn } from "@/lib/utils";

export function HeadingH1({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <h1
            className={cn(
                "text-xl md:text-2xl font-bold tracking-tight text-text-secondary",
                " pb-1",
                className
            )}
        >
            {children}
        </h1>
    );
}

export function HeadingH2({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <h2
            className={cn(
                "text-lg md:text-xl font-semibold tracking-tight text-text-tertiary",
                " pl-2",
                className
            )}
        >
            {children}
        </h2>
    );
}
