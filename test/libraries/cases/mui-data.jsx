import { useState } from "react";
import {
	Breadcrumbs,
	Card,
	CardActionArea,
	CardActions,
	CardContent,
	CardHeader,
	Divider,
	Grid,
	ImageList,
	ImageListItem,
	LinearProgress,
	Link,
	Pagination,
	Paper,
	Skeleton,
	Stack,
	Step,
	StepContent,
	StepLabel,
	Stepper,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableFooter,
	TableHead,
	TablePagination,
	TableRow,
	TableSortLabel,
	Typography,
	styled,
	Button,
	Checkbox,
	CircularProgress,
} from "@mui/material";
const Fancy = styled(Paper, { shouldForwardProp: x => x !== "tone" })(({ theme, tone }) => ({
	padding: theme.spacing(2),
	color: tone,
	"&:hover": { color: "blue" },
}));
const all = Array.from({ length: 23 }, (_, id) => ({ id, name: "row " + String(id).padStart(2, "0"), size: (id * 7) % 23 }));
export const App = () => {
	const [order, setOrder] = useState(["name", "asc"]);
	const [page, setPage] = useState(0);
	const [size, setSize] = useState(5);
	const [selected, select] = useState([]);
	const [step, setStep] = useState(0);
	const sign = order[1] === "asc" ? 1 : -1;
	const rows = all.toSorted((a, b) => (a[order[0]] > b[order[0]] ? 1 : -1) * sign).slice(page * size, page * size + size);
	return (
		<>
			<Breadcrumbs separator="-">
				<Link href="#">home</Link>
				<Typography>here</Typography>
			</Breadcrumbs>
			<TableContainer component={Paper}>
				<Table size="small">
					<TableHead>
						<TableRow>
							<TableCell padding="checkbox">
								<Checkbox
									id="all"
									indeterminate={selected.length > 0 && selected.length < all.length}
									checked={selected.length === all.length}
									onChange={event => select(event.target.checked ? all.map(x => x.id) : [])}
								/>
							</TableCell>
							{["name", "size"].map(x => (
								<TableCell key={x} sortDirection={order[0] === x ? order[1] : false}>
									<TableSortLabel
										id={"sort-" + x}
										active={order[0] === x}
										direction={order[0] === x ? order[1] : "asc"}
										onClick={() => setOrder([x, order[0] === x && order[1] === "asc" ? "desc" : "asc"])}
									>
										{x}
									</TableSortLabel>
								</TableCell>
							))}
						</TableRow>
					</TableHead>
					<TableBody>
						{rows.map(x => (
							<TableRow
								key={x.id}
								hover
								selected={selected.includes(x.id)}
								onClick={() => select(old => (old.includes(x.id) ? old.filter(y => y !== x.id) : [...old, x.id]))}
							>
								<TableCell padding="checkbox">
									<Checkbox checked={selected.includes(x.id)} />
								</TableCell>
								<TableCell>{x.name}</TableCell>
								<TableCell align="right">{x.size}</TableCell>
							</TableRow>
						))}
					</TableBody>
					<TableFooter>
						<TableRow>
							<TablePagination
								count={all.length}
								page={page}
								rowsPerPage={size}
								rowsPerPageOptions={[5, 10]}
								onPageChange={(_event, x) => setPage(x)}
								onRowsPerPageChange={event => {
									setSize(Number(event.target.value));
									setPage(0);
								}}
							/>
						</TableRow>
					</TableFooter>
				</Table>
			</TableContainer>
			<Pagination count={10} page={page + 1} onChange={(_event, x) => setPage(Math.min(x - 1, 2))} siblingCount={0} />
			<Stepper activeStep={step} orientation="vertical">
				{["one", "two", "three"].map((x, i) => (
					<Step key={x}>
						<StepLabel optional={i === 2 && "last"} error={i === 1 && step === 1}>
							{x}
						</StepLabel>
						<StepContent>
							<Button id="next" onClick={() => setStep(step + 1)}>
								next
							</Button>
						</StepContent>
					</Step>
				))}
			</Stepper>
			<Grid container spacing={2}>
				{[4, 8].map(x => (
					<Grid key={x} size={{ xs: 12, md: x }}>
						<Card raised={step > 0}>
							<CardActionArea>
								<CardHeader title="card" subheader={x} />
							</CardActionArea>
							<CardContent>{step ? "text" : <Skeleton width={60} />}</CardContent>
							<CardActions>
								<Button size="small">more</Button>
							</CardActions>
						</Card>
					</Grid>
				))}
			</Grid>
			<Stack direction="row" divider={<Divider orientation="vertical" flexItem />}>
				<Fancy tone={step ? "red" : "green"}>fancy</Fancy>
				<Fancy>plain</Fancy>
			</Stack>
			<LinearProgress variant="determinate" value={step * 30} />
			<CircularProgress variant="determinate" value={step * 30} />
			<ImageList cols={2} rowHeight={20}>
				{[1, 2].map(x => (
					<ImageListItem key={x}>
						<img alt="" src="data:," />
					</ImageListItem>
				))}
			</ImageList>
		</>
	);
};
export const steps = [
	{ click: "#sort-size" },
	{ click: "#sort-size" },
	{ click: "tbody tr:nth-child(2)" },
	{ click: "tbody tr:nth-child(4)" },
	{ click: "[aria-label='Go to next page']" },
	{ click: "[role=combobox]" },
	{ click: "[role=option]:has-text('10')" },
	{ click: "[aria-label='Go to page 3']" },
	{ click: "#all" },
	{ click: "#next" },
	{ click: "li ~ li #next, #next >> nth=-1" },
	{ click: "#sort-name" },
];
