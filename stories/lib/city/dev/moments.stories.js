import MomentStory from '$lib/city/dev/MomentStory.svelte';

// Scenes of the experience on the real page: see dev/moments.js, where each is set up (by the
// name given here). Importing that module would build the city before the page mounts, so the
// names are repeated here. Switching
// stories reloads the frame, since the city builds once per page. The same moments open on the
// site with ?moment=name.
export default {
	title: 'Moments',
	component: MomentStory,
	parameters: { layout: 'fullscreen' },
	args: { live: false },
	argTypes: {
		live: { control: 'boolean', description: 'Keep the city moving instead of holding still' },
		id: { table: { disable: true } }
	}
};

const at = (id, name) => ({ name, args: { id } });

// Dialogs
export const Intro = at('intro', 'Intro');
export const RideOffer = at('offer', 'Ride offer');
// Rides
export const Driving = at('drive', 'Driving');
export const DrivingAtADoor = at('drive-door', 'Driving: stopped at a door');
export const TrainAtAStation = at('train-station', 'The L: arriving at a station');
export const TrainBetweenStations = at('train-between', 'The L: between stations');
