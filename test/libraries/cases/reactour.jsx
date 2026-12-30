import { useState } from "react";
import { TourProvider, useTour } from "@reactour/tour";

const Main = () => { const { setIsOpen, currentStep, isOpen } = useTour(); return <><button id="go" onClick={() => setIsOpen(true)}>go</button><p id="s1">one</p><p id="s2">two</p><i>{currentStep} {String(isOpen)}</i></>; };
export const App = () => <TourProvider steps={[{ selector: "#s1", content: "First" }, { selector: "#s2", content: ({ currentStep }) => <b>Second {currentStep}</b> }]}><Main/></TourProvider>;
export const steps = [{ click: "#go" }, { key: "ArrowRight" }, { key: "Escape" }];
export const wait = 700;
