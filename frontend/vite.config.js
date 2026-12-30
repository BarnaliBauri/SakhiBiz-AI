
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

function sakhibizPwaPlugin() {
  return {
    name: "sakhibiz-pwa-precache",

    async closeBundle() {
      const outputDirectory = path.resolve("dist");
      const manifestPath = path.join(
        outputDirectory,
        ".vite",
        "manifest.json"
      );

      let manifest;

      try {
        manifest = JSON.parse(
          await readFile(manifestPath, "utf-8")
        );
      } catch {
        console.warn(
          "SakhiBiz PWA: Build manifest not found. Precache list was not generated."
        );
        return;
      }

      const assets = new Set([
        "/",
        "/index.html",
        "/manifest.webmanifest",
        "/sakhibiz-icon.svg",
      ]);

      Object.values(manifest).forEach((entry) => {
        if (entry.file) {
          assets.add(`/${entry.file}`);
        }

        (entry.css || []).forEach((file) => {
          assets.add(`/${file}`);
        });

        (entry.assets || []).forEach((file) => {
          assets.add(`/${file}`);
        });
      });

      const serviceWorkerPath = path.join(
        outputDirectory,
        "sw.js"
      );

      let serviceWorker;

      try {
        serviceWorker = await readFile(
          serviceWorkerPath,
          "utf-8"
        );
      } catch {
        console.warn(
          "SakhiBiz PWA: sw.js was not found in the public build output."
        );
        return;
      }

      serviceWorker = serviceWorker.replace(
        "/* SAKHIBIZ_PRECACHE_ASSETS */",
        JSON.stringify([...assets])
      );

      await writeFile(serviceWorkerPath, serviceWorker, "utf-8");

      console.info(
        `SakhiBiz PWA: ${assets.size} assets added to the precache list.`
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), sakhibizPwaPlugin()],

  build: {
    manifest: true,
  },
});