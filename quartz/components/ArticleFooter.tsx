import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { i18n } from "../i18n"
import readingTime from "reading-time"
import { getDate } from "./Date"
import { resolveRelative, type FullSlug } from "../util/path"

const ArticleFooter: QuartzComponent = (props: QuartzComponentProps) => {
  const { fileData, allFiles, displayClass, cfg } = props
  const text = fileData.text

  const slug = (fileData.slug ?? "").toLowerCase()
  const isPoetry = slug.startsWith("ar/poetry/") || slug.startsWith("poetry/")
  const isMicro =
    slug.startsWith("ar/micro/") || slug.startsWith("micro/") || slug.startsWith("en/micro/")
  const isHome =
    slug === "" ||
    slug === "index" ||
    slug === "ar" ||
    slug === "ar/index" ||
    slug === "en" ||
    slug === "en/index"

  // Only render on actual articles — not on home, folder index, tags, poetry, or micro
  if (
    !text ||
    isHome ||
    slug.endsWith("/index") ||
    slug.startsWith("tags/") ||
    isPoetry ||
    isMicro ||
    slug === "about"
  ) {
    return null
  }

  const isRtl = slug.startsWith("ar/") || slug.startsWith("ar-")
  const { minutes } = readingTime(text)
  const time = isRtl
    ? i18n("ar-SA").components.contentMeta.readingTime({ minutes: Math.ceil(minutes) })
    : i18n("en-US").components.contentMeta.readingTime({ minutes: Math.ceil(minutes) })
  const date = getDate(cfg, fileData)

  // Filter candidate articles in the same language
  const candidateArticles = allFiles
    .filter((f) => {
      if (!f.slug || f.slug.endsWith("/index") || f.slug.startsWith("tags/") || f.slug === "index" || f.slug === "about") {
        return false
      }
      const s = f.slug.toLowerCase()
      if (
        s.startsWith("ar/poetry/") ||
        s.startsWith("poetry/") ||
        s.startsWith("ar/micro/") ||
        s.startsWith("micro/") ||
        s.startsWith("en/micro/")
      ) {
        return false
      }
      if (isRtl) {
        return s.startsWith("ar/articles/") || s.startsWith("articles/") || s.startsWith("post/")
      } else {
        return !s.startsWith("ar/")
      }
    })
    .sort((a, b) => {
      const aDate = getDate(cfg, a)?.getTime() ?? 0
      const bDate = getDate(cfg, b)?.getTime() ?? 0
      return bDate - aDate // Newest first
    })

  const currentIdx = candidateArticles.findIndex((f) => f.slug === fileData.slug)
  const newerArticle = currentIdx > 0 ? candidateArticles[currentIdx - 1] : undefined
  const olderArticle =
    currentIdx >= 0 && currentIdx < candidateArticles.length - 1
      ? candidateArticles[currentIdx + 1]
      : undefined
  const hasNavigation = Boolean(newerArticle || olderArticle)

  return (
    <div class={classNames(displayClass, "article-footer-wrapper")}>
      {/* 1. Next & Previous Split Box (Image 2 Parity) */}
      {hasNavigation && (
        <nav
          class="post-navigation-container"
          aria-label={isRtl ? "تنقل بين المقالات" : "Article navigation"}
          dir={isRtl ? "rtl" : "ltr"}
        >
          {isRtl ? (
            <>
              {olderArticle ? (
                <a
                  href={resolveRelative(fileData.slug!, olderArticle.slug!)}
                  class="post-nav-box post-nav-prev"
                  title={olderArticle.frontmatter?.title}
                >
                  <span class="post-nav-title">
                    {olderArticle.frontmatter?.title ?? "المقال السابق"}
                  </span>
                  <svg
                    class="post-nav-arrow"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </a>
              ) : (
                <div class="post-nav-box post-nav-empty" aria-hidden="true" />
              )}

              {newerArticle ? (
                <a
                  href={resolveRelative(fileData.slug!, newerArticle.slug!)}
                  class="post-nav-box post-nav-next"
                  title={newerArticle.frontmatter?.title}
                >
                  <svg
                    class="post-nav-arrow"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="15 18 9 12 15 6"></polyline>
                  </svg>
                  <span class="post-nav-title">
                    {newerArticle.frontmatter?.title ?? "المقال التالي"}
                  </span>
                </a>
              ) : (
                <div class="post-nav-box post-nav-empty" aria-hidden="true" />
              )}
            </>
          ) : (
            <>
              {olderArticle ? (
                <a
                  href={resolveRelative(fileData.slug!, olderArticle.slug!)}
                  class="post-nav-box post-nav-prev"
                  title={olderArticle.frontmatter?.title}
                >
                  <svg
                    class="post-nav-arrow"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="15 18 9 12 15 6"></polyline>
                  </svg>
                  <span class="post-nav-title">
                    {olderArticle.frontmatter?.title ?? "Previous"}
                  </span>
                </a>
              ) : (
                <div class="post-nav-box post-nav-empty" aria-hidden="true" />
              )}

              {newerArticle ? (
                <a
                  href={resolveRelative(fileData.slug!, newerArticle.slug!)}
                  class="post-nav-box post-nav-next"
                  title={newerArticle.frontmatter?.title}
                >
                  <span class="post-nav-title">
                    {newerArticle.frontmatter?.title ?? "Next"}
                  </span>
                  <svg
                    class="post-nav-arrow"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </a>
              ) : (
                <div class="post-nav-box post-nav-empty" aria-hidden="true" />
              )}
            </>
          )}
        </nav>
      )}

      {/* 2. Separator */}
      <div class="footer-separator top-sep">
        <span class="separator-diamond">✧</span>
      </div>

      {/* 3. Separator */}
      <div class="footer-separator bottom-sep">
        <span>◇ ~ (x) ~ ◇</span>
      </div>

      {/* 4. Meta Block */}
      <div class="article-end-meta" dir={isRtl ? "rtl" : "ltr"}>
        <h2 class="footer-article-title">{fileData.frontmatter?.title}</h2>
        <p class="footer-category">
          {isRtl ? "من المقالات في نفس التصنيف" : "Related articles in the same category"}
        </p>

        <div class="footer-info">
          <a
            href={isRtl ? "/" : resolveRelative(fileData.slug!, "en/index" as FullSlug)}
            class="internal author-link"
          >
            {isRtl ? "مدونة حامد الخطيب" : "Hamed Alkhateeb's Blog"}
          </a>
          <span class="dot">|</span>
          <span>
            {date
              ? date.toLocaleDateString(isRtl ? "ar-SA" : "en-US", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : ""}
          </span>
          <span class="dot">|</span>
          <span>{time}</span>
        </div>

        <button class="back-to-start" id="btn-footer-top">
          {isRtl ? "↑ العودة للبداية" : "↑ Back to top"}
        </button>

        <a
          href={
            isRtl
              ? resolveRelative(fileData.slug!, "ar/articles/index" as FullSlug)
              : resolveRelative(fileData.slug!, "Experiences/index" as FullSlug)
          }
          class="all-articles-link"
        >
          {isRtl ? "-- جميع المقالات --" : "-- All Articles --"}
        </a>
      </div>
    </div>
  )
}

ArticleFooter.css = `
.article-footer-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: var(--space-10, 40px);
  padding-top: var(--space-8, 32px);
  border-top: 1px solid var(--border-subtle);
  width: 100%;
}

/* ── Next & Previous Article Navigation ── */
.post-navigation-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3, 12px);
  width: 100%;
  max-width: var(--reading-width, 880px);
  margin: var(--space-4, 16px) auto var(--space-8, 32px) auto;
  box-sizing: border-box;
}

.post-nav-box {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: var(--space-3, 12px);
  padding: var(--space-4, 16px) var(--space-5, 20px);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md, 8px);
  box-shadow: var(--shadow-xs);
  text-decoration: none !important;
  color: var(--text-primary) !important;
  transition:
    border-color var(--duration-fast, 140ms) var(--ease-standard),
    background-color var(--duration-fast, 140ms) var(--ease-standard),
    color var(--duration-fast, 140ms) var(--ease-standard);
  min-width: 0;
  box-sizing: border-box;
}

.post-nav-box:not(.post-nav-empty):hover {
  background-color: var(--bg-muted);
  border-color: var(--border-strong);
  color: var(--accent-primary-text) !important;
}

.post-nav-box:not(.post-nav-empty):focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
  border-color: var(--accent-primary);
}

.post-nav-title {
  font-weight: 600;
  font-size: var(--text-base, 1rem);
  line-height: 1.45;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.post-nav-arrow {
  flex-shrink: 0;
  color: var(--text-secondary);
}

.post-nav-box:hover .post-nav-arrow {
  color: var(--accent-primary-text);
}

.post-nav-empty {
  visibility: hidden;
  pointer-events: none;
  border: none;
  background: transparent;
  box-shadow: none;
}

@media (max-width: 640px) {
  .post-navigation-container {
    grid-template-columns: 1fr;
  }

  .post-nav-empty {
    display: none;
  }

  .post-nav-title {
    white-space: normal;
  }
}

/* Separators */
.footer-separator {
  margin: var(--space-5, 20px) 0;
  color: var(--border-strong);
  text-align: center;
  font-size: 0.95rem;
  user-select: none;
  letter-spacing: 0.25em;
}
.footer-separator.bottom-sep {
  display: none;
}
.separator-diamond {
  color: var(--accent-primary);
  font-size: 1.1rem;
}

/* End Meta Block */
.article-end-meta {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  width: 100%;
  padding-bottom: var(--space-8, 32px);
}
.footer-article-title {
  font-family: var(--font-arabic-display);
  font-size: var(--text-xl, 1.35rem);
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 var(--space-2, 8px) 0;
}
.footer-category {
  color: var(--text-secondary);
  font-size: var(--text-sm, 0.875rem);
  margin: 0 0 var(--space-4, 16px) 0;
}
.footer-info {
  display: flex;
  gap: var(--space-3, 12px);
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  font-size: var(--text-sm, 0.875rem);
  color: var(--text-secondary);
  margin-bottom: var(--space-6, 24px);
}
.footer-info .dot {
  color: var(--border-strong);
}
.author-link {
  color: var(--text-primary);
  text-decoration: none;
  font-weight: 600;
}
.author-link:hover {
  color: var(--accent-primary-text);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.back-to-start {
  background-color: var(--bg-surface);
  color: var(--text-primary);
  border: 1px solid var(--border-subtle);
  padding: var(--space-2, 8px) var(--space-4, 16px);
  border-radius: var(--radius-md, 8px);
  cursor: pointer;
  font-family: var(--font-arabic-ui);
  font-size: var(--text-sm, 0.875rem);
  font-weight: 600;
  min-height: 40px;
  transition:
    background-color var(--duration-fast, 140ms) var(--ease-standard),
    border-color var(--duration-fast, 140ms) var(--ease-standard),
    color var(--duration-fast, 140ms) var(--ease-standard);
  margin-bottom: var(--space-5, 20px);
}
.back-to-start:hover {
  background-color: var(--bg-muted);
  border-color: var(--border-strong);
  color: var(--accent-primary-text);
}
.back-to-start:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
  border-color: var(--accent-primary);
}
.all-articles-link {
  color: var(--accent-primary-text);
  text-decoration: none;
  font-size: var(--text-sm, 0.875rem);
  font-weight: 600;
  transition: color var(--duration-fast, 140ms) var(--ease-standard);
}
.all-articles-link:hover {
  color: var(--accent-primary-hover);
  text-decoration: underline;
  text-underline-offset: 3px;
}
`

ArticleFooter.afterDOMLoaded = `
document.addEventListener("nav", () => {
  const btn = document.getElementById("btn-footer-top")
  if (btn) {
    const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" })
    btn.addEventListener("click", scrollToTop)
    window.addCleanup(() => btn.removeEventListener("click", scrollToTop))
  }
})
`

export default (() => ArticleFooter) satisfies QuartzComponentConstructor
