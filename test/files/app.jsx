import { count, add } from "./parts/count.jsx";
import * as again from "./parts/.././parts/count.jsx";
import "./parts/app.css";

export { add };
export const isSame = again.add === add;
export default ({ label = "app" }) => <p className="from-file">{label} {count}</p>;
