import { useState } from "react";
import { Camera } from "lucide-react";
import { FaBeer } from "react-icons/fa";
import { Horse, IconContext } from "@phosphor-icons/react";
import { IconHome } from "@tabler/icons-react";
import { BeakerIcon } from "@heroicons/react/24/solid";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCoffee } from "@fortawesome/free-solid-svg-icons";
export const App = () => {
	const [on, set] = useState(false);
	const size = on ? 40 : 20;
	return (
		<>
			<button onClick={() => set(!on)}>size</button>
			<Camera size={size} color="red" />
			<FaBeer size={size} />
			<IconContext.Provider value={{ size, weight: on ? "fill" : "thin" }}>
				<Horse />
			</IconContext.Provider>
			<IconHome size={size} stroke={1} />
			<BeakerIcon width={size} />
			<FontAwesomeIcon icon={faCoffee} spin={on} size="2x" />
		</>
	);
};
export const steps = [{ click: "button" }, { click: "button" }];
