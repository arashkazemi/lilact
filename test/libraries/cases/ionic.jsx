import { useState } from "react";
import { setupIonicReact, IonApp, IonButton, IonCheckbox, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonList, IonTitle, IonToggle, IonToolbar, IonModal, IonSegment, IonSegmentButton } from "@ionic/react";

setupIonicReact({ animated: false, mode: "md" });
export const App = () => {
	const [n, set] = useState(0);
	const [text, setText] = useState("");
	const [open, setOpen] = useState(false);
	return <IonApp><IonHeader><IonToolbar><IonTitle>T {n}</IonTitle></IonToolbar></IonHeader><IonContent>
		<IonButton id="b" onClick={() => set(x => x + 1)}>more</IonButton><IonButton id="o" onClick={() => setOpen(true)}>open</IonButton>
		<IonList>{Array.from({ length: n + 1 }, (_, i) => <IonItem key={i}><IonLabel>i{i}</IonLabel></IonItem>)}</IonList><IonToggle checked={n > 1}>t</IonToggle><IonCheckbox checked={n > 0} onIonChange={() => set(9)}>c</IonCheckbox>
		<IonInput label="i" value={text} onIonInput={x => setText(x.detail.value)}/><i>{text}</i>
		<IonModal isOpen={open} onDidDismiss={() => setOpen(false)}><p id="in">inside {n}</p></IonModal></IonContent></IonApp>;
};
export const steps = [{ send: "#b" }, { send: "#b" }, { fill: ".native-input", text: "abc" }, { send: "#o" }];
export const wait = 900;
