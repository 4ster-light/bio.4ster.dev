import { defineConfig } from "cf/config"

export default defineConfig({
  worker: {
    name: "linktree",
    compatibilityDate: "2026-02-19",
    workersDev: false,
    previewUrls: false
  }
})
