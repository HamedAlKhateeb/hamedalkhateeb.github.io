import { ComponentChildren } from "preact"
import { QuartzPluginData } from "../plugins/vfile"
import { resolveRelative, FullSlug } from "../util/path"

export interface ParsedVerse {
  first: string
  second?: string
}

const VERSE_SPLIT_RE = /\s*(?:\||✻|✽|＊)\s*/

export function extractPoemVersesFromText(text?: string): ParsedVerse[] {
  if (!text) return []
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)

  const verses: ParsedVerse[] = []
  for (const line of lines) {
    // Skip markdown table rows or divider lines
    if (line.includes("---") || (line.match(/\|/g) || []).length > 2) continue
    if (VERSE_SPLIT_RE.test(line)) {
      const parts = line.split(VERSE_SPLIT_RE)
      if (parts.length >= 2) {
        verses.push({ first: parts[0].trim(), second: parts[1].trim() })
        continue
      }
    }
    if (line.includes("=") && !line.includes("http")) {
      const parts = line.split("=")
      if (parts.length === 2 && parts[0].trim() && parts[1].trim()) {
        verses.push({ first: parts[0].trim(), second: parts[1].trim() })
        continue
      }
    }
  }
  return verses
}

export function formatVerseCountAr(count: number): string {
  if (count <= 0) return ""
  if (count === 1) return "بيت واحد"
  if (count === 2) return "بيتان"
  if (count >= 3 && count <= 10) return `${count} أبيات`
  return `${count} بيتًا`
}

export function getPoemExplicitDateTimestamp(poem: QuartzPluginData): number | null {
  const fmDate = poem.frontmatter?.date ?? poem.frontmatter?.published ?? poem.frontmatter?.created
  if (fmDate) {
    const parsed = new globalThis.Date(String(fmDate)).getTime()
    if (!Number.isNaN(parsed)) return parsed
  }
  return null
}

export function getPoemDateTimestamp(poem: QuartzPluginData): number {
  const explicit = getPoemExplicitDateTimestamp(poem)
  if (explicit !== null) return explicit
  const d = poem.dates?.published ?? poem.dates?.created ?? poem.dates?.modified
  return d ? d.getTime() : 0
}

function getPoemNumericPrefix(slug?: string): number {
  const base = (slug ?? "").split("/").pop() ?? ""
  const match = base.match(/^(\d+)_/)
  return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER
}

export function formatPoemDateAr(poem: QuartzPluginData): string {
  const explicit = getPoemExplicitDateTimestamp(poem)
  if (explicit === null) return ""
  try {
    return new Intl.DateTimeFormat("ar-EG", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new globalThis.Date(explicit))
  } catch {
    return String(poem.frontmatter?.date ?? "")
  }
}

export function sortPoemsNewestFirst(poems: QuartzPluginData[]): QuartzPluginData[] {
  return [...poems].sort((a, b) => {
    const aExplicit = getPoemExplicitDateTimestamp(a)
    const bExplicit = getPoemExplicitDateTimestamp(b)

    // Poems with explicit frontmatter dates always sort chronologically above undated ones
    if (aExplicit !== null && bExplicit !== null) {
      if (bExplicit !== aExplicit) return bExplicit - aExplicit
    } else if (aExplicit !== null) {
      return -1
    } else if (bExplicit !== null) {
      return 1
    }

    // Fallback for undated poems: compare git/file date, then numeric prefix descending
    const diff = getPoemDateTimestamp(b) - getPoemDateTimestamp(a)
    if (diff !== 0) return diff
    const numDiff = getPoemNumericPrefix(b.slug) - getPoemNumericPrefix(a.slug)
    if (numDiff !== 0) return numDiff
    return (a.slug ?? "").localeCompare(b.slug ?? "")
  })
}

export const AldiwanIndexView = ({
  fileData,
  allFiles,
}: {
  fileData: QuartzPluginData
  allFiles: QuartzPluginData[]
}) => {
  const rawPoems = allFiles.filter(
    (f) =>
      f.slug &&
      (f.slug.toLowerCase().startsWith("ar/poetry/") || f.slug.toLowerCase().startsWith("poetry/")) &&
      !f.slug.endsWith("index"),
  )

  const uniquePoems = Array.from(new Map(rawPoems.map((p) => [p.slug, p])).values())
  const poems = sortPoemsNewestFirst(uniquePoems)

  const topicCounts = new Map<string, number>()
  for (const p of poems) {
    const topic = ((p.frontmatter?.topic as string) || "").trim()
    if (topic) {
      topicCounts.set(topic, (topicCounts.get(topic) ?? 0) + 1)
    }
  }
  const topics = Array.from(topicCounts.entries()).sort((a, b) => b[1] - a[1])

  return (
    <div class="aldiwan-index-page" dir="rtl">
      {/* Profile Header Banner (Aldiwan style) */}
      <section class="aldiwan-profile-card">
        <div class="aldiwan-profile-cover" aria-hidden="true" />
        <div class="aldiwan-profile-body">
          <div class="aldiwan-profile-top">
            <div class="aldiwan-profile-identity">
              <div class="aldiwan-name-row">
                <h1 class="aldiwan-poet-name">حامد الخطيب</h1>
                <span class="aldiwan-verified-badge" title="شاعر موثّق" aria-label="شاعر موثّق">
                  <svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden="true">
                    <path d="M10.067.87a2.89 2.89 0 0 0-4.134 0l-.622.638-.89-.011a2.89 2.89 0 0 0-2.924 2.924l.01.89-.636.622a2.89 2.89 0 0 0 0 4.134l.637.622-.011.89a2.89 2.89 0 0 0 2.924 2.924l.89-.01.622.636a2.89 2.89 0 0 0 4.134 0l.622-.637.89.011a2.89 2.89 0 0 0 2.924-2.924l-.01-.89.636-.622a2.89 2.89 0 0 0 0-4.134l-.637-.622.011-.89a2.89 2.89 0 0 0-2.924-2.924l-.89.01zm.287 5.984-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7 8.793l2.646-2.647a.5.5 0 0 1 .708.708" />
                  </svg>
                </span>
              </div>
              <div class="aldiwan-poet-meta">
                <span>مصر</span>
                <span class="aldiwan-dot">·</span>
                <span>{poems.length} قصيدة</span>
              </div>
            </div>
            <a
              href="https://www.aldiwan.net/user/hsmefhgmailcom"
              target="_blank"
              rel="noopener noreferrer"
              class="aldiwan-external-btn"
            >
              صفحتي على الديوان ↗
            </a>
          </div>
          <p class="aldiwan-poet-bio">
            مهندس مصري يهوى الشعر ويحب البلاغة، وهنا ديوان يجمع قصائدي العمودية وتأملاتي الشعرية باللغة العربية الفصحى.
          </p>

          {topics.length > 0 && (
            <nav class="aldiwan-filter-bar" aria-label="تصفية القصائد حسب الغرض">
              <button type="button" class="aldiwan-filter-chip active" data-diwan-topic="all">
                الديوان ({poems.length})
              </button>
              {topics.map(([topic, count]) => (
                <button
                  type="button"
                  class="aldiwan-filter-chip"
                  data-diwan-topic={topic}
                  key={topic}
                >
                  <span>{topic}</span>
                  <span class="aldiwan-chip-count">({count})</span>
                </button>
              ))}
              <button
                type="button"
                class="aldiwan-filter-chip aldiwan-sort-toggle"
                data-diwan-sort="desc"
                title="تبديل الترتيب الزمني للقصائد"
              >
                <span class="aldiwan-sort-label">الأحدث أولاً ↓</span>
              </button>
            </nav>
          )}
        </div>
      </section>

      {/* Poems List (Exact Aldiwan Diwan Tab Rows) */}
      <section class="aldiwan-poems-feed" aria-label="قائمة القصائد">
        {poems.map((poem) => {
          const title = poem.frontmatter?.title ?? "قصيدة"
          const verses = extractPoemVersesFromText(poem.text)
          const firstVerse = verses[0]
          const verseCount = verses.length
          const poemType = ((poem.frontmatter?.poemType as string) || "عمودية").trim()
          const topic = ((poem.frontmatter?.topic as string) || "").trim()
          const meter = ((poem.frontmatter?.meter as string) || "").trim()
          const rhyme = ((poem.frontmatter?.rhyme as string) || "").trim()
          const dateLabel = formatPoemDateAr(poem)
          const dateTs = getPoemExplicitDateTimestamp(poem) ?? 0
          const fallbackExcerpt = poem.description || poem.text?.split("\n")[0]?.slice(0, 90) || ""

          return (
            <article
              class="aldiwan-poem-row"
              data-diwan-topic={topic || "غير مصنف"}
              data-diwan-date={String(dateTs)}
              key={poem.slug}
            >
              <div class="aldiwan-poem-copy">
                <h2 class="aldiwan-row-title">
                  <a href={resolveRelative(fileData.slug!, poem.slug!)}>{title}</a>
                </h2>

                {firstVerse ? (
                  <a
                    href={resolveRelative(fileData.slug!, poem.slug!)}
                    class="aldiwan-row-preview"
                  >
                    <span class="aldiwan-preview-line first">{firstVerse.first}</span>
                    {firstVerse.second && (
                      <span class="aldiwan-preview-line second">{firstVerse.second}</span>
                    )}
                  </a>
                ) : (
                  fallbackExcerpt && <p class="aldiwan-row-fallback">{fallbackExcerpt}</p>
                )}
              </div>

              <div class="aldiwan-poem-side">
                <div class="aldiwan-row-meta">
                  {dateLabel && <span class="aldiwan-meta-item aldiwan-meta-date">{dateLabel}</span>}
                  {verseCount > 0 && (
                    <span class="aldiwan-meta-count">{formatVerseCountAr(verseCount)}</span>
                  )}
                  {poemType && <span class="aldiwan-meta-item">{poemType}</span>}
                  {topic && <span class="aldiwan-meta-item">{topic}</span>}
                  {meter && <span class="aldiwan-meta-item">{meter}</span>}
                  {rhyme && <span class="aldiwan-meta-item">{rhyme}</span>}
                </div>
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}

export const AldiwanPoemView = ({
  fileData,
  allFiles,
  content,
  verseCount,
}: {
  fileData: QuartzPluginData
  allFiles: QuartzPluginData[]
  content: ComponentChildren
  verseCount: number
}) => {
  const rawPoems = allFiles.filter(
    (f) =>
      f.slug &&
      (f.slug.toLowerCase().startsWith("ar/poetry/") || f.slug.toLowerCase().startsWith("poetry/")) &&
      !f.slug.endsWith("index"),
  )
  const uniquePoems = sortPoemsNewestFirst(
    Array.from(new Map(rawPoems.map((item) => [item.slug, item])).values()),
  )

  const currentIndex = uniquePoems.findIndex((f) => f.slug === fileData.slug)
  const prevPoem = currentIndex > 0 ? uniquePoems[currentIndex - 1] : null
  const nextPoem =
    currentIndex >= 0 && currentIndex < uniquePoems.length - 1 ? uniquePoems[currentIndex + 1] : null

  const poemTitle = fileData.frontmatter?.title || ""
  const poet = ((fileData.frontmatter?.poet as string) || (fileData.frontmatter?.author as string) || "حامد الخطيب").trim()
  const poemType = ((fileData.frontmatter?.poemType as string) || "عمودية").trim()
  const topic = ((fileData.frontmatter?.topic as string) || "").trim()
  const meter = ((fileData.frontmatter?.meter as string) || "").trim()
  const rhyme = ((fileData.frontmatter?.rhyme as string) || "").trim()
  const source = ((fileData.frontmatter?.source as string) || "").trim()
  const isAldiwanSource = source.startsWith("http")
  const effectiveVerseCount = verseCount > 0 ? verseCount : extractPoemVersesFromText(fileData.text).length

  return (
    <div class="aldiwan-poem-page" dir="rtl">
      {/* Breadcrumb matching Aldiwan */}
      <nav class="aldiwan-breadcrumb" aria-label="مسار الصفحة">
        <a href={resolveRelative(fileData.slug!, "ar/poetry/index" as FullSlug)}>الديوان</a>
        <span class="aldiwan-bc-sep" aria-hidden="true">›</span>
        <span>{poet}</span>
        <span class="aldiwan-bc-sep" aria-hidden="true">›</span>
        <span class="aldiwan-bc-current">{poemTitle}</span>
      </nav>

      {/* Main Reader Card (Exact Aldiwan poem-reader-card) */}
      <article class="aldiwan-poem-card">
        {/* Top Meta & Tools Bar */}
        <div class="aldiwan-card-topbar">
          <div class="aldiwan-meta-inline">
            {effectiveVerseCount > 0 && (
              <span class="aldiwan-meta-stat">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M5 11.5a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5" />
                  <path d="M1.713 11.865v-.474H2c.217 0 .363-.137.363-.317 0-.185-.158-.31-.361-.31-.223 0-.367.152-.373.31h-.59c.016-.467.373-.787.986-.787.588-.002.954.291.957.706a.598.598 0 0 1-.5.595v.035c.347.043.588.285.588.62 0 .45-.41.787-1.055.787-.627 0-1.033-.346-1.045-.836h.635c.014.172.164.316.404.316.245 0 .403-.143.403-.34 0-.21-.158-.348-.414-.348zM2.11 4.198h-.624v.473h.624z" />
                </svg>
                <span>عدد الأبيات: {effectiveVerseCount}</span>
              </span>
            )}
            {meter && (
              <span class="aldiwan-meta-stat">
                <span class="aldiwan-dot">·</span>
                <span>{meter}</span>
              </span>
            )}
          </div>

          <div class="aldiwan-tools" role="toolbar" aria-label="أدوات القصيدة">
            <button
              type="button"
              class="aldiwan-tool-btn"
              data-aldiwan-action="tashkeel"
              aria-pressed="false"
              title="إزالة أو إظهار التشكيل"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                <path d="M11.354 4.646a.5.5 0 0 0-.708 0l-6 6a.5.5 0 0 0 .708.708l6-6a.5.5 0 0 0 0-.708" />
              </svg>
              <span class="tool-label">إزالة التشكيل</span>
            </button>

            <button
              type="button"
              class="aldiwan-tool-btn"
              data-aldiwan-action="copy"
              title="نسخ القصيدة"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M4 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1zM2 5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1h1v1a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1v1z" />
              </svg>
              <span class="tool-label">نسخ</span>
            </button>

            <button
              type="button"
              class="aldiwan-tool-btn"
              data-aldiwan-action="share"
              title="مشاركة القصيدة"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M13.5 1a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3M11 2.5a2.5 2.5 0 1 1 .603 1.628l-6.718 3.12a2.5 2.5 0 0 1 0 1.504l6.718 3.12a2.5 2.5 0 1 1-.488.876l-6.718-3.12a2.5 2.5 0 1 1 0-3.256l6.718-3.12A2.5 2.5 0 0 1 11 2.5" />
              </svg>
              <span class="tool-label">مشاركة</span>
            </button>

            <button
              type="button"
              class="aldiwan-tool-btn aldiwan-tool-icon-only"
              data-aldiwan-action="print"
              title="طباعة القصيدة"
              aria-label="طباعة القصيدة"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M2.5 8a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1" />
                <path d="M5 1a2 2 0 0 0-2 2v2H2a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1v1a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-1h1a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-1V3a2 2 0 0 0-2-2zM4 3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2H4zm1 5a2 2 0 0 0-2 2v1H2a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v-1a2 2 0 0 0-2-2zm7 2v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1" />
              </svg>
            </button>
          </div>
        </div>

        {/* Centered Poem Title + Divider */}
        <header class="aldiwan-reader-header">
          <h1 class="aldiwan-reader-title" id="poem-title">
            {poemTitle}
          </h1>
          <div class="aldiwan-title-divider" aria-hidden="true" />
        </header>

        {/* Verses Body */}
        <div class="aldiwan-poem-body" id="poemText">
          {content}
        </div>

        {/* Footer About Section (نبذة عن القصيدة) */}
        <footer class="aldiwan-about-block">
          <div class="aldiwan-about-separator">
            <span>نبذة عن القصيدة</span>
          </div>
          <div class="aldiwan-tags">
            <span class="aldiwan-tag">{poet}</span>
            {topic && <span class="aldiwan-tag">{topic}</span>}
            {poemType && <span class="aldiwan-tag">{poemType}</span>}
            {meter && <span class="aldiwan-tag">{meter}</span>}
            {rhyme && <span class="aldiwan-tag">{rhyme}</span>}
            {isAldiwanSource && (
              <a
                href={source}
                target="_blank"
                rel="noopener noreferrer"
                class="aldiwan-tag aldiwan-tag-link"
              >
                القصيدة على موقع الديوان ↗
              </a>
            )}
          </div>
        </footer>

        {/* Prev / Next Navigation */}
        <nav class="aldiwan-poem-nav" aria-label="التنقل بين القصائد">
          {prevPoem ? (
            <a href={resolveRelative(fileData.slug!, prevPoem.slug!)} class="aldiwan-nav-card prev">
              <span class="aldiwan-nav-label">القصيدة الأحدث</span>
              <span class="aldiwan-nav-title">{prevPoem.frontmatter?.title || "السابقة"}</span>
            </a>
          ) : (
            <span />
          )}
          {nextPoem ? (
            <a href={resolveRelative(fileData.slug!, nextPoem.slug!)} class="aldiwan-nav-card next">
              <span class="aldiwan-nav-label">القصيدة السابقة</span>
              <span class="aldiwan-nav-title">{nextPoem.frontmatter?.title || "التالية"}</span>
            </a>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </div>
  )
}

export const aldiwanClientScript = `
(function() {
  const TASHKEEL_RE = /[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED]/g;

  function balanceAldiwanVerses() {
    const containers = document.querySelectorAll(".aldiwan-poem-body .poem-container, .aldiwan-poem-body .poem-wrapper");
    if (!containers.length) return;
    const isDesktop = window.innerWidth > 768;

    containers.forEach((container) => {
      const stretches = Array.from(container.querySelectorAll(".poem-visual-stretch"));
      if (!stretches.length) return;

      // Reset first to measure natural widths accurately
      stretches.forEach((el) => {
        el.style.wordSpacing = "";
      });

      if (!isDesktop) return;

      const firstHemistich = container.querySelector(".aldiwan-hemistich");
      if (!firstHemistich) return;
      const colWidth = firstHemistich.getBoundingClientRect().width;
      if (!colWidth || colWidth < 120) return;

      let maxNatural = 0;
      const naturalWidths = stretches.map((el) => {
        const w = el.getBoundingClientRect().width;
        if (w > maxNatural) maxNatural = w;
        return w;
      });

      const targetWidth = Math.min(Math.max(maxNatural, colWidth * 0.72), colWidth - 4);

      stretches.forEach((el, idx) => {
        const w = naturalWidths[idx];
        const diff = targetWidth - w;
        if (diff <= 2) return;
        const text = (el.textContent || "").trim();
        const spaces = (text.match(/\\s+/g) || []).length;
        if (spaces > 0) {
          const extraPerSpace = Math.min(diff / spaces, 14);
          el.style.wordSpacing = extraPerSpace.toFixed(2) + "px";
        }
      });
    });
  }

  function initAldiwanUI() {
    // 1. Diwan Index Topic Filters
    const filterChips = document.querySelectorAll(".aldiwan-filter-chip[data-diwan-topic]");
    if (filterChips.length) {
      filterChips.forEach((chip) => {
        if (chip.dataset.bound === "1") return;
        chip.dataset.bound = "1";
        chip.addEventListener("click", () => {
          filterChips.forEach((c) => c.classList.remove("active"));
          chip.classList.add("active");
          const topic = chip.getAttribute("data-diwan-topic");
          const rows = document.querySelectorAll(".aldiwan-poem-row");
          rows.forEach((row) => {
            if (topic === "all" || row.getAttribute("data-diwan-topic") === topic) {
              row.style.display = "";
            } else {
              row.style.display = "none";
            }
          });
        });
      });
    }

    // 1b. Chronological Sort Toggle (الأحدث أولاً / الأقدم أولاً)
    const sortBtn = document.querySelector(".aldiwan-sort-toggle");
    if (sortBtn && sortBtn.dataset.bound !== "1") {
      sortBtn.dataset.bound = "1";
      sortBtn.addEventListener("click", () => {
        const feed = document.querySelector(".aldiwan-poems-feed");
        if (!feed) return;
        const currentDir = sortBtn.getAttribute("data-diwan-sort") || "desc";
        const nextDir = currentDir === "desc" ? "asc" : "desc";
        sortBtn.setAttribute("data-diwan-sort", nextDir);
        const label = sortBtn.querySelector(".aldiwan-sort-label");
        if (label) {
          label.textContent = nextDir === "desc" ? "الأحدث أولاً ↓" : "الأقدم أولاً ↑";
        }
        const rows = Array.from(feed.querySelectorAll(".aldiwan-poem-row"));
        rows.reverse().forEach((row) => feed.appendChild(row));
      });
    }

    // 2. Single Poem Tools
    const tashkeelBtn = document.querySelector('[data-aldiwan-action="tashkeel"]');
    if (tashkeelBtn && tashkeelBtn.dataset.bound !== "1") {
      tashkeelBtn.dataset.bound = "1";
      tashkeelBtn.addEventListener("click", () => {
        const stripped = tashkeelBtn.getAttribute("aria-pressed") === "true";
        const nextState = !stripped;
        tashkeelBtn.setAttribute("aria-pressed", String(nextState));
        tashkeelBtn.classList.toggle("is-active", nextState);
        const label = tashkeelBtn.querySelector(".tool-label");
        if (label) label.textContent = nextState ? "إظهار التشكيل" : "إزالة التشكيل";

        document.querySelectorAll("#poemText .aldiwan-hemistich, #poemText .poem-text").forEach((node) => {
          const target = node.querySelector(".poem-visual-stretch") || node;
          if (!target.dataset.originalText) {
            target.dataset.originalText = target.textContent || "";
          }
          target.textContent = nextState
            ? target.dataset.originalText.replace(TASHKEEL_RE, "")
            : target.dataset.originalText;
        });
        balanceAldiwanVerses();
      });
    }

    const copyBtn = document.querySelector('[data-aldiwan-action="copy"]');
    if (copyBtn && copyBtn.dataset.bound !== "1") {
      copyBtn.dataset.bound = "1";
      copyBtn.addEventListener("click", async () => {
        const title = document.getElementById("poem-title")?.textContent?.trim() || "";
        const lines = Array.from(document.querySelectorAll("#poemText .aldiwan-poem-line")).map((line) => {
          const parts = Array.from(line.querySelectorAll(".aldiwan-hemistich")).map((h) => h.textContent?.trim() || "");
          return parts.join(" ✻ ");
        });
        const fullText = (title ? title + "\\n\\n" : "") + lines.join("\\n");
        try {
          await navigator.clipboard.writeText(fullText);
          const label = copyBtn.querySelector(".tool-label");
          if (label) {
            const orig = label.textContent;
            label.textContent = "تم النسخ ✓";
            setTimeout(() => { label.textContent = orig; }, 1800);
          }
        } catch {}
      });
    }

    const shareBtn = document.querySelector('[data-aldiwan-action="share"]');
    if (shareBtn && shareBtn.dataset.bound !== "1") {
      shareBtn.dataset.bound = "1";
      shareBtn.addEventListener("click", async () => {
        const title = document.getElementById("poem-title")?.textContent?.trim() || document.title;
        const url = window.location.href;
        if (navigator.share) {
          try {
            await navigator.share({ title, url });
            return;
          } catch {}
        }
        try {
          await navigator.clipboard.writeText(url);
          const label = shareBtn.querySelector(".tool-label");
          if (label) {
            const orig = label.textContent;
            label.textContent = "تم نسخ الرابط ✓";
            setTimeout(() => { label.textContent = orig; }, 1800);
          }
        } catch {}
      });
    }

    const printBtn = document.querySelector('[data-aldiwan-action="print"]');
    if (printBtn && printBtn.dataset.bound !== "1") {
      printBtn.dataset.bound = "1";
      printBtn.addEventListener("click", () => window.print());
    }

    // 3. Balance verses now & after fonts load
    balanceAldiwanVerses();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(balanceAldiwanVerses);
    }
  }

  document.addEventListener("nav", initAldiwanUI);
  if (document.readyState !== "loading") {
    initAldiwanUI();
  }
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(balanceAldiwanVerses, 120);
  });
})();
`
