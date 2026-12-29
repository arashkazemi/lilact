import { useState } from "react";
import { DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, closestCenter } from "@dnd-kit/core";
import { SortableContext, useSortable, arrayMove, verticalListSortingStrategy, sortableKeyboardCoordinates } from "@dnd-kit/sortable";

const It = ({ id }) => {
	const { attributes, listeners, setNodeRef, transform } = useSortable({ id });
	return (
		<div
			id={"i" + id}
			ref={setNodeRef}
			style={{ height: 30, transform: transform ? "translateY(" + Math.round(transform.y) + "px)" : undefined }}
			{...attributes}
			{...listeners}
		>
			{id}
		</div>
	);
};
export const App = () => {
	const [l, s] = useState(["a", "b", "c"]);
	const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
	return (
		<DndContext
			sensors={sensors}
			collisionDetection={closestCenter}
			onDragEnd={({ active, over }) =>
				over && active.id !== over.id && s(x => arrayMove(x, x.indexOf(active.id), x.indexOf(over.id)))
			}
		>
			<SortableContext items={l} strategy={verticalListSortingStrategy}>
				{l.map(x => (
					<It key={x} id={x} />
				))}
			</SortableContext>
		</DndContext>
	);
};

export const steps = [
	{
		drag: [
			[20, 15],
			[20, 50],
			[20, 78],
		],
	},
	{ focus: "#ib" },
	{ key: "Space" },
	{ key: "ArrowDown" },
	{ key: "Space" },
];
