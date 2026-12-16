import ModelStage from '$lib/city/dev/ModelStage.svelte';
import { bus, car, sailboat, tourBoat, waterTaxi } from './vehicles.js';

// The city's vehicles one at a time. Each story's defaults are what the city uses; the controls
// change the options passed to the builder. Drag to turn the model.

const water = '#3d6f9e';
const stage = (build, ground) => (options) => ({
	Component: ModelStage,
	props: { build, options, ground }
});
const color = { control: 'color' };

export default {
	title: 'City/Vehicles',
	parameters: { layout: 'fullscreen' }
};

export const Car = {
	render: stage(car),
	args: { color: '#e27d6a', taxi: false },
	argTypes: { color }
};

export const Taxi = {
	render: stage(car),
	args: { color: '#f2c94c', taxi: true },
	argTypes: { color }
};

export const DriveCar = {
	name: 'Drive car (the ride)',
	render: stage(car),
	args: { color: '#3f7d5c', taxi: false },
	argTypes: { color }
};

export const Bus = {
	render: stage(bus),
	args: { color: '#f4f1ec', stripe: '#3c6fb4' },
	argTypes: { color, stripe: color }
};

export const Sailboat = {
	render: stage(sailboat, water),
	args: { hull: '#f4f1ec', band: '#2f4f7a', deck: '#c9a27a', sail: '#fbf7ef', jib: '#f2ece0' },
	argTypes: { hull: color, band: color, deck: color, sail: color, jib: color }
};

export const TourBoat = {
	render: stage(tourBoat, water),
	args: { color: '#f4f1ec', band: '#2a3f6e', trim: '#3c6fb4' },
	argTypes: { color, band: color, trim: color }
};

export const WaterTaxi = {
	render: stage(waterTaxi, water),
	args: { color: '#f2c94c', band: '#1d1f26', roof: '#f7dc7c' },
	argTypes: { color, band: color, roof: color }
};
