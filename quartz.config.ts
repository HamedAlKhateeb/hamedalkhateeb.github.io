import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"
import { AutoRTL } from "./quartz/plugins/transformers/autoRTL"

/**
 * Quartz 4 Configuration
 *
 * See https://quartz.jzhao.xyz/configuration for more information.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "حامد الخطيب",
    pageTitleSuffix: "",
    enableSPA: true,
    enablePopovers: true,
    analytics: {
      provider: "plausible",
    },
    locale: "en-US",
    baseUrl: "hamedalkhateeb.pages.dev",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "created",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: {
        header: "Noto Sans Arabic",
        body: "Amiri",
        code: "JetBrains Mono",
      },
      colors: {
        lightMode: {
          light: "#F6F7F4",
          lightgray: "#E1E7E4",
          gray: "#65747A",
          darkgray: "#25343A",
          dark: "#25343A",
          secondary: "#168C83",
          tertiary: "#D98B43",
          highlight: "rgba(22, 140, 131, 0.09)",
          textHighlight: "rgba(217, 139, 67, 0.25)",
        },
        darkMode: {
          light: "#13181A",
          lightgray: "#2A3439",
          gray: "#A2B0B5",
          darkgray: "#EDF1EF",
          dark: "#EDF1EF",
          secondary: "#2AB5AA",
          tertiary: "#E29D5B",
          highlight: "rgba(42, 181, 170, 0.14)",
          textHighlight: "rgba(226, 157, 91, 0.28)",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "git", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest", openLinksInNewTab: true }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
      AutoRTL(),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
        rssLimit: 25,
      }),
      // فيد عربي مستقل (ar.xml) وفيد إنجليزي مستقل (en.xml) — sitemap يبقى كاملًا
      Plugin.ContentIndex({
        enableSiteMap: false,
        enableRSS: true,
        rssLimit: 25,
        rssSlug: "ar",
        rssFilter: (slug) => slug === "ar" || slug.startsWith("ar/"),
      }),
      Plugin.ContentIndex({
        enableSiteMap: false,
        enableRSS: true,
        rssLimit: 25,
        rssSlug: "en",
        rssFilter: (slug) => !(slug === "ar" || slug.startsWith("ar/")),
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
      // Comment out CustomOgImages to speed up build time
      // Plugin.CustomOgImages(),
    ],
  },
}

export default config
