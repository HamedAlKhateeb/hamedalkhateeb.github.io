import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { resolveRelative } from "../util/path"
import { getDate } from "./Date"

const SectionIcon = ({ name }: { name: "note" | "pen" | "feather" | "tag" | "book" | "link" | "video" | "image" }) => {
  const props = {
    width: "16",
    height: "16",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.75",
    "stroke-linecap": "round" as const,
    "stroke-linejoin": "round" as const,
    "aria-hidden": "true" as const,
  }
  switch (name) {
    case "pen":
      return (
        <svg {...props}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      )
    case "feather":
      return (
        <svg {...props}>
          <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
          <line x1="16" y1="8" x2="2" y2="22" />
          <line x1="17.5" y1="15" x2="9" y2="15" />
        </svg>
      )
    case "tag":
      return (
        <svg {...props}>
          <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
          <path d="M7 7h.01" />
        </svg>
      )
    case "book":
      return (
        <svg {...props} width="14" height="14">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      )
    case "link":
      return (
        <svg {...props} width="14" height="14">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      )
    case "video":
      return (
        <svg {...props} width="14" height="14">
          <polygon points="23 7 16 12 23 17 23 7" />
          <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
        </svg>
      )
    case "image":
      return (
        <svg {...props} width="14" height="14">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      )
    default:
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      )
  }
}

export default (() => {
  const HomeArticlesAr: QuartzComponent = (props: QuartzComponentProps) => {
    const { fileData, allFiles, cfg } = props
    const slug = (fileData.slug ?? "").toLowerCase()
    const isRootOrAr =
      slug === "index" ||
      slug === "" ||
      slug === "ar/index" ||
      slug === "ar" ||
      slug === "ar/"
    if (!isRootOrAr) return null

    // 1. Articles (تدوينات)
    const arabicArticles = allFiles
      .filter(
        (page) =>
          page.slug &&
          (page.slug.startsWith("ar/articles/") || page.slug.startsWith("articles/")) &&
          !page.slug.endsWith("/index"),
      )
      .sort((a, b) => {
        const aDate =
          getDate(cfg, a) ?? a.dates?.created ?? a.dates?.published ?? new globalThis.Date("1970-01-01")
        const bDate =
          getDate(cfg, b) ?? b.dates?.created ?? b.dates?.published ?? new globalThis.Date("1970-01-01")
        return bDate.getTime() - aDate.getTime()
      })

    // 2. Micro posts (شذرات)
    const arabicMicro = allFiles
      .filter(
        (page) =>
          page.slug &&
          (page.slug.startsWith("ar/micro/") || page.slug.startsWith("micro/")) &&
          !page.slug.endsWith("/index"),
      )
      .sort((a, b) => {
        const aDate =
          getDate(cfg, a) ?? a.dates?.created ?? a.dates?.published ?? new globalThis.Date("1970-01-01")
        const bDate =
          getDate(cfg, b) ?? b.dates?.created ?? b.dates?.published ?? new globalThis.Date("1970-01-01")
        return bDate.getTime() - aDate.getTime()
      })

    // 3. Poems (شعر)
    const arabicPoems = allFiles
      .filter(
        (page) =>
          page.slug && page.slug.startsWith("ar/poetry/") && !page.slug.endsWith("/index"),
      )
      .sort((a, b) => {
        const aDate =
          getDate(cfg, a) ?? a.dates?.created ?? a.dates?.published ?? new globalThis.Date("1970-01-01")
        const bDate =
          getDate(cfg, b) ?? b.dates?.created ?? b.dates?.published ?? new globalThis.Date("1970-01-01")
        return bDate.getTime() - aDate.getTime()
      })

    const latestArticles = arabicArticles.slice(0, 10)
    const latestMicro = arabicMicro.slice(0, 8)
    const latestPoems = arabicPoems.slice(0, 6)

    // 4. Arabic tags
    const tagCounts = new Map<string, number>()
    for (const page of allFiles) {
      if (
        !page.slug ||
        (!page.slug.startsWith("ar/articles/") && !page.slug.startsWith("ar/micro/"))
      )
        continue
      const tags = page.frontmatter?.tags ?? []
      for (const t of tags) {
        if (!t) continue
        tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1)
      }
    }
    const topTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)

    const getKindMeta = (item: any) => {
      const kind = (item.frontmatter?.kind as string) || "خاطرة"
      let icon: "note" | "book" | "link" | "video" | "image" = "note"
      if (kind.includes("كتاب")) icon = "book"
      else if (kind.includes("رابط")) icon = "link"
      else if (kind.includes("فيديو") || kind.includes("يوتيوب")) icon = "video"
      else if (kind.includes("صورة") || kind.includes("صور")) icon = "image"

      const dateObj = getDate(cfg, item)
      const dateStr = dateObj
        ? dateObj.toLocaleDateString("ar-EG", { month: "short", day: "numeric" })
        : ""

      return { icon, label: `${kind} · ${dateStr}` }
    }

    return (
      <div class="alfarhan-home-container" dir="rtl">
        <h1 class="sr-only">مدونة حامد الخطيب — شذرات، تدوينات، وتأملات</h1>

        {/* 1. شذرات (Micro-posts) */}
        {latestMicro.length > 0 && (
          <section class="alfarhan-card-box shatharat-box">
            <div class="alfarhan-card-banner">
              <a
                href={resolveRelative(fileData.slug!, "ar/micro/index" as any)}
                class="alfarhan-banner-right-link"
              >
                <span class="alfarhan-icon-badge">
                  <SectionIcon name="note" />
                </span>
                <h2 class="alfarhan-banner-title">شذرات</h2>
              </a>
              <a
                href={resolveRelative(fileData.slug!, "ar/micro/index" as any)}
                class="alfarhan-btn-all"
              >
                الكل ←
              </a>
            </div>

            <div class="alfarhan-card-content shatharat-content">
              <div class="shatharat-timeline-track">
                {latestMicro.map((item) => {
                  const meta = getKindMeta(item)
                  const thumb = (item.frontmatter?.image ?? item.frontmatter?.cover) as
                    | string
                    | undefined
                  const text = item.text ?? item.description ?? ""
                  const cleanText = text.replace(/^[#>\s-]+/gm, "").trim().slice(0, 220)

                  return (
                    <article class="shatharat-timeline-row" key={item.slug}>
                      <span class="timeline-dot" aria-hidden="true" />
                      <div class="shatharat-body">
                        <div class="shatharat-meta">
                          <span class="meta-icon">
                            <SectionIcon name={meta.icon} />
                          </span>
                          <span class="meta-text">{meta.label}</span>
                        </div>
                        <a
                          href={resolveRelative(fileData.slug!, item.slug!)}
                          class="shatharat-text-link"
                        >
                          <p class="shatharat-excerpt">{cleanText} ...</p>
                        </a>
                      </div>
                      {thumb && (
                        <a
                          href={resolveRelative(fileData.slug!, item.slug!)}
                          class="shatharat-thumb-wrap"
                        >
                          <img
                            src={thumb}
                            alt={item.frontmatter?.title ?? ""}
                            class="shatharat-thumb-img"
                            loading="lazy"
                          />
                        </a>
                      )}
                    </article>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {/* 2. تدوينات (Articles) */}
        {latestArticles.length > 0 && (
          <section class="alfarhan-card-box tadwinat-box">
            <div class="alfarhan-card-banner">
              <a
                href={resolveRelative(fileData.slug!, "ar/articles/index" as any)}
                class="alfarhan-banner-right-link"
              >
                <span class="alfarhan-icon-badge">
                  <SectionIcon name="pen" />
                </span>
                <h2 class="alfarhan-banner-title">تدوينات</h2>
              </a>
              <a
                href={resolveRelative(fileData.slug!, "ar/articles/index" as any)}
                class="alfarhan-btn-all"
              >
                الكل ←
              </a>
            </div>

            <div class="alfarhan-card-content tadwinat-content">
              <div class="tadwinat-list">
                {latestArticles.map((article) => {
                  const title = article.frontmatter?.title ?? "بدون عنوان"
                  const dateObj = getDate(cfg, article)
                  const dateFormatted = dateObj
                    ? `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`
                    : ""
                  return (
                    <div class="tadwinat-item" key={article.slug}>
                      <a
                        href={resolveRelative(fileData.slug!, article.slug!)}
                        class="tadwinat-title-link"
                      >
                        {title}
                      </a>
                      <span class="tadwinat-dots" aria-hidden="true" />
                      <time class="tadwinat-date">{dateFormatted}</time>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {/* 3. ديوان الشعر */}
        {latestPoems.length > 0 && (
          <section class="alfarhan-card-box poetry-box">
            <div class="alfarhan-card-banner">
              <a
                href={resolveRelative(fileData.slug!, "ar/poetry/index" as any)}
                class="alfarhan-banner-right-link"
              >
                <span class="alfarhan-icon-badge">
                  <SectionIcon name="feather" />
                </span>
                <h2 class="alfarhan-banner-title">ديوان الشعر</h2>
              </a>
              <a
                href={resolveRelative(fileData.slug!, "ar/poetry/index" as any)}
                class="alfarhan-btn-all"
              >
                الكل ←
              </a>
            </div>

            <div class="alfarhan-card-content tadwinat-content">
              <div class="tadwinat-list">
                {latestPoems.map((poem) => {
                  const title = poem.frontmatter?.title ?? "قصيدة"
                  return (
                    <div class="tadwinat-item" key={poem.slug}>
                      <a
                        href={resolveRelative(fileData.slug!, poem.slug!)}
                        class="tadwinat-title-link"
                      >
                        {title}
                      </a>
                      <span class="tadwinat-dots" aria-hidden="true" />
                      <span class="tadwinat-tag">شعر</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {/* 4. وسوم (Tags) */}
        {topTags.length > 0 && (
          <section class="alfarhan-card-box tags-box">
            <div class="alfarhan-card-banner">
              <a
                href={resolveRelative(fileData.slug!, "tags/index" as any)}
                class="alfarhan-banner-right-link"
              >
                <span class="alfarhan-icon-badge">
                  <SectionIcon name="tag" />
                </span>
                <h2 class="alfarhan-banner-title">وسوم</h2>
              </a>
              <a href={resolveRelative(fileData.slug!, "tags/index" as any)} class="alfarhan-btn-all">
                كل الوسوم ←
              </a>
            </div>

            <div class="alfarhan-card-content editorial-card-pad">
              <div class="editorial-tags-wrap">
                {topTags.map(([tag, count]) => (
                  <a
                    href={resolveRelative(fileData.slug!, `tags/${tag}` as any)}
                    key={tag}
                    class="editorial-tag-chip"
                  >
                    <span>#{tag.replace(/_/g, " ")}</span>
                    <span class="editorial-tag-count">{count}</span>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    )
  }

  return HomeArticlesAr
}) satisfies QuartzComponentConstructor
