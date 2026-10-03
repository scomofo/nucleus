import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as Link, q as notFound } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as ArrowRight, o as ArrowLeft } from "../_libs/lucide-react.mjs";
import { c as MODULE_BY_ID, d as Button, f as cn, i as useProgress, n as Route, r as moduleComplete, s as MODULES, u as isModuleId } from "./router-C1vipjtD.mjs";
import { n as LabSwitch } from "./lab-switch-Dt49r68t.mjs";
import { t as Badge } from "./badge-DLLXjNfF.mjs";
import { i as Trigger, n as List, r as Root2, t as Content } from "../_libs/radix-ui__react-tabs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/learn._moduleId-DwwMvaOV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function QuizPanel({ moduleId, questions }) {
	const [picks, setPicks] = (0, import_react.useState)({});
	const [submitted, setSubmitted] = (0, import_react.useState)(false);
	const setQuiz = useProgress((s) => s.setQuiz);
	const best = useProgress((s) => s.quizBest[moduleId] ?? 0);
	const correct = questions.filter((q) => picks[q.id] === q.answer).length;
	const score = Math.round(correct / questions.length * 100);
	const allAnswered = questions.every((q) => picks[q.id] !== void 0);
	function submit() {
		setSubmitted(true);
		setQuiz(moduleId, score);
	}
	function retry() {
		setPicks({});
		setSubmitted(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-8",
		children: [questions.map((q, i) => {
			const pick = picks[q.id];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
						className: "mb-3 text-base font-medium leading-snug text-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mr-2 font-mono text-xs text-muted-foreground",
							children: i + 1
						}), q.prompt]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-col gap-2",
						children: q.choices.map((choice, idx) => {
							const selected = pick === idx;
							const isAnswer = idx === q.answer;
							const show = submitted;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: cn("flex min-h-11 cursor-pointer items-start gap-3 rounded-lg bg-card px-4 py-3 text-sm leading-relaxed shadow-border transition-colors duration-150", !show && selected && "ring-1 ring-primary", show && isAnswer && "bg-ok/10 ring-1 ring-ok", show && selected && !isAnswer && "bg-destructive/10 ring-1 ring-destructive"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "radio",
									className: "mt-1 size-4 shrink-0 accent-primary",
									name: q.id,
									checked: selected,
									disabled: submitted,
									onChange: () => setPicks((p) => ({
										...p,
										[q.id]: idx
									}))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: choice })]
							}, choice);
						})
					}),
					submitted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm leading-relaxed text-muted-foreground",
						children: q.why
					}) : null
				]
			}, q.id);
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-3",
			children: [!submitted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: submit,
				disabled: !allAnswered,
				children: "Check answers"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "secondary",
				onClick: retry,
				children: "Try again"
			}), submitted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					"Score ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono tabular-nums text-foreground",
						children: [score, "%"]
					}),
					best ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						" ",
						"· best ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono tabular-nums",
							children: [best, "%"]
						})
					] }) : null,
					score >= 75 ? " · lesson marked complete" : " · 75% to complete"
				]
			}) : best ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: ["Best so far ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-mono tabular-nums text-foreground",
					children: [best, "%"]
				})]
			}) : null]
		})]
	});
}
var Tabs = Root2;
function TabsList({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
		className: cn("inline-flex h-11 items-center gap-1 rounded-lg bg-secondary p-1 text-muted-foreground", className),
		...props
	});
}
function TabsTrigger({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trigger, {
		className: cn("inline-flex h-9 items-center justify-center rounded-md px-3 text-sm font-medium transition-[color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-card data-[state=active]:text-foreground", className),
		...props
	});
}
function TabsContent({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content, {
		className: cn("focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70", className),
		...props
	});
}
function LessonPage() {
	const { moduleId } = Route.useParams();
	if (!isModuleId(moduleId)) throw notFound();
	const mod = MODULE_BY_ID[moduleId];
	const idx = MODULES.findIndex((m) => m.id === mod.id);
	const prev = idx > 0 ? MODULES[idx - 1] : null;
	const next = idx < MODULES.length - 1 ? MODULES[idx + 1] : null;
	const { read, quizBest, markRead } = useProgress();
	const done = moduleComplete(mod.id, read, quizBest);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "hidden w-56 shrink-0 lg:block",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium tracking-widest text-muted-foreground uppercase",
				children: "Lessons"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-4 flex flex-col gap-1",
				children: MODULES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/learn/$moduleId",
					params: { moduleId: m.id },
					className: cn("flex h-11 items-center rounded-md px-3 text-sm", m.id === mod.id ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mr-2 font-mono text-xs tabular-nums",
							children: m.number
						}),
						m.title,
						moduleComplete(m.id, read, quizBest) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ml-auto size-1.5 rounded-full bg-ok" }) : null
					]
				}) }, m.id))
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "min-w-0 flex-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs font-medium tracking-widest text-muted-foreground uppercase",
					children: ["Lesson ", mod.number]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl",
					children: mod.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground",
					children: mod.dek
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "outline",
						children: [mod.minutes, " min"]
					}), done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "ok",
						children: "Complete"
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
					defaultValue: "read",
					className: "mt-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "read",
								children: "Read"
							}),
							mod.lab ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "lab",
								children: "Lab"
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "quiz",
								children: "Quiz"
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
							value: "read",
							className: "mt-8",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex max-w-2xl flex-col gap-10",
								children: mod.sections.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-2xl font-medium",
										children: section.heading
									}),
									section.body.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-base leading-relaxed text-foreground/90",
										children: p
									}, p.slice(0, 40))),
									section.callout ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
										className: "mt-5 rounded-lg bg-secondary px-4 py-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium",
											children: section.callout.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm leading-relaxed text-muted-foreground",
											children: section.callout.body
										})]
									}) : null
								] }, section.heading))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-10",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "secondary",
									onClick: () => markRead(mod.id),
									children: "Mark as read"
								})
							})]
						}),
						mod.lab ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "lab",
							className: "mt-8",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LabSwitch, { id: mod.lab })
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "quiz",
							className: "mt-8 max-w-2xl",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuizPanel, {
								moduleId: mod.id,
								questions: mod.quiz
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6",
					children: [prev ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/learn/$moduleId",
							params: { moduleId: prev.id },
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), prev.title]
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}), next ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/learn/$moduleId",
							params: { moduleId: next.id },
							children: [next.title, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/compare",
							children: ["Compare energy sources", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
						})
					})]
				})
			]
		})]
	});
}
//#endregion
export { LessonPage as component };
