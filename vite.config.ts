import dotenv from "dotenv";
dotenv.config();

import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const backendPort = process.env.PORT || "5050";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },

  vite: {
    server: {
      proxy: {
        "/api": {
          target: `http://127.0.0.1:${backendPort}`,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  },
});