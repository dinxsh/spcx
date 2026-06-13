import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [react()],
    server: { port: 5175 },
    build: {
        target: "ES2020",
        sourcemap: false,
        rollupOptions: {
            output: {
                manualChunks: (id: string) => {
                    if (id.includes("lightweight-charts")) return "charts";
                    if (id.includes("framer-motion")) return "motion";
                    if (id.includes("node_modules")) return "vendor";
                },
            },
        },
    },
});
