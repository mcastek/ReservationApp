import { useState } from "react";
import "./timeInput.style.css";

export default function TimeInput() {
    const [inputValue, setInputValue] = useState<string>();

    console.log(inputValue);

    return (
        <input
            className="time-input"
            type="time"
            max={9}
            onChange={(e) => setInputValue(() => e.target.value)}
        ></input>
    );
}
