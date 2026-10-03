import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { d as Button, f as cn, l as elementAt } from "./router-C1vipjtD.mjs";
import { i as SliderTrack, n as SliderRange, r as SliderThumb, t as Slider$1 } from "../_libs/@radix-ui/react-slider+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/lab-switch-Dt49r68t.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Slider({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Slider$1, {
		className: cn("relative flex h-11 w-full touch-none items-center select-none", className),
		...props,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderTrack, {
			className: "relative h-1.5 w-full grow overflow-hidden rounded-full bg-secondary",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderRange, { className: "absolute h-full bg-primary" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderThumb, { className: "block size-5 rounded-full bg-primary ring-1 ring-background transition-[box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 disabled:pointer-events-none disabled:opacity-50" })]
	});
}
function stableNeutrons(z) {
	if (z <= 20) return z;
	return Math.round(z + .015 * z * z);
}
function stability(z, n) {
	const target = stableNeutrons(z);
	const band = 2 + z / 18;
	const d = Math.abs(n - target);
	if (d <= band * .45) return "Likely stable or long-lived";
	if (d <= band) return "Possibly unstable — near the valley";
	return "Far from stability — would decay quickly";
}
var FEATURED = {
	"1-0": "Protium — ordinary hydrogen.",
	"1-1": "Deuterium — heavy hydrogen, fusion fuel.",
	"1-2": "Tritium — radioactive, 12-year half-life.",
	"6-6": "Carbon-12 — the mass standard.",
	"6-8": "Carbon-14 — cosmogenic dating isotope.",
	"26-30": "Iron-56 — near peak binding energy per nucleon.",
	"53-78": "Iodine-131 — 8-day medical and fission-product isotope.",
	"55-82": "Cesium-137 — 30-year fission product.",
	"92-143": "Uranium-235 — the fissile isotope in power reactors.",
	"92-146": "Uranium-238 — 99.3% of natural uranium."
};
function AtomLab() {
	const [z, setZ] = (0, import_react.useState)(92);
	const [n, setN] = (0, import_react.useState)(143);
	const el = elementAt(z);
	const a = z + n;
	const note = FEATURED[`${z}-${n}`];
	const shells = (0, import_react.useMemo)(() => electronShells(z), [z]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AtomPicture, {
			z,
			n,
			shells
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium tracking-widest text-muted-foreground uppercase",
						children: "Nucleus builder"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 font-display text-4xl font-medium tracking-tight",
						children: [el.symbol, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-2 align-super font-sans text-base text-muted-foreground",
							children: a
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: el.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 font-mono text-sm tabular-nums text-foreground",
						children: [
							"Z ",
							z,
							" · N ",
							n,
							" · A ",
							a
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm leading-relaxed text-muted-foreground",
						children: note ?? stability(z, n)
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mb-1 flex justify-between text-sm",
						children: ["Protons (element)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono tabular-nums text-muted-foreground",
							children: z
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
						min: 1,
						max: 92,
						step: 1,
						value: [z],
						onValueChange: (v) => setZ(v[0] ?? 1)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mb-1 flex justify-between text-sm",
						children: ["Neutrons", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono tabular-nums text-muted-foreground",
							children: n
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
						min: 0,
						max: 160,
						step: 1,
						value: [n],
						onValueChange: (v) => setN(v[0] ?? 0)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						{
							label: "C-12",
							zz: 6,
							nn: 6
						},
						{
							label: "Fe-56",
							zz: 26,
							nn: 30
						},
						{
							label: "I-131",
							zz: 53,
							nn: 78
						},
						{
							label: "U-235",
							zz: 92,
							nn: 143
						},
						{
							label: "U-238",
							zz: 92,
							nn: 146
						}
					].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setZ(s.zz);
							setN(s.nn);
						},
						className: cn("h-9 rounded-full px-3 text-xs font-medium shadow-border-hover hover:bg-accent", z === s.zz && n === s.nn && "bg-primary text-primary-foreground shadow-none"),
						children: s.label
					}, s.label))
				})
			]
		})]
	});
}
function electronShells(z) {
	if (z <= 2) return [Math.min(2, z)];
	if (z <= 10) return [2, Math.min(8, z - 2)];
	if (z <= 18) return [
		2,
		8,
		Math.min(8, z - 10)
	];
	return [
		2,
		8,
		8,
		8
	];
}
function AtomPicture({ z, n, shells }) {
	const protons = Math.min(z, 14);
	const neutrons = Math.min(n, 16);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-card p-4 shadow-border",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 400 400",
			className: "size-full text-primary",
			children: [
				shells.map((count, i) => {
					const r = 78 + i * 28;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "200",
						cy: "200",
						r,
						fill: "none",
						stroke: "currentColor",
						strokeOpacity: "0.28"
					}), Array.from({ length: count }, (_, k) => {
						const ang = k / count * Math.PI * 2 - Math.PI / 2;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: 200 + r * Math.cos(ang),
							cy: 200 + r * Math.sin(ang),
							r: "3.4",
							fill: "currentColor"
						}, k);
					})] }, i);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "200",
					cy: "200",
					r: "34",
					fill: "var(--color-secondary)"
				}),
				Array.from({ length: protons }, (_, i) => {
					const ang = i / protons * Math.PI * 2;
					const rad = 8 + i % 4 * 4.5;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: 200 + rad * Math.cos(ang),
						cy: 200 + rad * Math.sin(ang),
						r: "5",
						fill: "var(--color-foreground)"
					}, `p${i}`);
				}),
				Array.from({ length: neutrons }, (_, i) => {
					const ang = i / neutrons * Math.PI * 2 + .28;
					const rad = 6 + i % 5 * 4.2;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: 200 + rad * Math.cos(ang),
						cy: 200 + rad * Math.sin(ang),
						r: "4.3",
						fill: "var(--color-muted-foreground)"
					}, `n${i}`);
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-center text-xs text-muted-foreground",
			children: "Schematic, not to scale. Bright nucleons are protons; dimmer ones are neutrons."
		})]
	});
}
function FissionLab() {
	const [phase, setPhase] = (0, import_react.useState)("idle");
	const [neutrons, setNeutrons] = (0, import_react.useState)(3);
	const tRef = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		if (phase === "idle" || phase === "split") return;
		let raf = 0;
		let last = performance.now();
		const tick = (now) => {
			const dt = Math.min(.05, (now - last) / 1e3);
			last = now;
			tRef.current += dt;
			const t = tRef.current;
			if (phase === "approach" && t > .9) {
				tRef.current = 0;
				setPhase("excited");
			} else if (phase === "excited" && t > .55) {
				tRef.current = 0;
				setPhase("split");
			}
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [phase]);
	function fire() {
		tRef.current = 0;
		setNeutrons(2 + Math.floor(Math.random() * 2));
		setPhase("approach");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-hidden rounded-xl bg-card shadow-border",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 640 280",
				className: "h-auto w-full text-primary",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
						x: "24",
						y: "36",
						fill: "var(--color-muted-foreground)",
						fontSize: "12",
						fontFamily: "var(--font-mono)",
						children: phase === "split" ? "Kr-92 + Ba-141 + n + ~200 MeV" : "U-235"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Nucleus, { phase }),
					phase === "idle" || phase === "approach" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Incoming, { phase }) : null,
					phase === "split" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fragments, { n: neutrons }) : null
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: fire,
					disabled: phase === "approach" || phase === "excited",
					children: "Fire a slow neutron"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: () => {
						tRef.current = 0;
						setPhase("idle");
					},
					children: "Reset"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						phase === "idle" && "U-235 waits. A thermal neutron can be captured.",
						phase === "approach" && "Neutron approaching the nucleus.",
						phase === "excited" && "U-236 compound nucleus — oscillating, about to split.",
						phase === "split" && `Fragments fly apart. ${neutrons} free neutrons and about 200 MeV of heat.`
					]
				})
			]
		})]
	});
}
function Incoming({ phase }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "36",
		cy: "140",
		r: "6",
		fill: "currentColor",
		children: phase === "approach" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("animate", {
			attributeName: "cx",
			from: "36",
			to: "290",
			dur: "0.9s",
			fill: "freeze"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("animate", {
			attributeName: "cx",
			values: "36;48;36",
			dur: "1.6s",
			repeatCount: "indefinite"
		})
	});
}
function Nucleus({ phase }) {
	if (phase === "split") return null;
	const wobble = phase === "excited";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
		transform: "translate(320 140)",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				rx: wobble ? 46 : 38,
				ry: wobble ? 28 : 36,
				fill: "var(--color-foreground)",
				opacity: "0.92",
				children: wobble ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("animate", {
					attributeName: "rx",
					values: "38;52;30;48;38",
					dur: "0.55s",
					repeatCount: "indefinite"
				}) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "-8",
				cy: "-4",
				r: "7",
				fill: "var(--color-primary)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "10",
				cy: "6",
				r: "6.5",
				fill: "var(--color-muted-foreground)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "4",
				cy: "-10",
				r: "6",
				fill: "var(--color-primary)"
			})
		]
	});
}
function Fragments({ n }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ellipse", {
			cx: "320",
			cy: "140",
			rx: "24",
			ry: "18",
			fill: "var(--color-foreground)",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("animate", {
				attributeName: "cx",
				from: "320",
				to: "150",
				dur: "0.8s",
				fill: "freeze"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("animate", {
				attributeName: "cy",
				from: "140",
				to: "88",
				dur: "0.8s",
				fill: "freeze"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: "118",
			y: "72",
			fill: "var(--color-muted-foreground)",
			fontSize: "11",
			children: "lighter fragment"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ellipse", {
			cx: "320",
			cy: "140",
			rx: "28",
			ry: "20",
			fill: "var(--color-foreground)",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("animate", {
				attributeName: "cx",
				from: "320",
				to: "500",
				dur: "0.8s",
				fill: "freeze"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("animate", {
				attributeName: "cy",
				from: "140",
				to: "196",
				dur: "0.8s",
				fill: "freeze"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: "470",
			y: "230",
			fill: "var(--color-muted-foreground)",
			fontSize: "11",
			children: "heavier fragment"
		}),
		Array.from({ length: n }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("circle", {
			r: "5",
			fill: "currentColor",
			cx: "320",
			cy: "140",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("animate", {
				attributeName: "cx",
				from: "320",
				to: String(240 + i * 80),
				dur: "0.7s",
				fill: "freeze"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("animate", {
				attributeName: "cy",
				from: "140",
				to: String(36 + i * 64),
				dur: "0.7s",
				fill: "freeze"
			})]
		}, i))
	] });
}
var ISOTOPES = [
	{
		id: "i131",
		name: "Iodine-131",
		half: 8,
		unit: "days",
		note: "Thyroid medicine and a short-lived fission product."
	},
	{
		id: "cs137",
		name: "Cesium-137",
		half: 30.1,
		unit: "years",
		note: "A dominant gamma emitter in aged spent fuel."
	},
	{
		id: "c14",
		name: "Carbon-14",
		half: 5730,
		unit: "years",
		note: "Cosmic-ray product used to date organic matter."
	},
	{
		id: "pu239",
		name: "Plutonium-239",
		half: 24110,
		unit: "years",
		note: "Fissile actinide; sets part of the millennial waste clock."
	},
	{
		id: "u235",
		name: "Uranium-235",
		half: 704,
		unit: "million years",
		note: "The rare fissile isotope in natural uranium."
	},
	{
		id: "u238",
		name: "Uranium-238",
		half: 4.47,
		unit: "billion years",
		note: "Age of the Earth, roughly: still here because it barely decays."
	}
];
var N = 144;
function HalfLifeLab() {
	const [iso, setIso] = (0, import_react.useState)(ISOTOPES[1]);
	const [halves, setHalves] = (0, import_react.useState)(0);
	const [playing, setPlaying] = (0, import_react.useState)(false);
	const seeds = (0, import_react.useMemo)(() => Array.from({ length: N }, (_, i) => i * 37 % N / N), []);
	(0, import_react.useEffect)(() => {
		if (!playing) return;
		const t = window.setInterval(() => {
			setHalves((h) => {
				if (h >= 6) {
					setPlaying(false);
					return 6;
				}
				return Math.round((h + .05) * 100) / 100;
			});
		}, 50);
		return () => window.clearInterval(t);
	}, [playing]);
	const remainFrac = Math.pow(.5, halves);
	const remaining = Math.round(N * remainFrac);
	const elapsed = halves * iso.half;
	const elapsedLabel = halves === 0 ? `0 ${iso.unit}` : `${Number(elapsed.toPrecision(3))} ${iso.unit}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: ISOTOPES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setIso(item);
						setHalves(0);
						setPlaying(false);
					},
					className: item.id === iso.id ? "h-9 rounded-full bg-primary px-3 text-xs font-medium text-primary-foreground" : "h-9 rounded-full px-3 text-xs font-medium shadow-border-hover hover:bg-accent",
					children: item.name
				}, item.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-relaxed text-muted-foreground",
				children: iso.note
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl bg-card p-4 shadow-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-12 gap-1.5",
					children: seeds.map((s, i) => {
						const dead = s >= remainFrac;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block aspect-square rounded-full transition-opacity duration-200",
							style: {
								background: dead ? "var(--color-border)" : "var(--color-primary)",
								opacity: dead ? .35 : 1
							}
						}, i);
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Half-lives elapsed",
						value: halves.toFixed(1)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Nuclei remaining",
						value: `${remaining} / ${N}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Clock",
						value: elapsedLabel
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "mb-1 flex justify-between text-sm",
					children: ["Advance time", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono tabular-nums text-muted-foreground",
						children: [halves.toFixed(1), " T½"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
					min: 0,
					max: 6,
					step: .1,
					value: [halves],
					onValueChange: (v) => {
						setPlaying(false);
						setHalves(v[0] ?? 0);
					}
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					onClick: () => {
						if (halves >= 6) setHalves(0);
						setPlaying((p) => !p);
					},
					children: playing ? "Pause" : "Play decay"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: () => {
						setPlaying(false);
						setHalves(0);
					},
					children: "Reset"
				})]
			})
		]
	});
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg bg-secondary px-4 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 font-mono text-sm tabular-nums",
			children: value
		})]
	});
}
var INITIAL = {
	n: .18,
	tfuel: 520,
	tcool: 295,
	rod: 62,
	scram: false
};
function ReactorLab() {
	const sim = (0, import_react.useRef)({ ...INITIAL });
	const [view, setView] = (0, import_react.useState)({ ...INITIAL });
	const [running, setRunning] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		if (!running) return;
		let raf = 0;
		let last = performance.now();
		const loop = (now) => {
			const dt = Math.min(.05, (now - last) / 1e3);
			last = now;
			step(sim.current, dt);
			setView({ ...sim.current });
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	}, [running]);
	const keff = kOf(view);
	const powerPct = view.n * 100;
	const warn = view.tfuel > 900 || view.tcool > 340;
	function setRod(v) {
		sim.current.rod = v;
		sim.current.scram = false;
		setView({ ...sim.current });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-8 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReactorSchematic, {
			rod: view.rod,
			power: view.n,
			hot: warn
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium tracking-widest text-muted-foreground uppercase",
					children: "Control room"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm leading-relaxed text-muted-foreground",
					children: "Pull rods out to raise reactivity. Fuel Doppler and coolant density push back. A scram dumps the rods in. This is a toy — delayed neutrons stretched so you can feel the lag."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
							label: "Power",
							value: `${powerPct.toFixed(0)}%`,
							warn: powerPct > 110
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
							label: "k-eff",
							value: keff.toFixed(4),
							warn: keff > 1.004
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
							label: "Fuel",
							value: `${view.tfuel.toFixed(0)} °C`,
							warn: view.tfuel > 900
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
							label: "Coolant",
							value: `${view.tcool.toFixed(0)} °C`,
							warn: view.tcool > 340
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mb-1 flex justify-between text-sm",
							children: ["Control rod insertion", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono tabular-nums text-muted-foreground",
								children: [view.rod.toFixed(0), "%"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
							min: 0,
							max: 100,
							step: 1,
							value: [view.rod],
							onValueChange: (v) => setRod(v[0] ?? 62)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-1 flex justify-between text-xs text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Withdrawn" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Fully in" })]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => {
								sim.current.scram = true;
								sim.current.rod = 100;
							},
							children: "Scram"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							onClick: () => {
								sim.current = { ...INITIAL };
								setView({ ...INITIAL });
							},
							children: "Reset"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => setRunning((r) => !r),
							children: running ? "Pause" : "Run"
						})
					]
				}),
				warn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-warn",
					children: "Temperatures high — insert rods or scram. In a plant, protection systems would trip."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Around 60% insertion holds this model near 100% power once Doppler settles."
				})
			]
		})]
	});
}
function kOf(s) {
	const rodRho = (52 - s.rod) * 55e-5;
	const doppler = -45e-6 * (s.tfuel - 580);
	const cool = -8e-5 * (s.tcool - 305);
	const scram = s.scram ? -.06 : 0;
	return 1 + rodRho + doppler + cool + scram;
}
function step(s, dt) {
	if (s.scram) s.rod = Math.min(100, s.rod + 80 * dt);
	const rho = kOf(s) - 1;
	s.n += rho / .12 * s.n * dt;
	s.n = Math.max(.002, Math.min(s.n, 1.45));
	const power = s.n;
	s.tfuel += (power * 420 - (s.tfuel - s.tcool) * 1.8) * dt;
	s.tcool += ((s.tfuel - s.tcool) * .55 - (s.tcool - 288) * 1.35) * dt;
}
function Gauge({ label, value, warn }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg bg-secondary px-4 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: cn("mt-1 font-mono text-lg tabular-nums", warn && "text-warn"),
			children: value
		})]
	});
}
function ReactorSchematic({ rod, power, hot }) {
	const insert = rod / 100;
	const glow = .12 + power * .45;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-xl bg-card p-3 shadow-border",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 360 420",
			className: "h-auto w-full",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "48",
					y: "36",
					width: "200",
					height: "300",
					rx: "16",
					fill: "var(--color-secondary)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "64",
					y: "88",
					width: "168",
					height: "200",
					rx: "8",
					fill: "var(--color-primary)",
					opacity: glow
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x: "78",
					y: "78",
					fill: "var(--color-muted-foreground)",
					fontSize: "11",
					children: "core"
				}),
				[
					0,
					1,
					2,
					3,
					4
				].map((i) => {
					const x = 84 + i * 30;
					const y = 88 + insert * 150;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x,
						y,
						width: "10",
						height: "200",
						rx: "2",
						fill: "var(--color-foreground)",
						opacity: "0.85"
					}, i);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M248 160 H300 V88 H328 V200 H300 V168 H248",
					fill: "none",
					stroke: "var(--color-primary)",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "292",
					y: "200",
					width: "44",
					height: "72",
					rx: "6",
					fill: "var(--color-secondary)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x: "286",
					y: "292",
					fill: "var(--color-muted-foreground)",
					fontSize: "10",
					children: "turbine"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "314",
					cy: "236",
					r: "16",
					fill: "none",
					stroke: "var(--color-foreground)",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x: "58",
					y: "360",
					fill: "var(--color-muted-foreground)",
					fontSize: "11",
					children: hot ? "protection margin thin" : "vessel · rods · steam"
				})
			]
		})
	});
}
var LAB_META = [
	{
		id: "atom",
		title: "Nucleus builder",
		dek: "Dial protons and neutrons. Watch the element change."
	},
	{
		id: "halflife",
		title: "Half-life",
		dek: "Watch a sample thin out, isotope by isotope."
	},
	{
		id: "fission",
		title: "Fission event",
		dek: "Fire a neutron at uranium-235."
	},
	{
		id: "reactor",
		title: "Reactor",
		dek: "Steer rods, read k-eff, feel Doppler lag."
	}
];
function LabSwitch({ id }) {
	if (id === "atom") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AtomLab, {});
	if (id === "halflife") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HalfLifeLab, {});
	if (id === "fission") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FissionLab, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReactorLab, {});
}
//#endregion
export { LabSwitch as n, LAB_META as t };
