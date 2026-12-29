import { useEffect, useRef } from "react";
export default function Waves() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    function draw() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        scale = Math.min(devicePixelRatio, 2);
      canvas.width = w * scale;
      canvas.height = h * scale;
      const c = ctx!;
      c.scale(scale, scale);
      for (const side of [0, 1]) {
        c.save();
        if (side) {
          c.translate(w, 0);
          c.scale(-1, 1);
        }
        const reach = w < 700 ? w * 0.48 : w * 0.45;
        const grad = c.createLinearGradient(0, 0, reach, 0);
        const rgb = side ? "8,136,135" : "37,119,164";
        grad.addColorStop(0, "rgba(" + rgb + ",.42)");
        grad.addColorStop(0.55, "rgba(" + rgb + ",.18)");
        grad.addColorStop(1, "rgba(" + rgb + ",0)");
        c.strokeStyle = grad;
        c.lineWidth = 0.85;
        for (let i = 0; i < 38; i++) {
          const a = i / 37;
          c.beginPath();
          c.moveTo(-2, h * (0.18 + a * 0.57 + side * 0.08));
          c.bezierCurveTo(
            reach * 0.35,
            h * (0.98 - a * 0.9),
            reach * 0.47,
            h * (0.39 + a * 0.72),
            reach,
            h * (0.76 + a * 0.25),
          );
          c.stroke();
        }
        c.restore();
      }
    }
    const watch = new ResizeObserver(draw);
    watch.observe(canvas);
    draw();
    return () => watch.disconnect();
  }, []);
  return <canvas aria-hidden="true" ref={ref} className="waves" />;
}
