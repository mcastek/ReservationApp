import { useState } from "react";
import "./timeInput.style.css";
import Button from "../buttons/button/button";

interface TimePickerProps {
    value: String;
    onChange: (v: string) => void;
}

export default function TimeInput() {
    const [inputValue, setInputValue] = useState<string>("");

    return (
        <div id="time-widget" className="input-wrapper">
            <input
                type="time"
                onChange={(e) => setInputValue(() => e.target.value)}
                value={inputValue}
            />
            <button className="button-input-picker" popoverTarget="time-picker">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="time-input--icon"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                    />
                </svg>
            </button>
            <TimePicker
                value={inputValue ?? "00:00"}
                onChange={(time) => setInputValue(time)}
            />
        </div>
    );
}

function TimePicker({ value, onChange }: TimePickerProps) {
    const [hourSelected, minuteSelected] = value.split(":");

    const hours = Array.from({ length: 24 }, (_, h) =>
        String(h).padStart(2, "0"),
    );

    const minutes = Array.from({ length: Math.floor(60 / 15) }, (_, m) =>
        String(m * 15).padStart(2, "0"),
    );

    // functions for assigning hours and minutes
    const handleSelectHour = (hour: string) => {
        onChange(`${hour}:${minuteSelected ?? "00"}`);
    };

    const handleSelectMinute = (minute: string) => {
        onChange(`${hourSelected}:${minute}`);
    };

    return (
        <div id="time-picker" className="time-picker-container" popover="auto">
            <div className="time-picker-labels">
                <p>Godz.</p>
                <p>min.</p>
            </div>
            <div className="time-picker-columns">
                <div className="time-picker--list">
                    {hours.map((hour) => (
                        <Button
                            intent={hour === hourSelected ? "filled" : "ghost"}
                            size={"lg"}
                            radius={"md"}
                            className={hour === hourSelected ? "selected" : ""}
                            key={hour}
                            onClick={() => handleSelectHour(hour)}
                            defaultValue={hourSelected}
                        >
                            {hour}
                        </Button>
                    ))}
                </div>
                <div className="time-picker--list">
                    {minutes.map((minute) => (
                        <Button
                            intent={
                                minute === minuteSelected ? "filled" : "ghost"
                            }
                            size={"lg"}
                            radius={"md"}
                            className={
                                minute === minuteSelected ? "selected" : ""
                            }
                            key={minute}
                            onClick={() => handleSelectMinute(minute)}
                            defaultValue={minuteSelected}
                        >
                            {minute}
                        </Button>
                    ))}
                </div>
            </div>
        </div>
    );
}
