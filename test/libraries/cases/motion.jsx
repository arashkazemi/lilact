import { useState } from "react";
import { motion, AnimatePresence, Reorder, LayoutGroup } from "motion/react";

export const App = () => {
	const [o, s] = useState(true);
	return (
		<>
			<button id="b" onClick={() => s(!o)}>
				x
			</button>
			<AnimatePresence>
				{o && (
					<motion.div
						key="a"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.1 }}
					>
						m
					</motion.div>
				)}
			</AnimatePresence>
			<motion.p layout style={{ width: o ? 50 : 100 }}>
				l
			</motion.p>
		</>
	);
};

export const steps = [{ click: "#b" }, { click: "#b" }];
export const wait = 700; // it has longer animations
