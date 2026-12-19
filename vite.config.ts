import { defineConfig } from "vite";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwind()],
  build: {
    rollupOptions: {
      input: ["index.html", "school.html"],
      output: {
        manualChunks: {
          charts: ["chart.js", "react-chartjs-2"],
          controls: [
            "@radix-ui/react-dialog",
            "@radix-ui/react-dropdown-menu",
            "@tanstack/react-table",
            "react-hook-form",
            "zod",
          ],
        },
      },
    },
  },
});
