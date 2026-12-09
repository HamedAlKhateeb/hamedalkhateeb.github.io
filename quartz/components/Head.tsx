import { i18n } from "../i18n"
import { FullSlug, getFileExtension, joinSegments, pathToRoot, simplifySlug } from "../util/path"
import { CSSResourceToStyleElement, JSResourceToScriptElement } from "../util/resources"
import { googleFontSubsetHref } from "../util/theme"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { unescapeHTML } from "../util/escape"
import { CustomOgImagesEmitterName } from "../plugins/emitters/ogImage"
export default (() => {
  const Head: QuartzComponent = ({
    cfg,
    fileData,
    externalResources,
    ctx,
  }: QuartzComponentProps) => {
    const titleSuffix = cfg.pageTitleSuffix ?? ""
    const title =
      (fileData.frontmatter?.title ?? i18n(cfg.locale).propertyDefaults.title) + titleSuffix
    const description =
      fileData.frontmatter?.socialDescription ||
      fileData.frontmatter?.description ||
      unescapeHTML(fileData.description?.trim() || "") ||
      i18n(cfg.locale).propertyDefaults.description

    const { css, js, additionalHead } = externalResources

    const origin = `https://${(cfg.baseUrl ?? "example.com").replace(/\/+$/, "")}`
    const url = new URL(origin + "/")
    const path = url.pathname as FullSlug
    const baseDir = fileData.slug === "404" ? path : pathToRoot(fileData.slug!)
    const iconPath = joinSegments(baseDir, "static/thumbnails/icon.png")

    // Canonical URL: preserve trailing `/` for folder indexes (Cloudflare Pages 308s
    // `/ar/articles` -> `/ar/articles/`) and percent-encode non-ASCII slugs so
    // `<link rel="canonical">` matches `sitemap.xml` and HTTP 200 URLs identically.
    // `/ar/index` duplicates the Arabic root `/`, so canonicalize it to `/`.
    // 404 pages must not emit a canonical tag pointing to `/`.
    const slug = fileData.slug!
    const simplified = simplifySlug(slug)
    const is404 = slug === "404"
    const isDuplicateArHome = slug.toLowerCase() === "ar/index"
    let canonicalUrl: string
    if (is404 || simplified === "/" || isDuplicateArHome) {
      canonicalUrl = origin + "/"
    } else {
      const normalizedPath = encodeURI(simplified.replace(/^\/+/, "")).replaceAll("'", "%27")
      canonicalUrl = `${origin}/${normalizedPath}`
    }
    const socialUrl = canonicalUrl

    const usesCustomOgImage = ctx.cfg.plugins.emitters.some(
      (e) => e.name === CustomOgImagesEmitterName,
    )
    const frontmatterImage = fileData.frontmatter?.cover ?? fileData.frontmatter?.image
    const resolveOgImage = (img: string): string => {
      // absolute URL already → use as-is (LinkedIn requires absolute https)
      if (/^https?:\/\//i.test(img)) return img
      // protocol-relative → force https
      if (img.startsWith("//")) return `https:${img}`
      // root-relative or vault-relative → join with origin
      const clean = img.startsWith("/") ? img : `/${img}`
      return `${origin}${clean}`
    }
    // Default: JPG 1200x630 — لينكدإن لا يدعم WebP/AVIF بشكل موثوق، فاستخدم JPG دائمًا
    // أي صورة غلاف بصيغة غير مدعومة (webp/avif) تُستبدل بالصورة الافتراضية حتى لا تنكسر المعاينة
    const frontmatterExt = frontmatterImage
      ? (getFileExtension(String(frontmatterImage))?.replace(/^\./, "").toLowerCase() ?? "")
      : ""
    const useDefaultOg = !frontmatterImage || frontmatterExt === "webp" || frontmatterExt === "avif"
    // النسخة المربعة 1200×1200: تظهر كاملة في واتساب، وقص المنصات العريضة
    // (لينكدإن/X) لمنتصفها يعيد إظهار اللوحة الأصلية كاملة
    const ogImageDefaultPath = useDefaultOg
      ? `${origin}/static/thumbnails/og-image-square.jpg`
      : resolveOgImage(String(frontmatterImage))
    const ogImageExt =
      getFileExtension(ogImageDefaultPath)?.replace(/^\./, "").toLowerCase() ?? "jpeg"
    const ogImageMime = ogImageExt === "jpg" ? "jpeg" : ogImageExt

    // article vs website: المقالات تكون article عشان لينكدإن يعرضها صح
    // article vs website: المقالات تكون article عشان لينكدإن يعرضها صح
    const isFolderOrIndex =
      slug === "index" || slug.endsWith("/index") || slug === "tags" || slug.startsWith("tags/")
    const ogType = isFolderOrIndex ? "website" : "article"
    const isArabicPage = slug === "index" || slug === "" || slug.toLowerCase().startsWith("ar")
    const ogLocale = isArabicPage ? "ar_AR" : "en_US"
    // صفحات الوسوم و404 لا تُفهرس — لا تظهر في بحث جوجل
    const isNoIndex = slug === "404" || slug === "tags" || slug.startsWith("tags/")

    // Truthful JSON-LD structured data (WebSite / BlogPosting / BreadcrumbList)
    const isHomePage =
      slug === "index" || slug === "" || slug === "ar/index" || slug === "en/index" || slug === "en"
    const authorName = isArabicPage ? "حامد الخطيب" : "Hamed Alkhateeb"
    const jsonLdGraphs: Record<string, unknown>[] = []

    if (isHomePage) {
      jsonLdGraphs.push({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: cfg.pageTitle,
        url: canonicalUrl,
        inLanguage: isArabicPage ? "ar" : "en",
        author: {
          "@type": "Person",
          name: authorName,
          url: origin + "/",
        },
      })
    } else if (ogType === "article" && !isNoIndex) {
      const publishedIso = (fileData.dates?.published ?? fileData.dates?.created)?.toISOString()
      const modifiedIso = (fileData.dates?.modified ?? fileData.dates?.published)?.toISOString()
      const articleSchema: Record<string, unknown> = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: title,
        description,
        url: canonicalUrl,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
        inLanguage: isArabicPage ? "ar" : "en",
        author: {
          "@type": "Person",
          name: authorName,
          url: origin + "/",
        },
        image: ogImageDefaultPath,
      }
      if (publishedIso) articleSchema.datePublished = publishedIso
      if (modifiedIso) articleSchema.dateModified = modifiedIso
      jsonLdGraphs.push(articleSchema)
    }

    if (!isHomePage && !isNoIndex) {
      const segments = simplified.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean)
      const breadcrumbItems: Record<string, unknown>[] = [
        {
          "@type": "ListItem",
          position: 1,
          name: isArabicPage ? "الرئيسية" : "Home",
          item: origin + "/",
        },
      ]
      let accPath = ""
      segments.forEach((seg, idx) => {
        accPath += "/" + seg
        const isLast = idx === segments.length - 1
        breadcrumbItems.push({
          "@type": "ListItem",
          position: idx + 2,
          name: isLast ? title : decodeURIComponent(seg),
          item: origin + accPath,
        })
      })
      jsonLdGraphs.push({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbItems,
      })
    }

    return (
      <head>
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-3QGXK7JG0G"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-3QGXK7JG0G');
        `,
          }}
        ></script>
        <title>{title}</title>
        <meta charSet="utf-8" />
        {cfg.theme.cdnCaching && cfg.theme.fontOrigin === "googleFonts" && (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <link
              rel="stylesheet"
              href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@500;600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Amiri:ital,wght@0,400;0,700;1,400&family=Aref+Ruqaa:wght@400;700&family=Cairo:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
            />
            {cfg.theme.typography.title && (
              <link rel="stylesheet" href={googleFontSubsetHref(cfg.theme, cfg.pageTitle)} />
            )}
          </>
        )}
        <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossOrigin="anonymous" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#F6F7F4" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#13181A" />

        <meta property="og:site_name" content={cfg.pageTitle}></meta>
        <meta property="og:title" content={title} />
        <meta property="og:type" content={ogType} />
        <meta property="og:locale" content={ogLocale} />
        {isNoIndex && <meta name="robots" content="noindex" />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta property="og:description" content={description} />
        <meta property="og:image:alt" content={title} />
        <meta name="author" content={cfg.pageTitle} />

        {!usesCustomOgImage && (
          <>
            <meta property="og:image" content={ogImageDefaultPath} />
            <meta property="og:image:secure_url" content={ogImageDefaultPath} />
            <meta property="og:image:url" content={ogImageDefaultPath} />
            <link rel="image_src" href={ogImageDefaultPath} />
            <meta name="twitter:image" content={ogImageDefaultPath} />
            <meta name="twitter:image:alt" content={title} />
            <meta property="og:image:type" content={`image/${ogImageMime}`} />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content={useDefaultOg ? "1200" : "630"} />
          </>
        )}

        {ogType === "article" && (
          <>
            {(fileData.dates?.published ?? fileData.dates?.modified) && (
              <meta
                property="article:published_time"
                content={(fileData.dates.published ?? fileData.dates.modified)!.toISOString()}
              />
            )}
            {fileData.dates?.modified && (
              <meta
                property="article:modified_time"
                content={fileData.dates.modified.toISOString()}
              />
            )}
            <meta property="article:author" content={cfg.pageTitle} />
            {(fileData.frontmatter?.tags ?? []).map((tag) => (
              <meta property="article:tag" content={tag} />
            ))}
          </>
        )}

        {cfg.baseUrl && (
          <>
            {!is404 && <link rel="canonical" href={canonicalUrl}></link>}
            <meta property="twitter:domain" content={cfg.baseUrl}></meta>
            <meta property="og:url" content={socialUrl}></meta>
            <meta property="twitter:url" content={socialUrl}></meta>
          </>
        )}

        <link rel="icon" href={iconPath} />
        <meta name="description" content={description} />
        <meta name="generator" content="Quartz" />
        <meta
          name="google-site-verification"
          content="RvjcbTmq75nTxaiEgp-3J8I6NuH6KvkhxUsITh_zUSU"
        />
        {jsonLdGraphs.map((schema, idx) => (
          <script
            key={idx}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
          />
        ))}
        <script
          src={joinSegments(baseDir, "static/math-canvas.js")}
          defer
          data-persist="true"
        ></script>

        {css.map((resource) => CSSResourceToStyleElement(resource, true))}
        {js
          .filter((resource) => resource.loadTime === "beforeDOMReady")
          .map((res) => JSResourceToScriptElement(res, true))}
        {additionalHead.map((resource) => {
          if (typeof resource === "function") {
            return resource(fileData)
          } else {
            return resource
          }
        })}
      </head>
    )
  }

  return Head
}) satisfies QuartzComponentConstructor
