import { Virtuoso } from "react-virtuoso";

export const App = () => <Virtuoso style={{ height: 200 }} totalCount={500} itemContent={i => <div style={{ height: 20 }}>i{i}</div>} />;

export const steps = [{ scroll: "[data-virtuoso-scroller]", to: 3000 }];
export const wait = 500; // it has longer animations
