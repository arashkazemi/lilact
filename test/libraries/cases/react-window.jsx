import { List } from "react-window";

const Row = ({ index, style }) => <div style={style}>r{index}</div>;
export const App = () => <List rowComponent={Row} rowCount={500} rowHeight={20} rowProps={{}} style={{ height: 100 }} />;

export const steps = [{ scroll: "#app > div", to: 900 }];
