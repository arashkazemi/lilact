import { Container, MuteButton, PlayButton, createPlayer } from "@videojs/react";
import { Video, videoFeatures } from "@videojs/react/video";
const { Player, usePlayer } = createPlayer({ features: videoFeatures });
const State = () => (
	<i>
		{String(usePlayer(x => x.paused))} {String(usePlayer(x => x.muted))}
	</i>
);
export const App = () => (
	<Player>
		<Container>
			<Video src="data:," muted />
			<PlayButton id="play" />
			<MuteButton id="mute" />
			<State />
		</Container>
	</Player>
);
export const steps = [{ click: "#mute" }, { click: "#mute" }];
export const wait = 700;
