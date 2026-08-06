import { defineConfig } from "vite";
import { resolve } from "path";
import tailwindcss from "@tailwindcss/vite";
import dts from "vite-plugin-dts";

export default defineConfig({
  plugins: [
    tailwindcss(),
    dts({
      include: ["src"],
      exclude: ["src/**/*.test.*", "src/**/__tests__/**"],
      rollupTypes: false,
    }),
  ],
  build: {
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      name: "MixDataGrid",
      formats: ["es", "cjs"],
      fileName: (format) => `index.${format === "es" ? "js" : "cjs"}`,
    },
    rollupOptions: {
      external: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "@mix-data-grid/core",
        "@tanstack/react-table",
        "@tanstack/react-virtual",
        "@dnd-kit/core",
        "@dnd-kit/sortable",
        "@dnd-kit/utilities",
        "date-fns",
      ],
    },
    sourcemap: true,
    minify: false,
    cssCodeSplit: false,
  },
  resolve: {
    alias: {
      "@mix-data-grid/core": resolve(__dirname, "../core/src"),
    },
  },
});
