import "./tooltip.styles.css";

interface TooltipProps extends React.HTMLAttributes<HTMLDivElement> {
    anchorName: `--${string}`;
    children: React.ReactNode;
}

export default function Tooltip({
    anchorName,
    children,
    style,
    ...props
}: TooltipProps) {
    const AnchorStyle = {
        ...style,
        "--anchor-name": anchorName ?? "none",
    } as React.CSSProperties & Record<`--${string}`, string>;
    return (
        <div
            className="tooltip"
            {...props}
            style={AnchorStyle}
        >
            {children}
        </div>
    );
}
