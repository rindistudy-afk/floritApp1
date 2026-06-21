// Lightweight inline SVG icon set replacing lucide-react for the standalone PWA build.
// Each icon accepts { size = 18, color = "currentColor", strokeWidth = 2 } like lucide-react.
const { createElement: h } = React;

function makeIcon(paths) {
  return function Icon({ size = 18, color = "currentColor", strokeWidth = 2, style }) {
    return h(
      "svg",
      {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: color,
        strokeWidth,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        style,
      },
      paths.map((p, i) => h(p.tag, { key: i, ...p.attrs }))
    );
  };
}

const Camera = makeIcon([
  { tag: "path", attrs: { d: "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" } },
  { tag: "circle", attrs: { cx: 12, cy: 13, r: 3.5 } },
]);

const Upload = makeIcon([
  { tag: "path", attrs: { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" } },
  { tag: "polyline", attrs: { points: "17 8 12 3 7 8" } },
  { tag: "line", attrs: { x1: 12, y1: 3, x2: 12, y2: 15 } },
]);

const Plus = makeIcon([
  { tag: "line", attrs: { x1: 12, y1: 5, x2: 12, y2: 19 } },
  { tag: "line", attrs: { x1: 5, y1: 12, x2: 19, y2: 12 } },
]);

const TrendingUp = makeIcon([
  { tag: "polyline", attrs: { points: "23 6 13.5 15.5 8.5 10.5 1 18" } },
  { tag: "polyline", attrs: { points: "17 6 23 6 23 12" } },
]);

const TrendingDown = makeIcon([
  { tag: "polyline", attrs: { points: "23 18 13.5 8.5 8.5 13.5 1 6" } },
  { tag: "polyline", attrs: { points: "17 18 23 18 23 12" } },
]);

const Wallet = makeIcon([
  { tag: "path", attrs: { d: "M21 12V7H5a2 2 0 0 1 0-4h14v4" } },
  { tag: "path", attrs: { d: "M3 5v14a2 2 0 0 0 2 2h16v-5" } },
  { tag: "path", attrs: { d: "M18 12a2 2 0 0 0 0 4h4v-4z" } },
]);

const Calculator = makeIcon([
  { tag: "rect", attrs: { x: 4, y: 2, width: 16, height: 20, rx: 2 } },
  { tag: "line", attrs: { x1: 8, y1: 6, x2: 16, y2: 6 } },
  { tag: "line", attrs: { x1: 8, y1: 11, x2: 8, y2: 11 } },
  { tag: "line", attrs: { x1: 12, y1: 11, x2: 12, y2: 11 } },
  { tag: "line", attrs: { x1: 16, y1: 11, x2: 16, y2: 11 } },
  { tag: "line", attrs: { x1: 8, y1: 15, x2: 8, y2: 15 } },
  { tag: "line", attrs: { x1: 12, y1: 15, x2: 12, y2: 15 } },
  { tag: "line", attrs: { x1: 16, y1: 15, x2: 16, y2: 19 } },
  { tag: "line", attrs: { x1: 8, y1: 19, x2: 12, y2: 19 } },
]);

const Receipt = makeIcon([
  { tag: "path", attrs: { d: "M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z" } },
  { tag: "line", attrs: { x1: 8, y1: 7, x2: 16, y2: 7 } },
  { tag: "line", attrs: { x1: 8, y1: 11, x2: 16, y2: 11 } },
  { tag: "line", attrs: { x1: 8, y1: 15, x2: 13, y2: 15 } },
]);

const X = makeIcon([
  { tag: "line", attrs: { x1: 18, y1: 6, x2: 6, y2: 18 } },
  { tag: "line", attrs: { x1: 6, y1: 6, x2: 18, y2: 18 } },
]);

const Loader2 = makeIcon([
  { tag: "path", attrs: { d: "M21 12a9 9 0 1 1-6.219-8.56" } },
]);

const Flower2 = makeIcon([
  { tag: "circle", attrs: { cx: 12, cy: 12, r: 3 } },
  { tag: "path", attrs: { d: "M12 16.5A4.5 4.5 0 1 1 16.5 12 4.5 4.5 0 1 1 12 16.5z" } },
  { tag: "path", attrs: { d: "M12 7.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5z" } },
  { tag: "path", attrs: { d: "M12 2v3" } },
  { tag: "path", attrs: { d: "M12 19v3" } },
]);

const ArrowUpRight = makeIcon([
  { tag: "line", attrs: { x1: 7, y1: 17, x2: 17, y2: 7 } },
  { tag: "polyline", attrs: { points: "7 7 17 7 17 17" } },
]);

const ArrowDownRight = makeIcon([
  { tag: "line", attrs: { x1: 7, y1: 7, x2: 17, y2: 17 } },
  { tag: "polyline", attrs: { points: "17 7 17 17 7 17" } },
]);

const Trash2 = makeIcon([
  { tag: "polyline", attrs: { points: "3 6 5 6 21 6" } },
  { tag: "path", attrs: { d: "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" } },
  { tag: "path", attrs: { d: "M10 11v6" } },
  { tag: "path", attrs: { d: "M14 11v6" } },
  { tag: "path", attrs: { d: "M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" } },
]);

const Sparkles = makeIcon([
  { tag: "path", attrs: { d: "M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z" } },
  { tag: "path", attrs: { d: "M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z" } },
]);

window.Icons = {
  Camera, Upload, Plus, TrendingUp, TrendingDown, Wallet, Calculator,
  Receipt, X, Loader2, Flower2, ArrowUpRight, ArrowDownRight, Trash2, Sparkles,
};
