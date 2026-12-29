import { useState } from "react";
import { RiHome2Line } from "@remixicon/react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { Camera } from "react-feather";
import ReactCountryFlag from "react-country-flag";
import Avatar from "boring-avatars";
export const App = () => {
	const [on, set] = useState(false);
	const size = on ? 40 : 20;
	return (
		<>
			<button onClick={() => set(!on)}>size</button>
			<RiHome2Line size={size} color="red" />
			<SiGithub size={size} title="GitHub" />
			<Camera size={size} />
			<ReactCountryFlag countryCode={on ? "CH" : "IR"} />
			{["beam", "marble", "pixel", "ring"].map(x => (
				<Avatar key={x} name={on ? "Ann" : "Bob"} variant={x} size={size} />
			))}
		</>
	);
};
export const steps = [{ click: "button" }, { click: "button" }];
