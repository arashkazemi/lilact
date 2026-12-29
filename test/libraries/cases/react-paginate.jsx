import { useState } from "react";
import ReactPaginate from "react-paginate";
import OtpInput from "react-otp-input";
const Otp = OtpInput.default ?? OtpInput;
export const App = () => {
	const [page, set] = useState(0);
	const [code, setCode] = useState("");
	return (
		<>
			<ReactPaginate
				pageCount={20}
				pageRangeDisplayed={3}
				marginPagesDisplayed={1}
				forcePage={page}
				onPageChange={x => set(x.selected)}
			/>
			<b>{page}</b>
			<Otp value={code} onChange={setCode} numInputs={4} renderInput={x => <input {...x} />} />
			<b>{code}</b>
		</>
	);
};
export const steps = [
	{ click: "[aria-label='Page 3']" },
	{ click: "[aria-label='Next page']" },
	{ focus: "[aria-label*='character 1']" },
	{ type: "123" },
];
