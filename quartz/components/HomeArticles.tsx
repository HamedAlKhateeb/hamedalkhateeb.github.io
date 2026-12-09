import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { resolveRelative } from "../util/path"
import { getDate } from "./Date"

const SectionIcon = ({ name }: { name: "pen" | "spark" | "compass" | "user" | "tag" | "book" | "layers" | "sigma" | "globe" }) => {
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
    case "spark":
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      )
    case "compass":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      )
    case "user":
      return (
        <svg {...props}>
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      )
    case "tag":
      return (
        <svg {...props}>
          <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
          <path d="M7 7h.01" />
        </svg>
      )
    case "layers":
      return (
        <svg {...props}>
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      )
    case "sigma":
      return (
        <svg {...props}>
          <path d="M18 7V4H6l6 8-6 8h12v-3" />
        </svg>
      )
    case "globe":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      )
    default:
      return (
        <svg {...props}>
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      )
  }
}

export default (() => {
  const HomeArticles: QuartzComponent = (props: QuartzComponentProps) => {
    const { fileData, allFiles, cfg } = props
    const slug = (fileData.slug ?? "").toLowerCase()
    if (slug !== "en" && slug !== "en/index") return null

    const englishPages = allFiles
      .filter(
        (page) =>
          page.slug &&
          page.slug !== "index" &&
          page.slug !== "en" &&
          !page.slug.endsWith("/index") &&
          !page.slug.startsWith("tags/") &&
          !page.slug.toLowerCase().startsWith("ar/"),
      )
      .sort((a, b) => {
        const aDate = a.dates?.published ?? new globalThis.Date("1970-01-01")
        const bDate = b.dates?.published ?? new globalThis.Date("1970-01-01")
        return bDate.getTime() - aDate.getTime()
      })

    const latestWritings = englishPages.slice(0, 10)

    const englishMicro = allFiles
      .filter(
        (page) => page.slug && page.slug.startsWith("en/micro/") && !page.slug.endsWith("/index"),
      )
      .sort((a, b) => {
        const aDate = a.dates?.published ?? new globalThis.Date("1970-01-01")
        const bDate = b.dates?.published ?? new globalThis.Date("1970-01-01")
        return bDate.getTime() - aDate.getTime()
      })
    const latestMicro = englishMicro.slice(0, 8)

    const tagCounts = new Map<string, number>()
    for (const page of englishPages) {
      const tags = page.frontmatter?.tags ?? []
      for (const t of tags) {
        if (!t) continue
        tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1)
      }
    }
    const topTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)

    const categories: Array<{
      icon: "book" | "layers" | "sigma" | "globe"
      name: string
      desc: string
      slug: string
    }> = [
      {
        icon: "book",
        name: "Experiences",
        desc: "Reflections on software, building tools, and workflows",
        slug: "Experiences/index",
      },
      {
        icon: "layers",
        name: "Engineering",
        desc: "Engineering problem solving, systems, and structures",
        slug: "Engineering/index",
      },
      {
        icon: "sigma",
        name: "Math",
        desc: "Mathematical explorations and foundations",
        slug: "Math/index",
      },
      {
        icon: "globe",
        name: "Culture",
        desc: "Books, reading, and intellectual notes",
        slug: "Culture/index",
      },
    ]

    return (
      <div class="alfarhan-home-container" dir="ltr">
        <h1 class="sr-only">Hamed Alkhateeb — Seeking Clarity and Understanding</h1>

        {/* Card 1: Latest Writings */}
        {latestWritings.length > 0 && (
          <section class="alfarhan-card-box tadwinat-box">
            <div class="alfarhan-card-banner">
              <a
                href={resolveRelative(fileData.slug!, "Experiences/index" as any)}
                class="alfarhan-banner-right-link"
              >
                <span class="alfarhan-icon-badge">
                  <SectionIcon name="pen" />
                </span>
                <h2 class="alfarhan-banner-title">Writings</h2>
              </a>
              <a
                href={resolveRelative(fileData.slug!, "Experiences/index" as any)}
                class="alfarhan-btn-all"
              >
                All →
              </a>
            </div>

            <div class="alfarhan-card-content tadwinat-content">
              <div class="tadwinat-list">
                {latestWritings.map((article) => {
                  const title = article.frontmatter?.title ?? "Untitled"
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

        {/* Card 2: Snippets */}
        {latestMicro.length > 0 && (
          <section class="alfarhan-card-box shatharat-box">
            <div class="alfarhan-card-banner">
              <a
                href={resolveRelative(fileData.slug!, "en/micro/index" as any)}
                class="alfarhan-banner-right-link"
              >
                <span class="alfarhan-icon-badge">
                  <SectionIcon name="spark" />
                </span>
                <h2 class="alfarhan-banner-title">Snippets</h2>
              </a>
              <a href={resolveRelative(fileData.slug!, "en/micro/index" as any)} class="alfarhan-btn-all">
                All →
              </a>
            </div>

            <div class="alfarhan-card-content tadwinat-content">
              <div class="tadwinat-list">
                {latestMicro.map((article) => {
                  const title = article.frontmatter?.title ?? "Untitled"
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

        {/* Card 3: Topics & Areas */}
        <section class="alfarhan-card-box taxonomy-box">
          <div class="alfarhan-card-banner">
            <div class="alfarhan-banner-right">
              <span class="alfarhan-icon-badge">
                <SectionIcon name="compass" />
              </span>
              <h2 class="alfarhan-banner-title">Topics & Areas</h2>
            </div>
            <span class="alfarhan-meta-pill">{categories.length} Fields</span>
          </div>

          <div class="alfarhan-card-content editorial-card-pad">
            <div class="taxonomy-grid">
              {categories.map((cat) => (
                <a
                  href={resolveRelative(fileData.slug!, cat.slug as any)}
                  key={cat.slug}
                  class="taxonomy-tile"
                >
                  <div class="taxonomy-tile-head">
                    <span class="taxonomy-tile-icon">
                      <SectionIcon name={cat.icon} />
                    </span>
                    <strong class="taxonomy-tile-name">{cat.name}</strong>
                  </div>
                  <span class="taxonomy-tile-desc">{cat.desc}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Card 4: About */}
        <section class="alfarhan-card-box about-box">
          <div class="alfarhan-card-banner">
            <a
              href={resolveRelative(fileData.slug!, "About/index" as any)}
              class="alfarhan-banner-right-link"
            >
              <span class="alfarhan-icon-badge">
                <SectionIcon name="user" />
              </span>
              <h2 class="alfarhan-banner-title">About</h2>
            </a>
            <a href={resolveRelative(fileData.slug!, "About/index" as any)} class="alfarhan-btn-all">
              Read More →
            </a>
          </div>

          <div class="alfarhan-card-content editorial-card-pad">
            <h3 class="author-card-name">Hamed Alkhateeb</h3>
            <p class="author-card-bio">
              Product Manager &amp; Applied Math Researcher. Documenting ideas, code experiments, and
              essays.
            </p>

            <div class="author-social-row">
              <a
                href="https://x.com/HamedAlkhateeb5"
                target="_blank"
                rel="noopener noreferrer"
                class="editorial-chip-link"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.005 4.15H5.059z" />
                </svg>
                <span>X (Twitter)</span>
              </a>

              <a
                href="https://www.linkedin.com/in/hamed-al-khateeb-756661302/"
                target="_blank"
                rel="noopener noreferrer"
                class="editorial-chip-link"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
                <span>LinkedIn</span>
              </a>

              <a href="/index.xml" class="editorial-chip-link">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.199 24C19.199 13.467 10.533 4.8 0 4.8V0c13.165 0 24 10.835 24 24h-4.801zM3.291 17.415c1.814 0 3.293 1.479 3.293 3.295 0 1.813-1.485 3.29-3.301 3.29C1.467 24 0 22.526 0 20.71s1.476-3.294 3.291-3.295zM15.909 24h-4.665c0-6.169-5.075-11.245-11.244-11.245V8.09c8.727 0 15.909 7.184 15.909 15.91z" />
                </svg>
                <span>RSS</span>
              </a>
            </div>
          </div>
        </section>

        {/* Card 5: Tags */}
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
                <h2 class="alfarhan-banner-title">Tags</h2>
              </a>
              <a href={resolveRelative(fileData.slug!, "tags/index" as any)} class="alfarhan-btn-all">
                All Tags →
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

  return HomeArticles
}) satisfies QuartzComponentConstructor
