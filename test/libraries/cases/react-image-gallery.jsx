import ImageGallery from "react-image-gallery";
import Masonry, { ResponsiveMasonry } from "react-responsive-masonry";
const Gallery = ImageGallery.default ?? ImageGallery;
const items = ["red", "blue"].map(x => {
	const original =
		"data:image/svg+xml," +
		encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="${x}"/></svg>`,
		);
	return { original, thumbnail: original };
});
export const App = () => (
	<>
		<Gallery items={items} slideDuration={0} />
		<ResponsiveMasonry columnsCountBreakPoints={{ 300: 2, 900: 3 }}>
			<Masonry>
				{[1, 2, 3, 4].map(x => (
					<p key={x}>{x}</p>
				))}
			</Masonry>
		</ResponsiveMasonry>
	</>
);
export const steps = [{ send: "[aria-label='Next Slide']" }];
export const wait = 900;
