import { useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

export const App = () => {
	const [l, s] = useState(["a", "b", "c"]);
	return (
		<DragDropContext
			onDragEnd={r => {
				if (!r.destination) return;
				const x = [...l];
				const [y] = x.splice(r.source.index, 1);
				x.splice(r.destination.index, 0, y);
				s(x);
			}}
		>
			<Droppable droppableId="d">
				{p => (
					<div ref={p.innerRef} {...p.droppableProps}>
						{l.map((x, i) => (
							<Draggable key={x} draggableId={x} index={i}>
								{q => (
									<div id={"i" + x} ref={q.innerRef} {...q.draggableProps} {...q.dragHandleProps}>
										{x}
									</div>
								)}
							</Draggable>
						))}
						{p.placeholder}
					</div>
				)}
			</Droppable>
		</DragDropContext>
	);
};

export const steps = [{ focus: "#ia" }, { key: "Space" }, { key: "ArrowDown" }, { key: "Space" }];
