import { useState } from "react";
import dayjs from "dayjs";
import { DataGrid } from "@mui/x-data-grid";
import { DateCalendar, DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
const rows = Array.from({ length: 30 }, (_, i) => ({ id: i, name: `name ${30 - i}`, age: (i * 7) % 40 }));
export const App = () => {
	const [day, set] = useState(dayjs("2026-05-04"));
	return (
		<LocalizationProvider dateAdapter={AdapterDayjs}>
			<DatePicker value={day} onChange={set} />
			<DateCalendar value={day} onChange={set} />
			<b id="day">{day.format("YYYY-MM-DD")}</b>
			<div style={{ height: 300, width: 500 }}>
				<DataGrid
					rows={rows}
					columns={[
						{ field: "name", width: 150, editable: true },
						{ field: "age", width: 100 },
					]}
					checkboxSelection
					pageSizeOptions={[10]}
					initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
				/>
			</div>
		</LocalizationProvider>
	);
};
export const steps = [
	{ click: ".MuiDateCalendar-root [role=gridcell]:text-is('12')" },
	{ click: "[aria-label='Next month']" },
	{ click: "[role=columnheader][data-field=age]" },
	{ click: "[data-rowindex='1'] input" },
	{ click: "[aria-label='Go to next page']" },
	{ doubleClick: "[data-rowindex='11'] [data-field=name]" },
	{ key: "Escape" },
];
export const wait = 900;
