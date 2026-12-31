import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Performance shape (21 Dec 2026):
// - The entry bundle and stylesheet are inlined into game.html so the game
//   starts in one document request.
// - React is split into a shared vendor chunk. This matters because the
//   lazy Masjid3D chunk imports React: if React lived in the inlined entry,
//   the 3D chunk would import a deleted entry file (or a second React copy).
// - Masjid3D (three.js) stays a separate hashed chunk and is neither
//   downloaded nor parsed until Peta Masjid is opened (or idle prefetch).
// - assetsDir is "" so chunk URLs stay correct after the entry is inlined:
//   "./vendor-*.js" and "./Masjid3D-*.js" resolve beside game.html.
// - inlinePattern limits the singlefile plugin to the entry + CSS. Without
//   it, the plugin marks lazy chunks as "inlined" and deletes them even
//   though a dynamic-import chunk has no <script src> tag to replace.
export default defineConfig({
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    viteSingleFile({
      useRecommendedBuildConfig: false,
      inlinePattern: ["game-*.js", "style-*.css"],
    }),
  ],
  build: {
    assetsDir: "",
    // Inline images (few, small) but NOT fonts: external woff2 files let the
    // browser download only the subsets actually used (unicode-range) and
    // cache them separately, instead of every visitor paying ~580KB of
    // base64 font data inside the render-blocking stylesheet.
    assetsInlineLimit: (filePath: string) => !filePath.endsWith(".woff2"),
    cssCodeSplit: false,
    modulePreload: {
      // Do not preload the 3D chunk during first paint. Vite's runtime
      // preload helper will still fetch it when Masjid3D is imported.
      resolveDependencies: (_filename, deps) =>
        deps.filter((dep) => !dep.includes("Masjid3D") && !/dunia/i.test(dep) && !/three/i.test(dep)),
    },
    chunkSizeWarningLimit: 4096,
    rollupOptions: {
      input: "game.html",
      output: {
        // Stable font URLs so game.html can preload the two critical faces.
        assetFileNames: (assetInfo) => {
          const name = assetInfo.name ?? "";
          if (name.endsWith(".woff2")) return "fonts/[name][extname]";
          if (name.endsWith(".css")) return "[name]-[hash][extname]";
          return "assets/[name]-[hash][extname]";
        },
        manualChunks(id) {
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/scheduler/")
          ) {
            return "vendor";
          }
          // Shared app modules (data, i18n, sound, fx, mascot, api) live in
          // their own chunk: lazy view chunks import them, and they must not
          // resolve to the inlined entry file (which is deleted after
          // inlining). Entry imports this chunk statically, so first paint
          // pays the same bytes as before — just as a cacheable file.
          if (/\/src\/[^/]+\.(ts|tsx)$/.test(id) && !id.endsWith("-views.tsx") && !id.endsWith("/App.tsx") && !id.endsWith("/main.tsx") && !id.endsWith("/Masjid3D.tsx") && !id.endsWith("/dunia-data.ts") && !id.endsWith("/watak-glb.ts")) {
            return "shared";
          }
          return undefined;
        },
      },
    },
  },
});
