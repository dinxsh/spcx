import { useEffect, useRef } from "react";

interface Star {
    x: number;
    y: number;
    z: number; // depth 0..1 → parallax + size
    tw: number; // twinkle phase
}

/**
 * Ambient drifting starfield behind the whole scene — gives the dashboard depth on
 * video. Stars rise slowly (a subtle "launch" feel) with parallax by depth. Disabled
 * for users who prefer reduced motion.
 */
export function Starfield() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let w = 0;
        let h = 0;
        let stars: Star[] = [];

        function resize() {
            w = canvas!.clientWidth;
            h = canvas!.clientHeight;
            canvas!.width = w * dpr;
            canvas!.height = h * dpr;
            ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.floor((w * h) / 7000);
            stars = Array.from({ length: count }, () => ({
                x: Math.random() * w,
                y: Math.random() * h,
                z: Math.random(),
                tw: Math.random() * Math.PI * 2,
            }));
        }
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(canvas);

        let raf = 0;
        let t = 0;
        function frame() {
            t += 0.016;
            ctx!.clearRect(0, 0, w, h);
            for (const s of stars) {
                if (!reduce) {
                    s.y -= (0.04 + s.z * 0.22) * 1.0; // rise; nearer = faster
                    if (s.y < -2) {
                        s.y = h + 2;
                        s.x = Math.random() * w;
                    }
                }
                const size = 0.4 + s.z * 1.5;
                const twinkle = reduce ? 0.6 : 0.45 + 0.4 * Math.sin(t * (0.6 + s.z) + s.tw);
                const alpha = (0.15 + s.z * 0.55) * twinkle;
                // Tint nearer stars toward GoldRush teal, far stars cool white.
                ctx!.fillStyle = s.z > 0.75 ? `rgba(0, 208, 132, ${alpha})` : `rgba(200, 225, 235, ${alpha * 0.9})`;
                ctx!.beginPath();
                ctx!.arc(s.x, s.y, size, 0, Math.PI * 2);
                ctx!.fill();
            }
            raf = requestAnimationFrame(frame);
        }
        raf = requestAnimationFrame(frame);

        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
        };
    }, []);

    return <canvas ref={ref} className="starfield" aria-hidden />;
}
