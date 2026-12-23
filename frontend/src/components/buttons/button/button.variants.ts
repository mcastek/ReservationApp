import { cva, type VariantProps } from "class-variance-authority";
import "./button.style.css";

export const buttonVariants = cva("button", {
    variants: {
        intent: {
            filled: "filled",
            ghost: "ghost",
        },
        size: {
            xl: "size-xl",
            lg: "size-lg",
            md: "size-md",
            sm: "size-sm",
        },
        radius: {
            full: "radius-full",
            md: "radius-md",
            sm: "radius-sm",
        },
    },
    defaultVariants: {
        intent: "filled",
        size: "lg",
        radius: "md",
    },
});

type ButtonVariantsProps = VariantProps<typeof buttonVariants>;

export interface ButtonProps
    extends
        React.ButtonHTMLAttributes<HTMLButtonElement>,
        Omit<ButtonVariantsProps, "intent" | "size" | "radius">,
        Required<Pick<ButtonVariantsProps, "intent" | "size" | "radius">> {
    children: React.ReactNode;
}
