import * as Lightbox from "@ramka/react/lightbox";
import { PhotoProvider, PhotoView } from "react-photo-view";
import { Img } from "react-image";

const src = c => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='40'><rect width='60' height='40' fill='${c}'/></svg>`;
export const App = () => <>
	<PhotoProvider>{["red", "blue"].map(x => <PhotoView key={x} src={src(x)}><img className="photo" src={src(x)} alt={x}/></PhotoView>)}</PhotoProvider>
	<Img src={["data:,bad", src("green")]} loader={<i>wait</i>} unloader={<i>none</i>}/>
	<Lightbox.Root>{["red", "blue"].map(x => <Lightbox.Item key={x} src={src(x)} alt={x} width={60} height={40}><Lightbox.Trigger className="t"><Lightbox.Media/></Lightbox.Trigger></Lightbox.Item>)}<Lightbox.Portal><Lightbox.Backdrop/><Lightbox.Content><Lightbox.Slides/><Lightbox.Next>next</Lightbox.Next><Lightbox.Counter/><Lightbox.Close>close</Lightbox.Close></Lightbox.Content></Lightbox.Portal></Lightbox.Root>
</>;
export const steps = [{ click: ".photo" }, { key: "ArrowRight" }, { key: "Escape" }];
export const wait = 1000;
