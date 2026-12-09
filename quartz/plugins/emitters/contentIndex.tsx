import { Root } from "hast"
import { GlobalConfiguration } from "../../cfg"
import { getDate } from "../../components/Date"
import { escapeHTML } from "../../util/escape"
import { FilePath, FullSlug, SimpleSlug, joinSegments, simplifySlug } from "../../util/path"
import { QuartzEmitterPlugin } from "../types"
import { toHtml } from "hast-util-to-html"
import { write } from "./helpers"
import { i18n } from "../../i18n"

export type ContentIndexMap = Map<FullSlug, ContentDetails>
export type ContentDetails = {
  slug: FullSlug
  filePath: FilePath
  title: string
  links: SimpleSlug[]
  tags: string[]
  content: string
  richContent?: string
  date?: Date
  description?: string
}

interface Options {
  enableSiteMap: boolean
  enableRSS: boolean
  rssLimit?: number
  rssFullHtml: boolean
  rssSlug: string
  includeEmptyFiles: boolean
  /** Optional partition for the RSS feed only (sitemap always stays complete).
   *  Used to split feeds per language, e.g. (slug) => slug.startsWith("ar/") */
  rssFilter?: (slug: FullSlug, details: ContentDetails) => boolean
}

const defaultOptions: Options = {
  enableSiteMap: true,
  enableRSS: true,
  rssLimit: 10,
  rssFullHtml: false,
  rssSlug: "index",
  includeEmptyFiles: true,
}

function generateSiteMap(cfg: GlobalConfiguration, idx: ContentIndexMap): string {
  const base = cfg.baseUrl ?? ""
  const allSlugs = Array.from(idx.keys())
  const createURLEntry = (slug: SimpleSlug, content: ContentDetails): string => `  <url>
    <loc>https://${escapeHTML(joinSegments(base, encodeURI(slug).replaceAll("'", "%27")))}</loc>
    ${content.date ? `<lastmod>${content.date.toISOString()}</lastmod>` : ""}
  </url>`
  const urls = Array.from(idx)
    .filter(([slug, content]) => {
      if (slug.endsWith(".en")) return false
      // Exclude duplicate Arabic home (/ar/index canonicalizes to /)
      if (slug.toLowerCase() === "ar/index") return false
      // Exclude empty 0-post folder indexes with no substantive body text
      // (they automatically re-enter the sitemap as soon as a post is published inside them)
      if (slug.endsWith("/index") && slug !== "index" && slug.toLowerCase() !== "en/index") {
        const folderPrefix = slug.slice(0, -"/index".length).toLowerCase() + "/"
        const hasChildContent = allSlugs.some(
          (s) => s.toLowerCase().startsWith(folderPrefix) && !s.toLowerCase().endsWith("/index"),
        )
        const hasSubstantiveBody = (content.content ?? "").trim().length >= 80
        if (!hasChildContent && !hasSubstantiveBody) return false
      }
      return true
    })
    .map(([slug, content]) => createURLEntry(simplifySlug(slug), content))
    .join("\n")
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`
}

function generateRSSFeed(
  cfg: GlobalConfiguration,
  idx: ContentIndexMap,
  limit?: number,
  filter?: (slug: FullSlug, details: ContentDetails) => boolean,
): string {
  const base = cfg.baseUrl ?? ""

  const createURLEntry = (slug: SimpleSlug, content: ContentDetails): string => `<item>
    <title>${escapeHTML(content.title)}</title>
    <link>https://${escapeHTML(joinSegments(base, encodeURI(slug).replaceAll("'", "%27")))}</link>
    <guid>https://${escapeHTML(joinSegments(base, encodeURI(slug).replaceAll("'", "%27")))}</guid>
    <description><![CDATA[ ${content.richContent ?? content.description} ]]></description>
    <pubDate>${content.date?.toUTCString()}</pubDate>
  </item>`

  const items = Array.from(idx)
    .filter(([slug]) => !slug.endsWith(".en"))
    .filter(([slug, details]) => (filter ? filter(slug, details) : true))
    .sort(([_, f1], [__, f2]) => {
      if (f1.date && f2.date) {
        return f2.date.getTime() - f1.date.getTime()
      } else if (f1.date && !f2.date) {
        return -1
      } else if (!f1.date && f2.date) {
        return 1
      }

      return f1.title.localeCompare(f2.title)
    })
    .map(([slug, content]) => createURLEntry(simplifySlug(slug), content))
    .slice(0, limit ?? idx.size)
    .join("")

  return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
    <channel>
      <title>${escapeHTML(cfg.pageTitle)}</title>
      <link>https://${base}</link>
      <description>${!!limit ? i18n(cfg.locale).pages.rss.lastFewNotes({ count: limit }) : i18n(cfg.locale).pages.rss.recentNotes} on ${escapeHTML(
        cfg.pageTitle,
      )}</description>
      <generator>Quartz -- quartz.jzhao.xyz</generator>
      ${items}
    </channel>
  </rss>`
}

export const ContentIndex: QuartzEmitterPlugin<Partial<Options>> = (opts) => {
  opts = { ...defaultOptions, ...opts }
  return {
    name: "ContentIndex",
    async *emit(ctx, content) {
      const cfg = ctx.cfg.configuration
      const linkIndex: ContentIndexMap = new Map()
      for (const [tree, file] of content) {
        const slug = file.data.slug!
        const date = getDate(ctx.cfg.configuration, file.data) ?? new Date()
        if (opts?.includeEmptyFiles || (file.data.text && file.data.text !== "")) {
          linkIndex.set(slug, {
            slug,
            filePath: file.data.relativePath!,
            title: file.data.frontmatter?.title!,
            links: file.data.links ?? [],
            tags: file.data.frontmatter?.tags ?? [],
            content: file.data.text ?? "",
            richContent: opts?.rssFullHtml
              ? escapeHTML(toHtml(tree as Root, { allowDangerousHtml: true }))
              : undefined,
            date: date,
            description: file.data.description ?? "",
          })
        }
      }

      if (opts?.enableSiteMap) {
        yield write({
          ctx,
          content: generateSiteMap(cfg, linkIndex),
          slug: "sitemap" as FullSlug,
          ext: ".xml",
        })
      }

      if (opts?.enableRSS) {
        yield write({
          ctx,
          content: generateRSSFeed(cfg, linkIndex, opts.rssLimit, opts.rssFilter),
          slug: (opts?.rssSlug ?? "index") as FullSlug,
          ext: ".xml",
        })
      }

      const fp = joinSegments("static", "contentIndex") as FullSlug
      const simplifiedIndex = Object.fromEntries(
        Array.from(linkIndex).map(([slug, content]) => {
          // remove description and from content index as nothing downstream
          // actually uses it. we only keep it in the index as we need it
          // for the RSS feed
          delete content.description
          delete content.date
          return [slug, content]
        }),
      )

      yield write({
        ctx,
        content: JSON.stringify(simplifiedIndex),
        slug: fp,
        ext: ".json",
      })
    },
    externalResources: (ctx) => {
      if (opts?.enableRSS) {
        const feedSlug = opts?.rssSlug ?? "index"
        const isDefault = feedSlug === "index"
        return {
          additionalHead: [
            <link
              rel="alternate"
              type="application/rss+xml"
              title={isDefault ? "RSS Feed" : `RSS Feed (${feedSlug})`}
              href={`https://${ctx.cfg.configuration.baseUrl}/${feedSlug}.xml`}
            />,
          ],
        }
      }
    },
  }
}
