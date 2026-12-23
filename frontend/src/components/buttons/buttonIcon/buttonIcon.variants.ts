import { cva, type VariantProps } from "class-variance-authority";
import "./buttonIcon.styles.css";

export const buttonIconVariants = cva("buttonIcon", {
    variants: {
        intent: {
            primary: "",
            ghost: "ghost",
        },
        size: {
            mini: "mini",
            normal: "normal",
        },
        roundedFull: {
            false: "",
            true: "rounded-full",
        },
        disabled: {
            false: null,
            true: "disabled",
        },
    },
    compoundVariants: [
        { intent: "ghost", size: "mini", roundedFull: false },
        { intent: "ghost", size: "mini", roundedFull: true },
    ],
    defaultVariants: {
        intent: "primary",
        size: "normal",
        roundedFull: false,
        disabled: false,
    },
});

type ButtonIconVariantProps = VariantProps<typeof buttonIconVariants>;

export interface ButtonIconProps
    extends
        Omit<ButtonIconVariantProps, "intent" | "disabled">,
        Required<Pick<ButtonIconVariantProps, "intent">>,
        React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
    anchorName?: `--${string}`;
}
