import LazyLoad, { forceCheck } from "react-lazyload";
import handleViewport, { useInViewport, InView } from "react-in-viewport";
import { useRef } from "react";

const Seen = () => { const ref = useRef(null); const { inViewport, enterCount } = useInViewport(ref, {}, { disconnectOnLeave: false }, {}); return <p ref={ref}>{String(inViewport)} {enterCount}</p>; };
const Block = handleViewport(({ forwardedRef, inViewport }) => <p ref={forwardedRef}>{String(inViewport)}</p>);
export const App = () => <><Seen/><div id="s" style={{ height: 1500 }}/><LazyLoad height={50} once><b>lazy</b></LazyLoad><Block/></>;
export const steps = [{ scroll: "html", to: 1400 }, { scroll: "html", to: 0 }];
