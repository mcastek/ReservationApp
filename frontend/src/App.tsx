import Button from "./components/buttons/button/button";
import ButtonIcon from "./components/buttons/buttonIcon/buttonIcon";
import TimeInput from "./components/time input/timeInput";
import Tooltip from "./components/tooltip/tooltip";

function App() {
    return (
        <>
            <div style={{ padding: "64px", display: "flex" }}>
                <ButtonIcon
                    id="test-button"
                    anchorName="--test"
                    intent={"ghost"}
                    size={"normal"}
                >
                    {
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                            className="icon"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Z"
                            />
                        </svg>
                    }
                </ButtonIcon>
                <Tooltip anchorName="--test">Test tooltip</Tooltip>
                <TimeInput />
                <Button intent={"filled"} size={"xl"} radius={"sm"} disabled>
                    Test
                </Button>
            </div>
        </>
    );
}

export default App;
