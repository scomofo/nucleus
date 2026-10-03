import { i as __toESM } from "../_runtime.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { o as require_jsx_runtime, r as Slot, s as require_react } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, v as createFileRoute, x as useRouter, y as createRootRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TriangleAlert, r as Menu, t as X } from "../_libs/lucide-react.mjs";
import { a as union, i as string, n as number, r as object, t as literal } from "../_libs/zod.mjs";
import { a as DialogPortal, i as DialogOverlay, n as DialogClose, o as DialogTitle, r as DialogContent, s as DialogTrigger, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { n as Root$1, t as Indicator } from "../_libs/radix-ui__react-progress.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/utils-C_uf36nf.js
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/router-C1vipjtD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: errorMessage(error)
			})
		]
	});
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[color,background-color,box-shadow,transform,opacity] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 disabled:pointer-events-none disabled:opacity-50 active:not-disabled:scale-[0.96] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground hover:bg-primary/90",
			secondary: "bg-secondary text-secondary-foreground shadow-border hover:bg-accent",
			outline: "bg-transparent text-foreground shadow-border-hover hover:bg-accent",
			ghost: "text-foreground hover:bg-accent",
			link: "text-primary underline-offset-4 hover:underline active:scale-100"
		},
		size: {
			default: "h-11 px-4",
			sm: "h-9 rounded-sm px-3 text-sm",
			lg: "h-12 px-5 text-base",
			icon: "size-11"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
function Button({ className, variant, size, asChild = false, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		...props
	});
}
function Progress({ className, value = 0, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Root$1, {
		className: cn("relative h-1.5 w-full overflow-hidden rounded-full bg-secondary", className),
		value,
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Indicator, {
			className: "size-full flex-1 bg-primary transition-transform duration-200 ease-out",
			style: { transform: `translateX(-${100 - (value ?? 0)}%)` }
		})
	});
}
var Sheet = Dialog;
var SheetTrigger = DialogTrigger;
var SheetPortal = DialogPortal;
function SheetOverlay({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {
		className: cn("fixed inset-0 z-50 bg-background/80", className),
		...props
	});
}
function SheetContent({ className, children, side = "right", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		className: cn("fixed z-50 flex h-full w-80 max-w-full flex-col bg-card p-6 shadow-border", side === "right" ? "inset-y-0 right-0" : "inset-y-0 left-0", className),
		...props,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
			className: "absolute top-4 right-4 inline-flex size-11 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:outline-none",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sr-only",
				children: "Close"
			})]
		})]
	})] });
}
function SheetHeader({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex flex-col gap-1.5 pr-8", className),
		...props
	});
}
function SheetTitle({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
		className: cn("font-display text-lg font-medium", className),
		...props
	});
}
var MODULES = [
	{
		id: "atom",
		number: "01",
		title: "The atom",
		dek: "Mass hides in a marble-sized nucleus. Chemistry lives in the empty space around it.",
		minutes: 12,
		lab: "atom",
		sections: [
			{
				heading: "A century-old picture",
				body: ["The idea that matter is made of atoms is about 2,400 years old. The structure of the atom — a tiny, dense nucleus circled by electrons — is barely a century old, and it is the entire reason nuclear energy exists.", "An atom is almost empty space. If the nucleus were a marble, the nearest electron would sit roughly a football field away. Nearly all of the mass lives in that marble: protons (positive charge) and neutrons (no charge), held by the strong nuclear force."]
			},
			{
				heading: "Protons name the element",
				body: ["The number of protons is the element. One proton is hydrogen, six is carbon, twenty-six is iron, ninety-two is uranium. Neutrons are ballast. Carbon-12 has six neutrons; carbon-14 has eight. Same chemistry, different nucleus — that is an isotope.", "Write an isotope as the element plus the mass number A (protons + neutrons). Uranium-235 is 92 protons and 143 neutrons. Uranium-238 has three extra neutrons. Those three neutrons are the difference between the isotope that most power reactors actually fission and the one that mostly just sits there."]
			},
			{
				heading: "Binding energy is the fuel",
				body: ["The strong force glues nucleons together, but protons also repel electrically. In small nuclei the glue wins easily. In large nuclei such as uranium, the balance is precarious. That precariousness is the resource.", "When nucleons bind, a tiny bit of mass converts to energy (E = mc²). Iron-56 sits near the peak of binding energy per nucleon — the most tightly bound common nucleus. Splitting nuclei heavier than iron, or fusing nuclei lighter than iron, releases stored energy. The sun fuses. Power reactors split."],
				callout: {
					title: "Scale",
					body: "The mass defect in one fissioning U-235 nucleus is about 0.1% of its mass. That sliver becomes ~200 MeV of kinetic energy and radiation — enough, per kilogram, to rival thousands of tonnes of coal."
				}
			}
		],
		quiz: [
			{
				id: "a1",
				prompt: "What determines which chemical element an atom is?",
				choices: [
					"The number of neutrons",
					"The number of protons",
					"The number of electrons in the outer shell",
					"The atom’s total mass number A"
				],
				answer: 1,
				why: "Proton number (Z) is the element. Neutrons make isotopes; electrons govern chemistry and charge state."
			},
			{
				id: "a2",
				prompt: "Uranium-235 and uranium-238 are different because they have different:",
				choices: [
					"Proton counts",
					"Electron shell structures",
					"Neutron counts",
					"Chemical reactivities in water"
				],
				answer: 2,
				why: "Both have 92 protons (they are uranium). U-235 has 143 neutrons; U-238 has 146."
			},
			{
				id: "a3",
				prompt: "Why does splitting a uranium nucleus release energy?",
				choices: [
					"The fragments are more tightly bound, so mass converts to energy",
					"Electrons fall into lower orbitals",
					"The strong force is turned off",
					"Neutrons decay into protons instantly"
				],
				answer: 0,
				why: "Fragments sit higher on the binding-energy curve than uranium. The mass difference appears as kinetic energy and radiation."
			},
			{
				id: "a4",
				prompt: "Where is nearly all of an atom’s mass?",
				choices: [
					"Spread evenly through the electron cloud",
					"In the nucleus",
					"In chemical bonds",
					"In the outermost electrons"
				],
				answer: 1,
				why: "Protons and neutrons are about 1,800 times heavier than an electron. The nucleus is tiny and holds the mass."
			}
		]
	},
	{
		id: "radioactivity",
		number: "02",
		title: "Radioactivity",
		dek: "Unstable nuclei rearrange. Half-life measures the pace, not the danger by itself.",
		minutes: 14,
		lab: "halflife",
		sections: [
			{
				heading: "Decay is a nuclear rearrangement",
				body: ["Some nuclei are unstable. They shed particles or photons until they reach a more stable configuration. That process is radioactive decay, and it is a property of the nucleus — heat, pressure, and chemistry barely touch it.", "Three common forms matter for radiation protection. Alpha: a helium nucleus (two protons, two neutrons) ejected. Heavy and slow; stopped by paper or skin, dangerous if inhaled or swallowed. Beta: a neutron becomes a proton (or vice versa) and ejects an electron or positron; plastic or thin metal stops it. Gamma: a high-energy photon, highly penetrating; lead or thick concrete for shielding."]
			},
			{
				heading: "Half-life is a clock, not a verdict",
				body: ["Half-life is the time for half of a sample to decay. Iodine-131: eight days. Cesium-137: thirty years. Uranium-238: 4.5 billion years. A short half-life means intense activity now. A long one means the substance is barely radioactive — but it lasts.", "That tradeoff is why used reactor fuel is ferociously hot in the first years (short-lived fission products) and then, after a few centuries, is dominated by longer-lived actinides. Intensity and duration move in opposite directions."],
				callout: {
					title: "Units, briefly",
					body: "Activity is becquerels (decays per second). Dose — what a body absorbs, weighted by radiation type — is sieverts. Average natural background is about 3 mSv/year. A transatlantic flight is tens of microsieverts. A banana is not a serious source, but potassium-40 in food is a useful reminder that we live in a radioactive world."
				}
			},
			{
				heading: "Natural and made",
				body: ["Radon from uranium in rock is the largest typical dose for many people. Carbon-14, made by cosmic rays, dates organic matter. Potassium-40 is in every cell. Reactors and weapons tests added fission products to the inventory; medicine uses short-lived isotopes on purpose because they vanish quickly after the scan or therapy.", "Shielding, distance, and time are the three practical controls. Alpha on the skin is a non-event; the same alpha in a lung is not. Context is the whole subject."]
			}
		],
		quiz: [
			{
				id: "r1",
				prompt: "Which radiation is stopped by a sheet of paper but is hazardous if inhaled?",
				choices: [
					"Gamma",
					"Neutron",
					"Alpha",
					"X-ray"
				],
				answer: 2,
				why: "Alpha particles are helium nuclei — massive, slow, and easily stopped, which also means they dump their energy in a small volume of tissue if they get inside the body."
			},
			{
				id: "r2",
				prompt: "A short half-life usually means:",
				choices: [
					"The material is harmless",
					"High activity now, gone sooner",
					"It cannot be shielded",
					"It must be an actinide"
				],
				answer: 1,
				why: "Decay rate and longevity trade off. I-131 is intense and brief; U-238 is weak and geological."
			},
			{
				id: "r3",
				prompt: "After two half-lives, what fraction of the original nuclei remain?",
				choices: [
					"None",
					"One half",
					"One quarter",
					"One eighth"
				],
				answer: 2,
				why: "Each half-life leaves 50% of what was there. Two half-lives: 25%."
			},
			{
				id: "r4",
				prompt: "Which statement about dose is most accurate?",
				choices: [
					"Becquerels already tell you the biological harm",
					"Sieverts estimate harm to tissue, weighted by radiation type",
					"All radiation at a given activity is equally dangerous",
					"Shielding does not change dose"
				],
				answer: 1,
				why: "Activity (Bq) counts decays. Equivalent dose (Sv) folds in radiation weighting and absorbed energy."
			}
		]
	},
	{
		id: "fission",
		number: "03",
		title: "Fission",
		dek: "A slow neutron, an unstable drop, two fragments, a few extra neutrons, and heat.",
		minutes: 12,
		lab: "fission",
		sections: [{
			heading: "The drop that splits",
			body: ["In 1938 Hahn, Meitner, and Strassmann showed that uranium can split. A slow neutron is absorbed by uranium-235. The nucleus becomes uranium-236 for an instant, oscillates like a liquid drop, and divides into two lighter nuclei — fission fragments — plus two or three free neutrons and a flash of energy.", "Typical fragment pairs are uneven: something near krypton and something near barium, not two equal halves. The fragments are born neutron-rich and highly radioactive. That is why used fuel is hot. For the first centuries, the fragments — not leftover uranium — dominate the radiation."]
		}, {
			heading: "Where 200 MeV comes from",
			body: ["The fragments are more tightly bound than the original uranium. About 0.1% of the uranium atom’s mass appears as kinetic energy of the fragments (which slam into the fuel and become heat) plus neutrons and gamma rays. One kilogram of U-235 fully fissioned yields roughly as much energy as 2,700 tonnes of coal.", "Only a few isotopes fission readily with slow (thermal) neutrons: U-235, plutonium-239, uranium-233. Natural uranium is 99.3% U-238, which mostly does not fission with slow neutrons, and 0.7% U-235. Most power reactors therefore use fuel enriched to about 3–5% U-235."],
			callout: {
				title: "Prompt vs delayed",
				body: "Almost all fission neutrons appear instantly. A small fraction — under 1% — are delayed, emitted seconds later by certain fragments. Reactors are steered with those delayed neutrons. Weapons are a different geometry, enrichment, and timescale."
			}
		}],
		quiz: [
			{
				id: "f1",
				prompt: "What typically initiates fission of U-235 in a thermal reactor?",
				choices: [
					"A gamma ray",
					"A slow neutron",
					"A high-energy electron",
					"A collision with another uranium nucleus"
				],
				answer: 1,
				why: "U-235 has a large fission cross-section for thermal (slow) neutrons. That is why reactors use a moderator."
			},
			{
				id: "f2",
				prompt: "Natural uranium is mostly:",
				choices: [
					"U-235",
					"Pu-239",
					"U-238",
					"U-233"
				],
				answer: 2,
				why: "About 99.3% U-238 and 0.7% U-235. Enrichment raises the U-235 fraction for light-water reactors."
			},
			{
				id: "f3",
				prompt: "The heat in a reactor core comes primarily from:",
				choices: [
					"Burning zirconium cladding",
					"Kinetic energy of fission fragments slowing in the fuel",
					"Electric currents in the coolant",
					"Decay of uranium-238 alone"
				],
				answer: 1,
				why: "Fragments carry most of the ~200 MeV and thermalize in the ceramic pellet within micrometres."
			},
			{
				id: "f4",
				prompt: "Why is used fuel intensely radioactive at first?",
				choices: [
					"Leftover U-238 is a strong gamma emitter",
					"Zirconium becomes plutonium",
					"Fission fragments are neutron-rich and decay rapidly",
					"The moderator is activated into uranium"
				],
				answer: 2,
				why: "Fragments sit far from stability. Their short-lived decays make the first years of spent fuel very hot."
			}
		]
	},
	{
		id: "chain",
		number: "04",
		title: "Chain reactions",
		dek: "k = 1 is a steady reactor. Geometry, delayed neutrons, and control rods keep it there.",
		minutes: 14,
		lab: "reactor",
		sections: [{
			heading: "The multiplication factor",
			body: ["The extra neutrons from one fission can split other U-235 nuclei. If each fission causes, on average, exactly one more fission, the chain is self-sustaining: critical. The multiplication factor k equals 1.", "If k is less than 1, the chain dies (subcritical). If k is greater than 1, power rises (supercritical). A nuclear explosion is a prompt-supercritical chain in a carefully assembled mass, running away in microseconds. A reactor is designed so that operators and automatic systems steer using delayed neutrons, on a timescale of seconds to minutes."]
		}, {
			heading: "Rods, moderators, feedback",
			body: [
				"Control rods of boron, cadmium, or hafnium absorb neutrons. Insert them, k drops. Withdraw them, k rises. A scram drives the rods in at once.",
				"Moderators — water, heavy water, graphite — slow neutrons. Slow neutrons are much more likely to fission U-235. In light-water reactors the water both moderates and cools.",
				"Reactivity also depends on temperature. As fuel heats, uranium nuclei jiggle (the Doppler effect) and capture more neutrons without fissioning — a negative feedback that helps stabilize power. Water density drops as it heats, which in a well-designed light-water reactor also reduces moderation. Chernobyl’s RBMK could do the opposite at low power: that is a design story, not a law of fission."
			],
			callout: {
				title: "Critical mass is not one number",
				body: "It depends on geometry, density, a surrounding reflector, and enrichment. A sphere of pure U-235 is tens of kilograms. Reactor fuel at 4% enrichment, sitting in water, is a different machine entirely."
			}
		}],
		quiz: [
			{
				id: "c1",
				prompt: "A reactor is critical when:",
				choices: [
					"k is much greater than 1",
					"k equals 1",
					"All control rods are withdrawn",
					"The core is at melting point"
				],
				answer: 1,
				why: "k = 1 means each generation of neutrons exactly replaces the last. Power can still be high or low; criticality is about balance, not temperature."
			},
			{
				id: "c2",
				prompt: "What makes a power reactor controllable, unlike a bomb?",
				choices: [
					"Reactors use no uranium",
					"Delayed neutrons stretch the timescale to seconds",
					"Reactors have no neutrons",
					"The turbine absorbs the chain reaction"
				],
				answer: 1,
				why: "A small delayed-neutron fraction lets k sit just above 1 without a prompt burst. Weapons are prompt-supercritical on a microsecond scale."
			},
			{
				id: "c3",
				prompt: "Control rods reduce k primarily by:",
				choices: [
					"Cooling the fuel",
					"Absorbing neutrons",
					"Speeding neutrons up",
					"Enriching the uranium"
				],
				answer: 1,
				why: "Strong absorbers (boron, cadmium, hafnium) steal neutrons from the chain."
			},
			{
				id: "c4",
				prompt: "The Doppler effect in hot fuel tends to:",
				choices: [
					"Increase reactivity as temperature rises",
					"Decrease reactivity as temperature rises",
					"Turn U-238 into U-235",
					"Stop all gamma emission"
				],
				answer: 1,
				why: "Hotter nuclei capture more neutrons in broadened resonances — a built-in negative feedback."
			}
		]
	},
	{
		id: "reactor",
		number: "05",
		title: "Inside a reactor",
		dek: "Nuclear heat, then the same steam-and-turbine ending as any thermal plant.",
		minutes: 16,
		lab: "reactor",
		sections: [
			{
				heading: "The core",
				body: ["A power reactor turns nuclear heat into electricity, almost always via steam and a turbine — the same thermodynamic ending as a coal plant. The difference is the heat source.", "Fuel is ceramic uranium dioxide pellets stacked in zirconium-alloy tubes (cladding), bundled into assemblies. Water in a light-water reactor flows past the tubes and removes heat. A gigawatt-electric core holds on the order of 100 tonnes of fuel and runs 12–24 months between refueling."]
			},
			{
				heading: "The pressurized water reactor",
				body: ["The PWR is the world’s most common power reactor. A primary loop holds water at about 155 bar and 300 °C so it does not boil. That water carries heat to steam generators, where a secondary loop boils. Steam spins a turbine, condenses, and returns.", "Two loops exist so the turbine steam is not the water that touched the core. Primary water picks up some radioactivity (activated corrosion products, traces of fission products). Secondary steam does not."]
			},
			{
				heading: "The rest of the island",
				body: ["A pressurizer holds primary pressure steady. Pumps move coolant. Emergency core cooling, containment spray, and hydrogen recombiners wait for accidents. A thick concrete-and-steel containment building surrounds the nuclear island. Used assemblies cool in a spent-fuel pool next to the reactor, then often move to dry casks on site.", "U.S. nuclear plants run with capacity factors around 90–93 percent — they produce almost all of the time. That firm output is a large part of their value on a grid with wind and solar."],
				callout: {
					title: "Decay heat",
					body: "After the chain reaction stops, fission fragments keep decaying. A shutdown core still needs cooling. Loss of that cooling is the central accident sequence in light-water reactors — Three Mile Island and Fukushima were decay-heat stories, not runaway bombs."
				}
			}
		],
		quiz: [
			{
				id: "p1",
				prompt: "In a PWR, why are there two water loops?",
				choices: [
					"To double the uranium inventory",
					"So turbine steam does not contact primary coolant",
					"Because steam cannot spin a generator",
					"To moderate neutrons in the turbine hall"
				],
				answer: 1,
				why: "The primary loop is slightly radioactive. Steam generators isolate it from the turbine."
			},
			{
				id: "p2",
				prompt: "Fuel pellets in most power reactors are:",
				choices: [
					"Metallic uranium cubes",
					"Ceramic uranium dioxide",
					"Liquid uranium hexafluoride",
					"Pure plutonium metal"
				],
				answer: 1,
				why: "UO₂ ceramic handles high temperature and retains most fission products inside the pellet."
			},
			{
				id: "p3",
				prompt: "After shutdown, a core still needs cooling because of:",
				choices: [
					"Residual fission of U-238",
					"Pump friction",
					"Decay heat from fission products",
					"The turbine’s inertia"
				],
				answer: 2,
				why: "Short-lived fragments continue to dump heat. Removing it is the job of residual-heat removal and emergency cooling."
			},
			{
				id: "p4",
				prompt: "Cladding in a light-water reactor is typically:",
				choices: [
					"Lead",
					"Concrete",
					"Zirconium alloy",
					"Graphite"
				],
				answer: 2,
				why: "Zirconium alloys are reasonably transparent to neutrons and hold the pellets in the coolant stream."
			}
		]
	},
	{
		id: "families",
		number: "06",
		title: "Reactor families",
		dek: "Same physics, different coolants, moderators, and safety stories.",
		minutes: 14,
		lab: null,
		sections: [
			{
				heading: "Light water, two dialects",
				body: ["PWRs keep primary water liquid under pressure and boil a secondary loop. France, the United States, China, and Korea run large PWR fleets.", "BWRs (boiling water reactors) let water boil in the core; steam goes to the turbine. The plant is simpler — one loop — but the turbine sits in a radiation-controlled area. Fukushima Daiichi’s units were BWRs of an older mark; the accident was about lost power and decay heat, not a unique BWR explosion physics."]
			},
			{
				heading: "Other operating ideas",
				body: [
					"CANDU reactors (Canada) use heavy water as moderator and can burn natural, unenriched uranium, refueling while online.",
					"Graphite-moderated designs split into very different machines. The RBMK (Chernobyl) combined graphite moderation with water cooling and a dangerous positive void coefficient at low power, and it lacked a Western-style containment. High-temperature gas reactors use helium and ceramic fuel — a different safety story.",
					"Fast reactors skip the moderator. Fast neutrons can breed plutonium from abundant U-238, stretching uranium resources. Sodium coolant is common. A handful have operated; cheap uranium and engineering difficulty have limited commercial success."
				]
			},
			{
				heading: "Small modular, and fusion",
				body: ["SMRs are factory-built units, typically under 300 MWe. The pitch: less capital at risk, more possible sites, more passive safety. The open question is whether mass production actually appears. A few designs are licensed, under construction, or recently connected.", "Fusion combines light nuclei (usually deuterium and tritium) into helium. Fuel is abundant; there is no long-lived actinide waste in the fission sense; there is no chain-reaction meltdown. It is not a power source today. ITER and private tokamaks and stellarators are experiments. The physics works in the sun and in weapons; a net-electric, reliable plant is the remaining mountain."]
			}
		],
		quiz: [
			{
				id: "y1",
				prompt: "A BWR differs from a PWR mainly because:",
				choices: [
					"It uses no uranium",
					"Water boils in the core and steam goes to the turbine",
					"It cannot produce electricity",
					"It has no control rods"
				],
				answer: 1,
				why: "BWR: one loop, boiling in-core. PWR: pressurized liquid primary plus steam generators."
			},
			{
				id: "y2",
				prompt: "CANDU reactors are notable for:",
				choices: [
					"Requiring 90% enriched uranium",
					"Using heavy water and natural uranium",
					"Having no moderator",
					"Being fusion devices"
				],
				answer: 1,
				why: "Heavy water is a better moderator than light water, so CANDU can run on unenriched uranium."
			},
			{
				id: "y3",
				prompt: "A fast reactor has no moderator in order to:",
				choices: [
					"Keep neutrons energetic enough to breed and fission efficiently in U-238/Pu cycles",
					"Make steam without a turbine",
					"Eliminate radioactivity",
					"Avoid all coolant"
				],
				answer: 0,
				why: "Fast spectra enable breeding plutonium from U-238. They usually need a different coolant, often sodium."
			},
			{
				id: "y4",
				prompt: "Which statement about fusion power is fair today?",
				choices: [
					"It already supplies a large share of world electricity",
					"The underlying physics is unknown",
					"Net-electric commercial plants are not operating; the engineering remains",
					"It produces the same actinide waste as fission"
				],
				answer: 2,
				why: "Fusion physics is real. A durable, net-electric, maintainable power plant is not yet a commercial object."
			}
		]
	},
	{
		id: "waste",
		number: "07",
		title: "Fuel, waste, safety",
		dek: "A small volume of hard material, a long isolation problem, and three famous accidents.",
		minutes: 18,
		lab: "halflife",
		sections: [
			{
				heading: "The fuel cycle",
				body: ["Uranium is mined (Kazakhstan, Canada, and Australia lead), milled to yellowcake (U₃O₈), converted, and — for light-water reactors — enriched from 0.7% to about 3–5% U-235 in centrifuges. Fabricators press UO₂ pellets and load rods. After three to five years in the core, assemblies cool in a spent-fuel pool, then typically move to dry casks on site."]
			},
			{
				heading: "Waste is a time problem more than a volume problem",
				body: ["Spent fuel is radioactive and thermally hot. After about five years in water, dry casks of steel and concrete hold it passively for decades. The volume is small compared with ash and spoil from fossil fuels. The hard problem is isolation for a long time.", "After roughly 300 years, fission-product heat and gamma drop dramatically. Remaining hazard is mostly actinides (plutonium, americium) with millennial half-lives. Deep geologic repositories are the consensus engineering answer; Onkalo in Finland is the furthest along. Some countries reprocess (France) to recover uranium and plutonium and vitrify fission products."],
				callout: {
					title: "Defense in depth",
					body: "Pellets, cladding, the vessel, and containment are independent barriers. Modern designs add passive cooling that works without pumps or operators for hours to days. Safety is layered, not a single heroic system."
				}
			},
			{
				heading: "Three accidents, three lessons",
				body: [
					"Three Mile Island (1979): a partial core melt in a PWR, tiny off-site dose, no detectable public health effect. Instrumentation and regulation changed.",
					"Chernobyl (1986): an RBMK graphite reactor, unstable at low power, no containment comparable to a Western PWR, a test gone wrong. Large release, on the order of thirty acute deaths, thousands of thyroid cancers (mostly treatable) in the region, and a large exclusion zone. That sequence is not available in a contained light-water reactor.",
					"Fukushima Daiichi (2011): an earthquake and tsunami beyond design basis knocked out AC power and backup for BWRs. Three cores melted. Off-site radiological health impact is small next to the tsunami deaths and the harm of evacuation itself. Seawalls, filter vents, and portable backup power became the retrofit lesson."
				]
			},
			{
				heading: "Risk, fear, and dual use",
				body: ["Per unit of electricity, nuclear sits among the safest sources once accidents and occupational risk are counted. That statistic sits beside genuine fear, genuine waste longevity, and genuine disaster-evacuation costs. A serious curriculum holds all three at once.", "The same physics can make weapons. Civilian programs under IAEA safeguards, controls on enrichment and reprocessing, and the Non-Proliferation Treaty exist because of that dual use. A light-water reactor running on low-enriched fuel is a poor, slow path to a bomb compared with dedicated facilities — but knowledge and some infrastructure overlap."]
			}
		],
		quiz: [
			{
				id: "w1",
				prompt: "After a few centuries, the remaining long-term hazard in spent fuel is dominated by:",
				choices: [
					"Iodine-131",
					"Tritium in the cladding",
					"Actinides such as plutonium and americium",
					"Steam from residual water"
				],
				answer: 2,
				why: "Short-lived fission products fade. Long-lived actinides set the millennial isolation requirement."
			},
			{
				id: "w2",
				prompt: "Decay heat accidents (TMI, Fukushima) are primarily about:",
				choices: [
					"A nuclear explosion in the core",
					"Loss of cooling after the chain reaction is stopped",
					"Control rods ejecting from the vessel",
					"Fusion of hydrogen in the pressurizer"
				],
				answer: 1,
				why: "Fission can be stopped with rods; fragments keep heating. Without heat removal, fuel can melt."
			},
			{
				id: "w3",
				prompt: "Chernobyl’s severity is tied in large part to:",
				choices: [
					"A standard PWR containment failing",
					"RBMK design features plus no comparable containment, during an unstable test",
					"A meteor strike",
					"Enrichment to weapons grade in the core"
				],
				answer: 1,
				why: "Graphite fire, positive void coefficient at low power, and the building design produced a large release."
			},
			{
				id: "w4",
				prompt: "Dry casks are used to:",
				choices: [
					"Enrich uranium",
					"Store cooled spent fuel passively for decades",
					"Moderate neutrons in a BWR",
					"Hide fusion waste"
				],
				answer: 1,
				why: "After pool cooling, air-cooled steel-and-concrete casks provide passive shielding and heat rejection."
			}
		]
	},
	{
		id: "context",
		number: "08",
		title: "The energy picture",
		dek: "Firm, dense, low-carbon heat. Cost, build time, and politics are the live arguments.",
		minutes: 12,
		lab: null,
		sections: [
			{
				heading: "Carbon and capacity",
				body: ["The climate case is straightforward: nuclear produces large amounts of firm, low-carbon electricity on a small land footprint. IPCC lifecycle medians put nuclear around 12 g CO₂eq/kWh — comparable to wind, far below gas and coal.", "U.S. nuclear capacity factor is about 92%. It is not intermittent. That is why it pairs differently with wind and solar than a gas peaker does. Energy density is the other quiet fact: a pellet of UO₂ a centimetre tall yields roughly the electricity of a tonne of coal. Mining and transport volumes collapse."]
			},
			{
				heading: "Cost is the live debate",
				body: ["Where fleets were standardized — France in the 1980s, South Korea — costs were competitive. Where each plant is a first-of-a-kind under changing regulation, as in recent U.S. and U.K. builds, overruns have been severe. Overnight capital is high; fuel is cheap. Plants licensed for 60–80 years amortize that capital. SMRs are a bet that factories change the capital story."]
			},
			{
				heading: "What a serious view includes",
				body: ["Other real constraints: public acceptance, grid interconnection, skilled trades, cooling water (or air cooling at a performance penalty), and spent-fuel policy. Nuclear is not a panacea and it is not a unique catastrophe waiting to happen. It is a dense, low-carbon heat source with a specific engineering and political profile.", "This course’s job is not to recruit you. It is to make the physics, the machines, and the tradeoffs legible — so arguments about the grid can start from the same atom."]
			}
		],
		quiz: [
			{
				id: "x1",
				prompt: "IPCC median lifecycle emissions for nuclear are closest to:",
				choices: [
					"Coal (hundreds of g CO₂eq/kWh)",
					"Wind and nuclear, both around 10–15 g CO₂eq/kWh",
					"Unabated gas",
					"Zero by definition, so not measured"
				],
				answer: 1,
				why: "Nuclear and wind sit at the low end of lifecycle estimates. Construction, mining, and fuel cycle are included."
			},
			{
				id: "x2",
				prompt: "A high capacity factor means:",
				choices: [
					"The plant is inefficient",
					"The plant produces a large share of its potential output over time",
					"Fuel is weapons-grade",
					"Waste has a short half-life"
				],
				answer: 1,
				why: "Nuclear’s ~90%+ capacity factor is why one gigawatt of nuclear energy is not the same product as one gigawatt of solar nameplate."
			},
			{
				id: "x3",
				prompt: "Recent cost overruns in some Western projects are most associated with:",
				choices: [
					"The price of uranium ore",
					"First-of-a-kind builds and lost manufacturing learning",
					"Gamma rays damaging the turbine",
					"The mass of the fuel pellets"
				],
				answer: 1,
				why: "Fuel is a small part of nuclear’s cost. Capital, schedule, and one-off engineering dominate."
			},
			{
				id: "x4",
				prompt: "Which comparison is most accurate?",
				choices: [
					"Nuclear waste volume is large compared with coal ash for the same energy",
					"Nuclear waste volume is small; isolation time is the hard part",
					"Nuclear plants emit CO₂ from the core",
					"Capacity factor of nuclear is similar to rooftop solar"
				],
				answer: 1,
				why: "Mass and volume are modest. Radiotoxicity over centuries to millennia is the design problem for repositories."
			}
		]
	}
];
var MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m]));
function isModuleId(id) {
	return id in MODULE_BY_ID;
}
var GLOSSARY = [
	{
		term: "Actinide",
		def: "A heavy element in the actinide series (uranium, plutonium, americium…). Long-lived components of spent fuel."
	},
	{
		term: "Alpha particle",
		def: "A helium-4 nucleus ejected in some decays. Short range; hazardous mainly if inhaled or ingested."
	},
	{
		term: "Becquerel (Bq)",
		def: "One nuclear decay per second. A measure of activity, not of biological dose."
	},
	{
		term: "Beta particle",
		def: "An electron or positron emitted when a neutron changes to a proton or vice versa."
	},
	{
		term: "Binding energy",
		def: "Energy that would be required to take a nucleus apart into free nucleons. The source of fission and fusion yields."
	},
	{
		term: "BWR",
		def: "Boiling water reactor: water boils in the core and steam drives the turbine."
	},
	{
		term: "CANDU",
		def: "Canadian deuterium-uranium reactor: heavy-water moderator, often natural uranium fuel, online refueling."
	},
	{
		term: "Capacity factor",
		def: "Actual electrical output over a period divided by output if the plant had run at full rating the whole time."
	},
	{
		term: "Cladding",
		def: "The metal tube, usually a zirconium alloy, that holds fuel pellets and separates them from coolant."
	},
	{
		term: "Containment",
		def: "The robust building around the reactor designed to keep radioactive material inside during accidents."
	},
	{
		term: "Control rod",
		def: "A neutron-absorbing rod used to raise or lower reactivity. A scram inserts them fully."
	},
	{
		term: "Critical",
		def: "A self-sustaining chain reaction, k = 1. Not a synonym for dangerous or for high power."
	},
	{
		term: "Cross-section",
		def: "An effective area measuring how likely a nucleus is to interact with a neutron in a given way."
	},
	{
		term: "Decay heat",
		def: "Heat from radioactive decay of fission products after the chain reaction has stopped."
	},
	{
		term: "Delayed neutron",
		def: "A neutron emitted seconds after fission by certain fragments. Makes reactor control possible."
	},
	{
		term: "Doppler feedback",
		def: "As fuel heats, neutron capture resonances broaden, usually reducing reactivity."
	},
	{
		term: "Dose (sievert)",
		def: "A measure of biological effect of ionizing radiation, weighting absorbed energy by radiation type."
	},
	{
		term: "Dry cask",
		def: "Air-cooled steel and concrete container for spent fuel after it has cooled in a pool."
	},
	{
		term: "Enrichment",
		def: "Raising the fraction of U-235 above the natural 0.7%. Power reactors typically use 3–5%."
	},
	{
		term: "Fast reactor",
		def: "A reactor without a moderator, using energetic neutrons, often able to breed plutonium from U-238."
	},
	{
		term: "Fission fragment",
		def: "One of the two mid-mass nuclei produced when a heavy nucleus splits. Usually highly radioactive."
	},
	{
		term: "Gamma ray",
		def: "A high-energy photon from a nucleus. Penetrating; requires dense shielding."
	},
	{
		term: "Half-life",
		def: "Time for half of a radioactive population to decay. Independent of sample size."
	},
	{
		term: "Isotope",
		def: "Atoms of the same element (same Z) with different neutron numbers."
	},
	{
		term: "k-effective",
		def: "The neutron multiplication factor: average neutrons in one generation that cause a fission in the next."
	},
	{
		term: "Moderator",
		def: "A material that slows neutrons, increasing the chance they fission U-235. Water, heavy water, or graphite."
	},
	{
		term: "Nucleus",
		def: "The tiny, dense core of an atom, made of protons and neutrons."
	},
	{
		term: "Pressurizer",
		def: "A PWR vessel that keeps the primary loop at a controlled high pressure so the water does not boil."
	},
	{
		term: "PWR",
		def: "Pressurized water reactor: liquid primary loop, steam generators, secondary steam to the turbine."
	},
	{
		term: "Reactivity",
		def: "How far k is from 1. Positive reactivity makes power rise."
	},
	{
		term: "Scram",
		def: "Rapid full insertion of control rods to shut the chain reaction down."
	},
	{
		term: "SMR",
		def: "Small modular reactor, typically under 300 MWe, intended for factory production."
	},
	{
		term: "Spent fuel",
		def: "Fuel assemblies after irradiation, containing leftover uranium, plutonium, and fission products."
	},
	{
		term: "Thermal neutron",
		def: "A neutron slowed to energies comparable to the temperature of the moderator — the neutrons that fission U-235 readily."
	},
	{
		term: "Void coefficient",
		def: "How reactivity changes if coolant boils into steam. Negative is stabilizing; a positive coefficient at low power helped make Chernobyl worse."
	},
	{
		term: "Yellowcake",
		def: "U₃O₈ concentrate from milling uranium ore, before conversion and enrichment."
	}
];
var ENERGY_ROWS = [
	{
		id: "nuclear",
		name: "Nuclear",
		co2: 12,
		capacity: 92,
		deaths: .03
	},
	{
		id: "wind",
		name: "Wind",
		co2: 11,
		capacity: 35,
		deaths: .04
	},
	{
		id: "solar",
		name: "Solar PV",
		co2: 48,
		capacity: 25,
		deaths: .02
	},
	{
		id: "hydro",
		name: "Hydro",
		co2: 24,
		capacity: 41,
		deaths: 1.3
	},
	{
		id: "gas",
		name: "Gas",
		co2: 490,
		capacity: 56,
		deaths: 2.8
	},
	{
		id: "coal",
		name: "Coal",
		co2: 820,
		capacity: 49,
		deaths: 24.6
	}
];
var ELEMENT_SYMBOLS = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U".split(" ");
var ELEMENT_NAMES = "Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminium Silicon Phosphorus Sulfur Chlorine Argon Potassium Calcium Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc Gallium Germanium Arsenic Selenium Bromine Krypton Rubidium Strontium Yttrium Zirconium Niobium Molybdenum Technetium Ruthenium Rhodium Palladium Silver Cadmium Indium Tin Antimony Tellurium Iodine Xenon Caesium Barium Lanthanum Cerium Praseodymium Neodymium Promethium Samarium Europium Gadolinium Terbium Dysprosium Holmium Erbium Thulium Ytterbium Lutetium Hafnium Tantalum Tungsten Rhenium Osmium Iridium Platinum Gold Mercury Thallium Lead Bismuth Polonium Astatine Radon Francium Radium Actinium Thorium Protactinium Uranium".split(" ");
function elementAt(z) {
	const i = z - 1;
	return {
		z,
		symbol: ELEMENT_SYMBOLS[i] ?? "?",
		name: ELEMENT_NAMES[i] ?? "Unknown"
	};
}
var useProgress = create()(persist((set, get) => ({
	read: [],
	quizBest: {},
	markRead: (id) => {
		if (get().read.includes(id)) return;
		set({ read: [...get().read, id] });
	},
	setQuiz: (id, score) => {
		const prev = get().quizBest[id] ?? 0;
		const next = Math.max(prev, score);
		set({ quizBest: {
			...get().quizBest,
			[id]: next
		} });
		if (next >= 75) get().markRead(id);
	},
	reset: () => set({
		read: [],
		quizBest: {}
	})
}), {
	name: "nucleus-progress",
	skipHydration: true
}));
function useProgressHydrated() {
	const [ok, setOk] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		useProgress.persist.rehydrate();
		setOk(true);
	}, []);
	return ok;
}
function moduleComplete(id, read, quizBest) {
	return read.includes(id) || (quizBest[id] ?? 0) >= 75;
}
var NAV = [
	{
		to: "/",
		label: "Curriculum"
	},
	{
		to: "/labs",
		label: "Labs"
	},
	{
		to: "/compare",
		label: "Compare"
	},
	{
		to: "/glossary",
		label: "Glossary"
	}
];
function SiteHeader() {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const hydrated = useProgressHydrated();
	const { read, quizBest } = useProgress();
	const done = hydrated ? MODULES.filter((m) => moduleComplete(m.id, read, quizBest)).length : 0;
	const pct = Math.round(done / MODULES.length * 100);
	const [open, setOpen] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "sticky top-0 z-40 border-b border-border bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:h-16 sm:px-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "flex items-center gap-2.5 text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AtomMark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-display text-lg font-medium tracking-tight",
						children: "Nucleus"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "ml-4 hidden items-center gap-1 md:flex",
					children: NAV.map((item) => {
						const active = item.to === "/" ? pathname === "/" || pathname.startsWith("/learn") : pathname === item.to || pathname.startsWith(`${item.to}/`);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: item.to,
							className: cn("inline-flex h-10 items-center rounded-md px-3 text-sm font-medium transition-colors duration-150", active ? "text-foreground" : "text-muted-foreground hover:text-foreground"),
							children: item.label
						}, item.to);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "ml-auto hidden items-center gap-3 sm:flex",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-28",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-1 flex items-center justify-between text-xs text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Progress" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono tabular-nums",
								children: [pct, "%"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, { value: pct })]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
					open,
					onOpenChange: setOpen,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "icon",
							className: "ml-auto md:hidden",
							"aria-label": "Open menu",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {})
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
						side: "right",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Nucleus" }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
								className: "mt-8 flex flex-col gap-1",
								children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: item.to,
									onClick: () => setOpen(false),
									className: "flex h-11 items-center rounded-md px-3 text-base text-foreground hover:bg-accent",
									children: item.label
								}, item.to))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-2 flex items-center justify-between text-xs text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Course progress" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono tabular-nums",
										children: [pct, "%"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, { value: pct })]
							})
						]
					})]
				})
			]
		})
	});
}
function AtomMark({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 24 24",
		className: cn("size-6 text-primary", className),
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "12",
				cy: "12",
				r: "2.1",
				fill: "currentColor"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "12",
				cy: "12",
				rx: "9",
				ry: "3.6",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.15"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "12",
				cy: "12",
				rx: "9",
				ry: "3.6",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.15",
				transform: "rotate(60 12 12)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "12",
				cy: "12",
				rx: "9",
				ry: "3.6",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.15",
				transform: "rotate(-60 12 12)"
			})
		]
	});
}
function SiteFooter() {
	const reset = useProgress((s) => s.reset);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
		className: "border-t border-border",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-lg",
				children: "Nucleus"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 max-w-md text-sm leading-relaxed text-muted-foreground",
				children: "Figures draw on IPCC lifecycle medians, IAEA reactor descriptions, and Our World in Data mortality estimates. Simplified labs, not a licensed operator course."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: reset,
				className: "h-11 self-start text-sm text-muted-foreground hover:text-foreground",
				children: "Reset progress"
			})]
		})
	});
}
var styles_default = "/assets/styles-CBgbXpX2.css";
var APP_NAME = "Nucleus";
var Route$5 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: APP_NAME },
			{
				name: "description",
				content: "Nucleus is a free curriculum on nuclear energy — atoms, fission, reactors, waste, and the energy picture — with labs you can play."
			},
			{
				name: "theme-color",
				content: "#0b0c0e"
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600&family=Source+Sans+3:ital,wght@0,400;0,500;0,600;1,400&display=swap"
			}
		]
	}),
	component: Root,
	notFoundComponent: NotFound
});
function Root() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		className: "antialiased",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-dvh flex-col bg-background text-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
				]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	});
}
function NotFound() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-20",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium tracking-widest text-muted-foreground uppercase",
				children: "404"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-display text-4xl font-medium",
				children: "This page is not in the core."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-muted-foreground",
				children: "The lesson or lab you asked for is not here."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "mt-8 text-sm text-primary hover:underline",
				children: "Back to the curriculum"
			})
		]
	});
}
var $$splitComponentImporter$4 = () => import("./routes-Cxlkqikg.mjs");
var Route$4 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./compare-yjgOm32Y.mjs");
var Route$3 = createFileRoute("/compare")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./glossary-DJn6eozQ.mjs");
var Route$2 = createFileRoute("/glossary")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./labs-CcY18V3E.mjs");
var Route$1 = createFileRoute("/labs")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./learn._moduleId-DwwMvaOV.mjs");
var Route = createFileRoute("/learn/$moduleId")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var rootRouteChildren = {
	IndexRoute: Route$4.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$5
	}),
	CompareRoute: Route$3.update({
		id: "/compare",
		path: "/compare",
		getParentRoute: () => Route$5
	}),
	GlossaryRoute: Route$2.update({
		id: "/glossary",
		path: "/glossary",
		getParentRoute: () => Route$5
	}),
	LabsRoute: Route$1.update({
		id: "/labs",
		path: "/labs",
		getParentRoute: () => Route$5
	}),
	LearnModuleIdRoute: Route.update({
		id: "/learn/$moduleId",
		path: "/learn/$moduleId",
		getParentRoute: () => Route$5
	})
};
var routeTree = Route$5._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		defaultErrorComponent: AppErrorComponent
	});
}
//#endregion
export { ENERGY_ROWS as a, MODULE_BY_ID as c, Button as d, cn as f, useProgress as i, elementAt as l, Route as n, GLOSSARY as o, moduleComplete as r, MODULES as s, router_exports as t, isModuleId as u };
