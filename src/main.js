import QRCode from "qrcode"
import { normaliseLink } from "./lib/link.js"

const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]')
const themeToggle = document.querySelector("[data-theme-toggle]")
const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)")

const getSystemTheme = () => (systemDarkQuery.matches ? "teal_dark" : "teal_light")

const getStoredTheme = () => {
  try {
    const stored = localStorage.getItem("theme")
    return stored === "teal_light" || stored === "teal_dark" ? stored : null
  } catch (_error) {
    return null
  }
}

const applyTheme = (theme) => {
  const root = document.documentElement
  if (theme) {
    root.setAttribute("data-theme", theme)
    if (colorSchemeMeta) {
      colorSchemeMeta.content = theme === "teal_dark" ? "dark" : "light"
    }
  } else {
    root.removeAttribute("data-theme")
    if (colorSchemeMeta) {
      colorSchemeMeta.content = "dark light"
    }
  }
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current = getStoredTheme() ?? getSystemTheme()
    const target = current === "teal_dark" ? "teal_light" : "teal_dark"
    const nextStored = target === getSystemTheme() ? null : target

    try {
      if (nextStored) {
        localStorage.setItem("theme", nextStored)
      } else {
        localStorage.removeItem("theme")
      }
    } catch (_error) {
      // Storage unavailable: still apply the theme for this session.
    }

    applyTheme(nextStored ?? target)
  })
}

window.addEventListener("storage", (event) => {
  if (event.key !== "theme") return
  applyTheme(getStoredTheme())
})

const dialog = document.querySelector("#qr-dialog")
const dialogTitle = document.querySelector("#qr-title")
const qrImage = document.querySelector("#qr-image")
const qrStatus = document.querySelector("#qr-status")
const closeButton = document.querySelector("#qr-close")

closeButton.addEventListener("click", () => dialog.close())
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close()
})

for (const button of document.querySelectorAll("[data-qr-url]")) {
  button.addEventListener("click", async () => {
    const url = new URL(button.dataset.qrUrl, window.location.href).href
    const label = button.dataset.qrTitle ?? normaliseLink(url)

    dialogTitle.textContent = normaliseLink(url)
    qrImage.hidden = true
    qrImage.removeAttribute("src")
    qrStatus.hidden = false
    qrStatus.textContent = "Generating QR code..."
    dialog.showModal()

    try {
      const dataUrl = await QRCode.toDataURL(url, {
        width: 260,
        errorCorrectionLevel: "H",
        margin: 1
      })

      qrImage.src = dataUrl
      qrImage.alt = `QR code for ${label}`
      qrImage.hidden = false
      qrStatus.hidden = true
    } catch (error) {
      console.error("Error generating QR code:", error)
      qrStatus.textContent = "Could not generate QR code."
    }
  })
}
