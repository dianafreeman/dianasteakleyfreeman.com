// What the builders make for the city, in the order they make it. They add to this instead of to
// the scene, which it stands in for (`add` takes several objects and returns itself, like a
// three.js parent), so they stay plain functions that touch nothing when imported. core/merge.js
// folds the list down, and app/World.svelte mounts what is left into the city's scene with Threlte.
const parts = {
	list: [],
	add(...objs) {
		this.list.push(...objs);
		return this;
	}
};

export { parts };
