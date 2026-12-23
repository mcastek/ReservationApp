import { cva } from "class-variance-authority";

export const buttonVariants = cva("", {
    variants: {
        intent: {},
        size: {},
        roundedFull: {
            false: "",
            true: "rounded-full",
        },
        disabled: {
            false: null,
            true: "disabled",
        },
    },
});
