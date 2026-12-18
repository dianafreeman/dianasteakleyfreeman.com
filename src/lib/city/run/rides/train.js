import { V, say } from '../../core/env.js';
import { S } from '../../core/copy.js';
import { camera } from '../../core/renderer.js';
import { CONTENT } from '../../content/places.js';
import { H } from '../../threlte/handles.js';
import { L } from '../../plan.js';
import { OV_DIR } from '../../camera/cameras.js';
import { begin, clamp, finish, hideStop, live, setSub, showHud, showStop } from './ride.js';

// Riding the L: the train runs from the station nearest the place to the next, stops, and offers
// to ride on or get off. Seen from its front window (the kit's cab, world/elevated.js, on a rig
// that follows the camera), or from above and behind.

// The eye at the lead car's front window, and the gaze ahead, above the deck; and the view from
// behind the train.
const CAB = { ahead: 0.95, eye: L.trainY + 0.56, look: L.trainY + 0.5, far: 3.2 },
	BEHIND = { back: 3.0, eye: L.deckY + 1.8, look: L.deckY + 0.6 };
const showCab = (on) =>
	H.cab.traverse((o) => {
		if (o.isMesh) o.visible = on;
	});

// Where along the loop each station is. The train stops with its front window partway along the
// platform, so the station is in view.
const along = (m, x, z) => {
	let acc = 0,
		best = Infinity,
		at = 0;
	m.segs.forEach((s) => {
		const abx = s.b.x - s.a.x,
			abz = s.b.z - s.a.z,
			k = clamp(((x - s.a.x) * abx + (z - s.a.z) * abz) / (s.l * s.l), 0, 1);
		const d = (s.a.x + abx * k - x) ** 2 + (s.a.z + abz * k - z) ** 2;
		if (d < best) {
			best = d;
			at = acc + k * s.l;
		}
		acc += s.l;
	});
	return at;
};
const startTrain = (id) =>
	begin((back) => {
		const [lead, tail] = H.train,
			c = CONTENT.find((q) => q.id === id) || CONTENT[0];
		const stopT = H.STATIONS.map((st) => along(lead, st.x, st.z) - 0.35);
		let at = H.STATIONS.reduce(
			(b, st, i) =>
				Math.hypot(st.x - c.x, st.z - c.z) <
				Math.hypot(H.STATIONS[b].x - c.x, H.STATIONS[b].z - c.z)
					? i
					: b,
			0
		);
		const nextOf = (i) => (i + 1) % H.STATIONS.length;
		lead.held = tail.held = true;
		lead.t = stopT[at];
		const T = {
			kind: 'train',
			back,
			view: 'cab',
			snap: true,
			look: V(0, 0, 0),
			eye: V(0, 0, 0),
			state: 'dwell',
			wait: 1.6,
			v: 0,
			target: 0,
			step(dt) {
				if (this.state === 'dwell' && (this.wait -= dt) <= 0) {
					const to = nextOf(at),
						loop = lead.L;
					let d = (((stopT[to] - lead.t) % loop) + loop) % loop;
					if (d < 0.01) d += loop;
					this.target = lead.t + d;
					this.state = 'run';
					setSub(say(S.ride.l.next, { name: H.STATIONS[to].name }));
				} else if (this.state === 'run') {
					const rem = this.target - lead.t,
						ACC = 0.9;
					this.v = Math.min(2.4, this.v + ACC * dt, Math.sqrt(2 * ACC * Math.max(rem, 0)));
					lead.t += Math.min(this.v * dt, rem);
					if (this.target - lead.t < 1e-4) {
						lead.t = this.target;
						this.v = 0;
						this.arrive();
					}
				}
				tail.t = lead.t - H.CAR_GAP;
				H.place(lead, lead.t);
				H.place(tail, tail.t);
				// Camera: the front window, or riding along above and behind. The eye sits on the
				// track itself (just ahead of the lead car, or behind the train), so it never lags
				// into a car; only the gaze is smoothed.
				const p = H.poseAt(lead, lead.t),
					kl = this.snap ? 1 : 1 - Math.exp(-dt * 4);
				let want;
				if (this.view === 'cab') {
					const e = H.poseAt(lead, lead.t + CAB.ahead),
						a = H.poseAt(lead, lead.t + CAB.far);
					this.eye.set(e.x, CAB.eye, e.z);
					want = V(a.x, CAB.look, a.z);
				} else {
					const b = H.poseAt(tail, tail.t - BEHIND.back);
					this.eye.set(b.x, BEHIND.eye, b.z);
					want = V(p.x, BEHIND.look, p.z);
				}
				this.look.lerp(want, kl);
				this.snap = false;
				camera.position.copy(this.eye);
				camera.lookAt(this.look);
				// The front window hangs on the camera.
				const cab = this.view === 'cab';
				if (cab !== this.cabShown) showCab((this.cabShown = cab));
				H.cab.position.copy(camera.position);
				H.cab.quaternion.copy(camera.quaternion);
			},
			arrive() {
				at = nextOf(at);
				this.state = 'arrived';
				showStop(
					S.ride.l.arriving,
					H.STATIONS[at].name,
					say(S.ride.l.rideOn, { name: H.STATIONS[nextOf(at)].name }),
					S.ride.l.getOff
				);
				setSub(H.STATIONS[at].name);
				live(S.ride.l.arriving + ': ' + H.STATIONS[at].name);
			},
			go() {
				if (this.state !== 'arrived') return;
				hideStop();
				this.state = 'dwell';
				this.wait = 0.5;
			},
			off() {
				const st = H.STATIONS[at],
					t = V(st.x, 0.5, Math.min(st.z, 10.5));
				finish({ t, p: t.clone().add(OV_DIR.clone().multiplyScalar(42)) });
			},
			teardown() {
				lead.held = tail.held = false;
				showCab((this.cabShown = false));
			}
		};
		showHud(S.ride.l.title, H.STATIONS[at].name, S.ride.l.exit, true);
		live(S.ride.l.title);
		return T;
	});

export { startTrain };
