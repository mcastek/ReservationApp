import { buttonVariants, type ButtonProps } from "./button.variants";

export default function Button({
    intent,
    size,
    radius,
    disabled,
    children,
    className,
    ...props
}: ButtonProps) {
    return (
        <button
            className={`${className} ${buttonVariants({ intent, size, radius})}`}
            {...props}
            disabled={disabled}
        >
            {children}
        </button>
    );
}
