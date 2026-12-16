import {
    buttonIconVariants,
    type ButtonIconProps,
} from "./buttonIcon.variants";

export default function ButtonIcon({
    children,
    intent,
    anchorName,
    size,
    roundedFull,
    disabled,
    style,
    ...props
}: ButtonIconProps) {
    const AnchorStyle = {
        ...style,
        "--anchor-name": anchorName ?? "none",
    } as React.CSSProperties & Record<`--${string}`, string>;

    return (
        <button
            className={`${buttonIconVariants({ intent, size, roundedFull, disabled })}`}
            disabled={disabled}
            style={AnchorStyle}
            {...props}
        >
            {children}
        </button>
    );
}
