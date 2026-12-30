import { computePosition, flip, inline, shift } from "@floating-ui/dom"
import { normalizeRelativeURLs } from "../../util/path"
import { fetchCanonical } from "./util"

const p = new DOMParser()
let activeAnchor: HTMLAnchorElement | null = null

async function mouseEnterHandler(
  this: HTMLAnchorElement,
  { clientX, clientY }: { clientX: number; clientY: number },
) {
  const link = (activeAnchor = this)
  if (link.dataset.noPopover === "true") {
    return
  }

  async function setPosition(popoverElement: HTMLElement) {
    const { x, y } = await computePosition(link, popoverElement, {
      strategy: "fixed",
      middleware: [inline({ x: clientX, y: clientY }), shift(), flip()],
    })
    Object.assign(popoverElement.style, {
      transform: `translate(${x.toFixed()}px, ${y.toFixed()}px)`,
    })
  }

  function showPopover(popoverElement: HTMLElement) {
    clearActivePopover()
    popoverElement.classList.add("active-popover")
    setPosition(popoverElement as HTMLElement)

    if (hash !== "") {
      const targetAnchor = `#popover-internal-${hash.slice(1)}`
      const heading = popoverInner.querySelector(targetAnchor) as HTMLElement | null
      if (heading) {
        // leave ~12px of buffer when scrolling to a heading
        popoverInner.scroll({ top: heading.offsetTop - 12, behavior: "instant" })
      }
    }
  }

  const targetUrl = new URL(link.href)
  const hash = decodeURIComponent(targetUrl.hash)
  const isSamePageHash =
    targetUrl.origin === window.location.origin &&
    targetUrl.pathname === window.location.pathname &&
    hash.length > 1

  if (isSamePageHash) {
    const targetId = hash.slice(1)
    const isFootnoteTarget =
      /^(pg-note-|tr-note-|user-content-fn-|fn-)/.test(targetId) ||
      link.hasAttribute("data-footnote-ref")

    if (isFootnoteTarget) {
      const targetEl = document.getElementById(targetId)
      if (!targetEl) return

      const footnotePopoverId = `popover-footnote-${targetId}`
      let popoverElement = document.getElementById(footnotePopoverId)

      if (!popoverElement) {
        popoverElement = document.createElement("div")
        popoverElement.id = footnotePopoverId
        popoverElement.classList.add("popover", "popover-footnote")

        const popoverInner = document.createElement("div")
        popoverInner.classList.add("popover-inner", "popover-footnote-inner")

        const dir =
          targetEl.closest("[dir]")?.getAttribute("dir") ||
          document.documentElement.getAttribute("dir") ||
          "rtl"
        popoverInner.setAttribute("dir", dir)

        const clone = targetEl.cloneNode(true) as HTMLElement
        clone.removeAttribute("id")
        clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"))
        clone.querySelectorAll(".data-footnote-backref").forEach((el) => el.remove())

        popoverInner.innerHTML = clone.innerHTML
        popoverElement.appendChild(popoverInner)
        document.body.appendChild(popoverElement)
      }

      clearActivePopover()
      popoverElement.classList.add("active-popover")
      setPosition(popoverElement)
      return
    }
  }

  targetUrl.hash = ""
  targetUrl.search = ""
  const popoverId = `popover-${link.pathname}`
  const prevPopoverElement = document.getElementById(popoverId)

  // dont refetch if there's already a popover
  if (!!document.getElementById(popoverId)) {
    showPopover(prevPopoverElement as HTMLElement)
    return
  }

  const response = await fetchCanonical(targetUrl).catch((err) => {
    console.error(err)
  })

  if (!response) return
  const [contentType] = response.headers.get("Content-Type")!.split(";")
  const [contentTypeCategory, typeInfo] = contentType.split("/")

  const popoverElement = document.createElement("div")
  popoverElement.id = popoverId
  popoverElement.classList.add("popover")
  const popoverInner = document.createElement("div")
  popoverInner.classList.add("popover-inner")
  popoverInner.dataset.contentType = contentType ?? undefined
  popoverElement.appendChild(popoverInner)

  switch (contentTypeCategory) {
    case "image":
      const img = document.createElement("img")
      img.src = targetUrl.toString()
      img.alt = targetUrl.pathname

      popoverInner.appendChild(img)
      break
    case "application":
      switch (typeInfo) {
        case "pdf":
          const pdf = document.createElement("iframe")
          pdf.src = targetUrl.toString()
          popoverInner.appendChild(pdf)
          break
        default:
          break
      }
      break
    default:
      const contents = await response.text()
      const html = p.parseFromString(contents, "text/html")
      normalizeRelativeURLs(html, targetUrl)
      // prepend all IDs inside popovers to prevent duplicates
      html.querySelectorAll("[id]").forEach((el) => {
        const targetID = `popover-internal-${el.id}`
        el.id = targetID
      })
      const elts = [...html.getElementsByClassName("popover-hint")]
      if (elts.length === 0) return

      elts.forEach((elt) => popoverInner.appendChild(elt))
  }

  if (!!document.getElementById(popoverId)) {
    return
  }

  document.body.appendChild(popoverElement)
  if (activeAnchor !== this) {
    return
  }

  showPopover(popoverElement)
}

function clearActivePopover() {
  activeAnchor = null
  const allPopoverElements = document.querySelectorAll(".popover")
  allPopoverElements.forEach((popoverElement) => popoverElement.classList.remove("active-popover"))
}

document.addEventListener("nav", () => {
  // Remove stale footnote popovers from previous SPA page
  document.querySelectorAll(".popover-footnote").forEach((el) => el.remove())

  const links = [
    ...document.querySelectorAll(
      'a.internal, a[href^="#pg-note-"], a[href^="#tr-note-"], a[href^="#user-content-fn-"], a[data-footnote-ref]',
    ),
  ] as HTMLAnchorElement[]
  const uniqueLinks = [...new Set(links)]
  for (const link of uniqueLinks) {
    link.addEventListener("mouseenter", mouseEnterHandler)
    link.addEventListener("mouseleave", clearActivePopover)
    window.addCleanup(() => {
      link.removeEventListener("mouseenter", mouseEnterHandler)
      link.removeEventListener("mouseleave", clearActivePopover)
    })
  }
})
