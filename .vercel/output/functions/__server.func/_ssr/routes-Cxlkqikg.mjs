import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as ArrowRight, i as Check } from "../_libs/lucide-react.mjs";
import { d as Button, i as useProgress, r as moduleComplete, s as MODULES } from "./router-C1vipjtD.mjs";
import { t as Badge } from "./badge-DLLXjNfF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-Cxlkqikg.js
var import_jsx_runtime = require_jsx_runtime();
function HeroAtom() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "relative mx-auto aspect-square w-full max-w-md",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 400 400",
			className: "size-full text-primary",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "200",
					cy: "200",
					r: "188",
					fill: "none",
					stroke: "currentColor",
					strokeOpacity: "0.08"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					className: "orbit-slow",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "200",
						cy: "200",
						rx: "150",
						ry: "54",
						fill: "none",
						stroke: "currentColor",
						strokeOpacity: "0.35",
						strokeWidth: "1.2"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "350",
						cy: "200",
						r: "5",
						fill: "currentColor"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					className: "orbit",
					style: { transformOrigin: "200px 200px" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "200",
						cy: "200",
						rx: "150",
						ry: "54",
						fill: "none",
						stroke: "currentColor",
						strokeOpacity: "0.5",
						strokeWidth: "1.2",
						transform: "rotate(60 200 200)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "200",
						cy: "50",
						r: "5",
						fill: "currentColor",
						transform: "rotate(60 200 200)"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					className: "orbit-fast",
					style: { transformOrigin: "200px 200px" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "200",
						cy: "200",
						rx: "150",
						ry: "54",
						fill: "none",
						stroke: "currentColor",
						strokeOpacity: "0.28",
						strokeWidth: "1.2",
						transform: "rotate(-60 200 200)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "200",
						cy: "350",
						r: "4.5",
						fill: "currentColor",
						transform: "rotate(-60 200 200)"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "200",
					cy: "200",
					r: "22",
					fill: "var(--color-foreground)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "193",
					cy: "196",
					r: "7",
					fill: "var(--color-primary)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "208",
					cy: "202",
					r: "6.5",
					fill: "var(--color-muted-foreground)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "200",
					cy: "211",
					r: "6",
					fill: "var(--color-primary)"
				})
			]
		})
	});
}
function Home() {
	const { read, quizBest } = useProgress();
	const next = MODULES.find((m) => !moduleComplete(m.id, read, quizBest)) ?? MODULES[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-20",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "stagger-in",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium tracking-widest text-muted-foreground uppercase",
						children: "A free curriculum"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-4 font-display text-display font-medium tracking-tight",
						children: "The atom that powers cities."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground",
						children: "Eight lessons on nuclear energy — from isotopes to waste isolation — with labs for fission, half-life, and a reactor you can actually steer."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-wrap gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/learn/$moduleId",
								params: { moduleId: next.id },
								children: [read.length ? "Continue" : "Begin with the atom", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/labs",
								children: "Open the labs"
							})
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroAtom, {})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "border-t border-border",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-6xl px-4 py-14 sm:px-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-3xl font-medium tracking-tight",
						children: "The course"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-xl text-muted-foreground",
						children: "Read in order if you are new. Jump if you are not. Quizzes at 75% mark a lesson complete."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						children: "~2 hours, all in"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "flex flex-col",
					children: MODULES.map((mod, i) => {
						const done = moduleComplete(mod.id, read, quizBest);
						const score = quizBest[mod.id];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "border-t border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/learn/$moduleId",
								params: { moduleId: mod.id },
								className: "group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-5 sm:grid-cols-[4rem_1fr_auto] sm:gap-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-sm tabular-nums text-muted-foreground",
										children: mod.number
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex flex-wrap items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-display text-xl font-medium group-hover:text-primary",
												children: mod.title
											}), done ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
												variant: "ok",
												className: "gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3" }), "Done"]
											}) : null]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-1 block text-sm leading-relaxed text-muted-foreground",
											children: mod.dek
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "hidden text-right text-xs text-muted-foreground sm:block",
										children: [
											mod.minutes,
											" min",
											typeof score === "number" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "mt-1 block font-mono tabular-nums",
												children: [score, "%"]
											}) : null
										]
									})
								]
							}), i === MODULES.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-b border-border" }) : null]
						}, mod.id);
					})
				})]
			})
		})]
	});
}
//#endregion
export { Home as component };
