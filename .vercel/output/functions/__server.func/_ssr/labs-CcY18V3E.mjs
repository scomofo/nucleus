import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { f as cn } from "./router-C1vipjtD.mjs";
import { n as LabSwitch, t as LAB_META } from "./lab-switch-Dt49r68t.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/labs-CcY18V3E.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function LabsPage() {
	const [id, setId] = (0, import_react.useState)("reactor");
	const current = LAB_META.find((l) => l.id === id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium tracking-widest text-muted-foreground uppercase",
				children: "Workbench"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-4xl font-medium tracking-tight",
				children: "Labs"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground",
				children: "Models, not simulators you could license a plant with. They exist so the numbers in the lessons have somewhere to live."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 flex flex-wrap gap-2",
				children: LAB_META.map((lab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setId(lab.id),
					className: cn("h-11 rounded-full px-4 text-sm font-medium", lab.id === id ? "bg-primary text-primary-foreground" : "shadow-border-hover hover:bg-accent"),
					children: lab.title
				}, lab.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-muted-foreground",
				children: current.dek
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LabSwitch, { id })
			})
		]
	});
}
//#endregion
export { LabsPage as component };
