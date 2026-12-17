import {
	CanvasTexture,
	Color,
	ExtrudeGeometry,
	Group,
	Mesh,
	MeshBasicMaterial,
	PlaneGeometry,
	SRGBColorSpace,
	Shape
} from '../core/three.js';

const labelTex = (W, H, draw) => {
	const cv = document.createElement('canvas');
	cv.width = W;
	cv.height = H;
	const g2 = cv.getContext('2d');
	draw(g2, W, H);
	const t = new CanvasTexture(cv);
	t.colorSpace = SRGBColorSpace;
	t.anisotropy = 8;
	return t;
};
const SANS = "'Instrument Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif",
	SERIF = "'Fraunces Variable', Georgia, 'Times New Roman', serif";
const spaced = (g2, text, cx, cy, sp) => {
	const ws = [...text].map((ch) => g2.measureText(ch).width),
		tot = ws.reduce((a, b) => a + b, 0) + sp * (text.length - 1),
		maxW = g2.canvas.width * 0.9,
		k = Math.min(1, maxW / tot);
	g2.save();
	g2.translate(cx, cy);
	g2.scale(k, 1);
	let x = -tot / 2;
	g2.textAlign = 'left';
	[...text].forEach((ch, i) => {
		g2.fillText(ch, x, 0);
		x += ws[i] + sp;
	});
	g2.restore();
};
const plaque = (g, tex, w, h, x, y, z, base = 1, ry = 0) => {
	const sg = new Group();
	sg.position.set(x, y, z);
	sg.rotation.y = ry;
	const m = new MeshBasicMaterial({
		map: tex,
		color: new Color(base, base, base),
		transparent: true,
		polygonOffset: true,
		polygonOffsetFactor: -3,
		polygonOffsetUnits: -3
	});
	sg.add(new Mesh(new PlaneGeometry(w, h), m));
	g.add(sg);
	return { sg, m, base };
};
const pediment = (g, x, y, z, W, D, rh, m) => {
	const sh = new Shape();
	sh.moveTo(-W / 2, 0);
	sh.lineTo(W / 2, 0);
	sh.lineTo(0, rh);
	sh.closePath();
	const geo = new ExtrudeGeometry(sh, { depth: D, bevelEnabled: false });
	geo.translate(0, 0, -D / 2);
	const mesh = new Mesh(geo, m);
	mesh.position.set(x, y, z);
	mesh.castShadow = mesh.receiveShadow = true;
	g.add(mesh);
	return mesh;
};

export { labelTex, SANS, SERIF, spaced, plaque, pediment };
