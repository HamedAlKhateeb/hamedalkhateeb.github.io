document.addEventListener("nav", () => {
  const pageSlug = document.body.dataset.slug ?? ""

  if (pageSlug === "index" || pageSlug === "" || window.location.pathname === "/") {
    // Clean up any previously injected elements to prevent duplicates after SPA navigation
    document.querySelectorAll(".continue-reading-banner").forEach((el) => el.remove())
    document.querySelectorAll(".home-bookmarks-section").forEach((el) => el.remove())

    // Show Continue Reading
    const lastReadData = localStorage.getItem("quartz-last-read")
    if (lastReadData) {
      try {
        const lastRead = JSON.parse(lastReadData)
        if (lastRead && lastRead.title && lastRead.path && lastRead.progress < 100) {
          const cardsGrid = document.querySelector(".cards-grid")
          if (cardsGrid) {
            // Use an <a> tag so the SPA router handles navigation properly
            const continueReadingEl = document.createElement("a")
            continueReadingEl.className = "continue-reading-banner"
            continueReadingEl.href = lastRead.path
            continueReadingEl.dataset.routerNoscroll = ""
            continueReadingEl.innerHTML = `
              <span data-lang-en="Continue reading " data-lang-ar="أكمل قراءة ">أكمل قراءة </span><strong>${lastRead.title}</strong><span> (${lastRead.progress}%)</span>
            `
            cardsGrid.parentNode?.insertBefore(continueReadingEl, cardsGrid)
          }
        }
      } catch (e) {}
    }

    return
  }

  // Only run on article/content pages
  // ملاحظة: صفحة المقال المفرد لا تحتوي على وسم <article> بل على
  // .post-single-card .post-content — والشذرة المفردة على .micro-single
  const articleContent = (document.querySelector(
    ".center article, .center .post-single-card, .center .micro-single, .center .page-content",
  ) as HTMLElement | null) ?? (document.querySelector(".center") as HTMLElement | null)
  if (!articleContent) return

  // Check if navigating from a resume flag
  const urlParams = new URLSearchParams(window.location.search)
  const isResume = urlParams.get("resume") === "true"

  if (isResume) {
    const lastReadData = localStorage.getItem("quartz-last-read")
    if (lastReadData) {
      try {
        const lastRead = JSON.parse(lastReadData)
        if (lastRead && lastRead.slug === pageSlug && lastRead.scrollTop) {
          setTimeout(() => {
            window.scrollTo({ top: lastRead.scrollTop, behavior: "smooth" })
          }, 500)
        }
      } catch (e) {}
    }
  }

  // =====================
  // Reading Progress & Time
  // =====================
  const topProgressBar = document.getElementById("reading-progress-bar") as HTMLElement | null
  const readingTimeInfo = document.getElementById("reading-time-info") as HTMLElement | null
  const readingTimeRemaining = document.getElementById(
    "reading-time-remaining",
  ) as HTMLElement | null

  // Calculate total read time from word count
  const text = articleContent.innerText || ""
  const wordCount = text.trim().split(/\s+/).length
  const wordsPerMinute = 200
  const totalMinutes = Math.ceil(wordCount / wordsPerMinute)

  const updateReadingProgress = () => {
    const docEl = document.documentElement
    const scrollTop = window.scrollY
    const scrollHeight = docEl.scrollHeight - docEl.clientHeight

    if (scrollHeight <= 0) return

    const progress = Math.min(scrollTop / scrollHeight, 1)
    const progressPercent = Math.round(progress * 100)

    // Save reading progress to localStorage
    const articleTitle = document.querySelector(".article-title")?.textContent || ""
    if (articleTitle && progressPercent > 0 && progressPercent < 100) {
      localStorage.setItem(
        "quartz-last-read",
        JSON.stringify({
          title: articleTitle,
          slug: pageSlug,
          progress: progressPercent,
          path: window.location.pathname,
          scrollTop: scrollTop,
        }),
      )
    } else if (progressPercent >= 100) {
      localStorage.removeItem("quartz-last-read")
    }

    // Update top progress bar
    if (topProgressBar) {
      topProgressBar.style.width = `${progressPercent}%`
    }

    // Update reading time remaining
    if (readingTimeInfo && readingTimeRemaining) {
      const minutesRead = Math.round(progress * totalMinutes)
      const minutesLeft = Math.max(totalMinutes - minutesRead, 0)

      if (scrollTop > 100) {
        readingTimeInfo.style.display = "flex"
        const isEn = document.documentElement.classList.contains("lang-en")
        if (minutesLeft <= 0) {
          readingTimeRemaining.textContent = isEn ? "Done ✓" : "انتهيت ✓"
        } else if (minutesLeft === 1) {
          readingTimeRemaining.textContent = isEn ? "1 min" : "دقيقة"
        } else {
          readingTimeRemaining.textContent = isEn ? `${minutesLeft} m` : `${minutesLeft} د`
        }
      } else {
        readingTimeInfo.style.display = "none"
      }
    }
  }

  // Initial update
  updateReadingProgress()

  window.addEventListener("scroll", updateReadingProgress, { passive: true })
  window.addCleanup(() => window.removeEventListener("scroll", updateReadingProgress))


  // =====================
  // Text Selection Popover
  // =====================
  let selectionPopover = document.getElementById("selection-popover") as HTMLElement | null
  const popoverHTML = `
      <button id="sel-copy" class="sel-btn" title="نسخ النص">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
        <span>نسخ</span>
      </button>
      <button id="sel-share-li" class="sel-btn sel-btn-li" title="مشاركة على LinkedIn">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
      </button>
      <button id="sel-share-x" class="sel-btn sel-btn-x" title="مشاركة على X">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.741l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
      </button>
      <button id="sel-share-wa" class="sel-btn sel-btn-wa" title="مشاركة على WhatsApp">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.878-.788-1.47-1.761-1.643-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
      </button>
    `
  if (!selectionPopover) {
    selectionPopover = document.createElement("div")
    selectionPopover.id = "selection-popover"
    selectionPopover.className = "selection-popover"
    document.body.appendChild(selectionPopover)
  }
  selectionPopover.innerHTML = popoverHTML

  let savedSelectionText = ""

  const hidePopover = () => {
    if (selectionPopover) selectionPopover.style.display = "none"
  }

  const getCleanAsciiUrl = (): string => {
    const liveUrl = window.location.origin + window.location.pathname
    try {
      return new URL(liveUrl).href
    } catch {
      return liveUrl
    }
  }

  const getPageTitle = (): string =>
    (
      document.querySelector("article h1, .aldiwan-reader-title, .article-title")?.textContent ||
      document.title ||
      ""
    ).trim()

  const handleSelectionChange = () => {
    const selection = window.getSelection()
    const selectedStr = selection?.toString().trim() ?? ""
    if (!selection || selection.isCollapsed || !selectedStr) {
      hidePopover()
      return
    }

    // Only show if selection is inside the article
    const range = selection.getRangeAt(0)
    if (!articleContent.contains(range.commonAncestorContainer)) {
      hidePopover()
      return
    }

    savedSelectionText = selectedStr
    const rect = range.getBoundingClientRect()
    if (!rect || (rect.width === 0 && rect.height === 0)) return

    if (selectionPopover) {
      selectionPopover.style.display = "flex"
      const popoverWidth = selectionPopover.offsetWidth || 210
      const rawX = rect.left + rect.width / 2 - popoverWidth / 2 + window.scrollX
      const maxX = Math.max(8, document.documentElement.clientWidth - popoverWidth - 8 + window.scrollX)
      const x = Math.min(Math.max(8, rawX), maxX)
      const y = rect.top + window.scrollY - 48
      selectionPopover.style.left = `${x}px`
      selectionPopover.style.top = `${Math.max(8, y)}px`
    }
  }

  document.addEventListener("selectionchange", handleSelectionChange)
  window.addCleanup(() => document.removeEventListener("selectionchange", handleSelectionChange))

  // Prevent mousedown on popover from clearing the active text selection before click fires
  const preventSelectionLoss = (e: MouseEvent) => e.preventDefault()
  selectionPopover.addEventListener("mousedown", preventSelectionLoss)
  window.addCleanup(() => selectionPopover?.removeEventListener("mousedown", preventSelectionLoss))

  const getSelectedText = (): string =>
    (window.getSelection()?.toString().trim() || savedSelectionText).trim()

  // Copy button
  const copyBtn = document.getElementById("sel-copy") as HTMLButtonElement | null
  if (copyBtn) {
    const copyHandler = async () => {
      const text = getSelectedText()
      if (!text) return
      await navigator.clipboard.writeText(text).catch(() => {})
      const span = copyBtn.querySelector("span")
      if (span) {
        span.textContent = "تم!"
        setTimeout(() => {
          span.textContent = "نسخ"
        }, 1500)
      }
      hidePopover()
      window.getSelection()?.removeAllRanges()
    }
    copyBtn.addEventListener("click", copyHandler)
    window.addCleanup(() => copyBtn.removeEventListener("click", copyHandler))
  }

  // Share selected text to LinkedIn
  const shareLiBtn = document.getElementById("sel-share-li") as HTMLButtonElement | null
  if (shareLiBtn) {
    const liHandler = () => {
      const text = getSelectedText()
      if (!text) return
      const asciiUrl = getCleanAsciiUrl()
      const title = getPageTitle()
      const postBody = title ? `"${text}"\n\n— ${title}\n${asciiUrl}` : `"${text}"\n\n${asciiUrl}`
      const liUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(postBody)}`
      window.open(liUrl, "_blank", "noopener,noreferrer")
      hidePopover()
      window.getSelection()?.removeAllRanges()
    }
    shareLiBtn.addEventListener("click", liHandler)
    window.addCleanup(() => shareLiBtn.removeEventListener("click", liHandler))
  }

  // Share selected text to X
  const shareXBtn = document.getElementById("sel-share-x") as HTMLButtonElement | null
  if (shareXBtn) {
    const xHandler = () => {
      const text = getSelectedText()
      if (!text) return
      const asciiUrl = getCleanAsciiUrl()
      const xUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(`"${text}"`)}&url=${encodeURIComponent(asciiUrl)}`
      window.open(xUrl, "_blank", "noopener,noreferrer")
      hidePopover()
      window.getSelection()?.removeAllRanges()
    }
    shareXBtn.addEventListener("click", xHandler)
    window.addCleanup(() => shareXBtn.removeEventListener("click", xHandler))
  }

  // Share selected text to WhatsApp
  const shareWaBtn = document.getElementById("sel-share-wa") as HTMLButtonElement | null
  if (shareWaBtn) {
    const waHandler = () => {
      const text = getSelectedText()
      if (!text) return
      const asciiUrl = getCleanAsciiUrl()
      const waUrl = `https://wa.me/?text=${encodeURIComponent(`"${text}"\n\n${asciiUrl}`)}`
      window.open(waUrl, "_blank", "noopener,noreferrer")
      hidePopover()
      window.getSelection()?.removeAllRanges()
    }
    shareWaBtn.addEventListener("click", waHandler)
    window.addCleanup(() => shareWaBtn.removeEventListener("click", waHandler))
  }

  // Hide popover on outside click
  const hideOnClick = (e: MouseEvent) => {
    if (selectionPopover && !selectionPopover.contains(e.target as Node)) {
      setTimeout(() => {
        const sel = window.getSelection()
        if (!sel || sel.isCollapsed) hidePopover()
      }, 100)
    }
  }
  document.addEventListener("mousedown", hideOnClick)
  window.addCleanup(() => document.removeEventListener("mousedown", hideOnClick))
})
