import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
// @ts-ignore
import script from "./scripts/comments.inline"

type Options = {
  provider: "firebase"
  options: {
    apiKey: string
    authDomain: string
    projectId: string
    storageBucket: string
    messagingSenderId: string
    appId: string
    measurementId?: string
  }
}

export default ((opts: Options) => {
  const Comments: QuartzComponent = ({ displayClass, fileData }: QuartzComponentProps) => {
    const disableComment: boolean =
      typeof fileData.frontmatter?.comments !== "undefined" &&
      (!fileData.frontmatter?.comments || fileData.frontmatter?.comments === "false")

    const slug = (fileData.slug ?? "").toLowerCase()

    // التعليقات مسموحة فقط في: التدوينات العربية، التدوينات الإنجليزية، الشذرات، والقصائد
    const isArabicArticle = slug.startsWith("ar/articles/") && !slug.endsWith("/index")
    const isMicro =
      (slug.startsWith("ar/micro/") || slug.startsWith("en/micro/")) && !slug.endsWith("/index")
    const isPoetry = slug.startsWith("ar/poetry/") && !slug.endsWith("/index")
    const isEnglishArticle =
      !slug.startsWith("ar/") &&
      (slug.startsWith("experiences/") ||
        slug.startsWith("engineering/") ||
        slug.startsWith("math/") ||
        slug.startsWith("culture/") ||
        slug.startsWith("en/")) &&
      !slug.endsWith("/index") &&
      slug !== "en"

    const isAllowed = isArabicArticle || isMicro || isPoetry || isEnglishArticle

    if (disableComment || !isAllowed) return <></>

    const lang = slug.startsWith("ar/") || slug === "ar" ? "ar" : "en"

    return (
      <div
        class={classNames(displayClass, "firebase-comments")}
        data-firebase-config={JSON.stringify(opts.options)}
        data-slug={slug}
        data-lang={lang}
        dir={lang === "ar" ? "rtl" : "ltr"}
      ></div>
    )
  }

  Comments.afterDOMLoaded = script
  Comments.css = `
    /* ════════════════════════════════════════════════════════════
       Editorial Comments, Reactions & Social Share System
       ════════════════════════════════════════════════════════════ */

    .firebase-comments {
      margin: var(--space-10, 40px) auto var(--space-6, 24px) auto;
      padding-top: var(--space-8, 32px);
      border-top: 1px solid var(--border-subtle);
      width: 100%;
      max-width: var(--reading-width, 880px);
      box-sizing: border-box;
      color: var(--text-primary);
    }

    .firebase-comments[dir="ltr"],
    .firebase-comments[data-lang="en"] {
      direction: ltr !important;
      text-align: left !important;
      font-family: var(--font-english);
    }

    .firebase-comments[dir="rtl"],
    .firebase-comments[data-lang="ar"] {
      direction: rtl !important;
      text-align: right !important;
      font-family: var(--font-arabic-ui);
    }

    .firebase-comments .fc-header,
    .firebase-comments .fc-title,
    .firebase-comments .fc-share-title,
    .firebase-comments .fc-reactions-title {
      font-family: var(--font-arabic-display);
    }

    .firebase-comments .fc-reply {
      border-inline-start: 2px solid var(--border-strong);
      margin-inline-start: var(--space-5, 20px);
      padding-inline-start: var(--space-4, 16px);
    }

    /* ── Article Reactions Card ── */
    .fc-article-reactions {
      margin-bottom: var(--space-6, 24px);
      padding: var(--space-5, 20px) var(--space-6, 24px);
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      box-shadow: var(--shadow-xs);
      border-radius: var(--radius-lg, 12px);
      text-align: center;
    }
    .fc-reactions-title {
      font-size: var(--text-base, 1rem);
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: var(--space-4, 16px);
    }
    .fc-reactions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: var(--space-2, 8px);
    }
    .fc-reaction-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      min-height: 36px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md, 8px);
      background: var(--bg-muted);
      cursor: pointer;
      font-size: 0.95rem;
      color: var(--text-primary);
      transition: background-color var(--duration-fast) var(--ease-standard), border-color var(--duration-fast) var(--ease-standard);
      user-select: none;
    }
    .fc-reaction-btn:hover {
      background: var(--bg-hover);
      border-color: var(--border-strong);
    }
    .fc-reaction-btn.reacted {
      background: var(--accent-primary-subtle);
      border-color: var(--accent-primary);
      color: var(--accent-primary-text);
    }
    .fc-reaction-count {
      font-size: var(--text-xs, 0.78rem);
      color: inherit;
      font-weight: 600;
    }

    /* ── Social Share Card (Consistent 40x40px 1:1 Icon Controls) ── */
    .fc-share-wrapper {
      text-align: center;
      margin-top: var(--space-5, 20px);
      margin-bottom: var(--space-8, 32px);
      padding-bottom: var(--space-6, 24px);
      border-bottom: 1px solid var(--border-subtle);
    }
    .fc-share-title {
      font-size: var(--text-sm, 0.875rem);
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: var(--space-3, 12px);
    }
    .fc-share-buttons {
      display: flex;
      justify-content: center;
      gap: var(--space-2, 8px);
      flex-wrap: wrap;
    }
    .fc-share-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--icon-btn-size, 40px);
      height: var(--icon-btn-size, 40px);
      aspect-ratio: 1 / 1;
      padding: 0;
      cursor: pointer;
      border-radius: var(--radius-md, 8px);
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      color: var(--text-secondary);
      transition: background-color var(--duration-fast) var(--ease-standard), border-color var(--duration-fast) var(--ease-standard), color var(--duration-fast) var(--ease-standard);
      text-decoration: none;
    }
    .fc-share-btn svg {
      width: 18px;
      height: 18px;
    }
    .fc-share-btn:hover {
      background: var(--bg-muted);
      border-color: var(--accent-primary);
      color: var(--accent-primary-text);
    }

    /* ── Comments Header & Tabs ── */
    .fc-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-5, 20px);
      flex-wrap: wrap;
      gap: var(--space-3, 12px);
    }
    .fc-title {
      font-size: var(--text-xl, 1.35rem);
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }
    .fc-auth-tabs {
      display: flex;
      gap: var(--space-2, 8px);
      align-items: center;
    }
    .fc-tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      min-height: 36px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md, 8px);
      background: var(--bg-surface);
      color: var(--text-secondary);
      font-size: var(--text-sm, 0.875rem);
      font-family: inherit;
      font-weight: 600;
      cursor: pointer;
      transition: background-color var(--duration-fast) var(--ease-standard), border-color var(--duration-fast) var(--ease-standard), color var(--duration-fast) var(--ease-standard);
      white-space: nowrap;
    }
    .fc-tab-btn:hover {
      background: var(--bg-muted);
      color: var(--text-primary);
    }
    .fc-tab-active {
      background: var(--accent-primary-subtle) !important;
      border-color: var(--accent-primary) !important;
      color: var(--accent-primary-text) !important;
    }

    /* ── Auth Area ── */
    .fc-google-login-area {
      margin-bottom: var(--space-4, 16px);
    }
    .fc-login-btn {
      background: var(--bg-surface);
      color: var(--text-primary);
      border: 1px solid var(--border-strong);
      padding: 8px 16px;
      min-height: 40px;
      border-radius: var(--radius-md, 8px);
      cursor: pointer;
      font-size: var(--text-sm, 0.875rem);
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: background-color var(--duration-fast) var(--ease-standard), border-color var(--duration-fast) var(--ease-standard);
    }
    .fc-login-btn:hover {
      background: var(--bg-muted);
      border-color: var(--accent-primary);
    }
    .fc-user-info {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 12px;
      background: var(--bg-muted);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md, 8px);
      width: fit-content;
      margin-bottom: var(--space-3, 12px);
    }
    .fc-user-avatar {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 1px solid var(--border-subtle);
    }
    .fc-logout-btn {
      background: none;
      border: none;
      color: var(--text-secondary);
      cursor: pointer;
      font-size: var(--text-xs, 0.78rem);
      text-decoration: underline;
      font-family: inherit;
    }
    .fc-logout-btn:hover {
      color: var(--state-error);
    }

    /* ── Compose & Editor Wrap ── */
    .fc-compose {
      display: flex;
      flex-direction: column;
      gap: var(--space-3, 12px);
      margin-bottom: var(--space-8, 32px);
    }
    .fc-editor-wrap {
      display: flex;
      flex-direction: column;
      border: 1px solid var(--border-subtle);
      box-shadow: var(--shadow-xs);
      border-radius: var(--radius-md, 8px);
      background: var(--bg-surface);
      overflow: hidden;
      transition: border-color var(--duration-fast) var(--ease-standard), box-shadow var(--duration-fast) var(--ease-standard);
    }
    .fc-editor-wrap:focus-within {
      border-color: var(--accent-primary);
      box-shadow: var(--focus-ring);
    }

    .fc-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 10px;
      background: var(--bg-muted);
      border-bottom: 1px solid var(--border-subtle);
      flex-wrap: wrap;
      gap: 6px;
    }
    .fc-toolbar-tools {
      display: flex;
      gap: 4px;
      align-items: center;
    }
    .fc-toolbar-tools button {
      background: transparent;
      border: 1px solid transparent;
      border-radius: var(--radius-xs, 4px);
      cursor: pointer;
      padding: 4px 8px;
      min-width: 30px;
      min-height: 28px;
      color: var(--text-primary);
      font-size: var(--text-sm, 0.875rem);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color var(--duration-fast), border-color var(--duration-fast), color var(--duration-fast);
    }
    .fc-toolbar-tools button:hover {
      background: var(--bg-surface);
      border-color: var(--border-subtle);
    }
    .fc-toolbar-tools button.is-active {
      background: var(--accent-primary-subtle);
      border-color: var(--accent-primary);
      color: var(--accent-primary-text);
    }

    .fc-link-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      padding: 8px 10px;
      background: var(--bg-muted);
      border-bottom: 1px solid var(--border-subtle);
    }
    .fc-link-input {
      flex: 1 1 140px;
      min-width: 0;
      padding: 5px 10px;
      min-height: 32px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-xs, 4px);
      background: var(--bg-surface);
      color: var(--text-primary);
      font-family: inherit;
      font-size: var(--text-xs, 0.8rem);
      box-sizing: border-box;
    }
    .fc-link-input:focus {
      outline: none;
      border-color: var(--accent-primary);
    }
    .fc-link-apply-btn {
      padding: 5px 12px;
      min-height: 32px;
      border: 1px solid var(--accent-primary);
      border-radius: var(--radius-xs, 4px);
      background: var(--accent-primary);
      color: #ffffff;
      font-family: inherit;
      font-size: var(--text-xs, 0.78rem);
      font-weight: 600;
      cursor: pointer;
    }
    .fc-link-cancel-btn {
      padding: 4px 8px;
      min-height: 32px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-xs, 4px);
      background: var(--bg-surface);
      color: var(--text-secondary);
      cursor: pointer;
      font-size: var(--text-xs, 0.78rem);
    }

    .fc-editor-body {
      position: relative;
      width: 100%;
      min-height: 96px;
    }
    .fc-editor-surface {
      width: 100%;
      min-height: 96px;
      max-height: 360px;
      overflow-y: auto;
      padding: var(--space-3, 12px) var(--space-4, 16px);
      border: none;
      background: transparent;
      color: var(--text-primary);
      font-family: inherit;
      font-size: 0.95rem;
      line-height: 1.7;
      box-sizing: border-box;
      outline: none;
      white-space: pre-wrap;
      word-break: break-word;
      cursor: text;
    }
    .fc-editor-surface:empty::before {
      content: attr(data-placeholder);
      color: var(--text-secondary);
      opacity: 0.75;
      pointer-events: none;
      display: block;
    }
    .fc-editor-surface h3,
    .fc-comment-text h3 {
      margin: 0.35rem 0 0.4rem 0;
      font-size: 1.12rem;
      font-weight: 700;
      line-height: 1.45;
      color: var(--text-primary);
    }
    .fc-editor-surface h3:first-child,
    .fc-comment-text h3:first-child {
      margin-top: 0;
    }
    .fc-editor-surface del,
    .fc-comment-text del {
      opacity: 0.75;
    }
    .fc-editor-surface.fc-reply-surface,
    .fc-editor-surface.fc-edit-surface {
      min-height: 76px;
      font-size: 0.92rem;
    }

    .fc-submit-btn {
      align-self: flex-end;
      background: var(--accent-primary);
      color: #ffffff;
      border: 1px solid var(--accent-primary);
      padding: 8px 20px;
      min-height: 40px;
      border-radius: var(--radius-md, 8px);
      cursor: pointer;
      font-weight: 600;
      font-size: var(--text-sm, 0.875rem);
      font-family: inherit;
      transition: background-color var(--duration-fast) var(--ease-standard), border-color var(--duration-fast) var(--ease-standard);
    }
    .fc-submit-btn:hover {
      background: var(--accent-primary-hover);
      border-color: var(--accent-primary-hover);
    }
    .fc-submit-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    /* ── Guest Form ── */
    .fc-guest-form {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: var(--space-4, 16px);
      background: var(--bg-muted);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md, 8px);
    }
    .fc-guest-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    @media (max-width: 520px) {
      .fc-guest-row { grid-template-columns: 1fr; }
    }
    .fc-guest-input {
      width: 100%;
      padding: 8px 12px;
      min-height: 40px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm, 6px);
      background: var(--bg-surface);
      color: var(--text-primary);
      font-family: inherit;
      font-size: var(--text-sm, 0.875rem);
      box-sizing: border-box;
      transition: border-color var(--duration-fast), box-shadow var(--duration-fast);
    }
    .fc-guest-input:focus {
      outline: none;
      border-color: var(--accent-primary);
      box-shadow: var(--focus-ring);
    }
    .fc-guest-input::placeholder {
      color: var(--text-secondary);
    }
    .fc-guest-input-full { width: 100%; }
    .fc-save-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: var(--text-xs, 0.78rem);
      color: var(--text-secondary);
      cursor: pointer;
      user-select: none;
    }
    .fc-save-checkbox {
      width: 16px;
      height: 16px;
      accent-color: var(--accent-primary);
      cursor: pointer;
      margin: 0;
    }

    /* ── Comment List ── */
    .fc-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-5, 20px);
      margin-top: var(--space-4, 16px);
    }
    .fc-loading {
      text-align: center;
      color: var(--text-secondary);
      padding: var(--space-6, 24px) 0;
      font-size: var(--text-sm, 0.875rem);
    }

    .fc-comment {
      display: flex;
      gap: var(--space-3, 12px);
    }
    .fc-comment-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 1px solid var(--border-subtle);
      flex-shrink: 0;
      background: var(--bg-muted);
    }
    .fc-comment-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .fc-comment-content {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      box-shadow: var(--shadow-xs);
      padding: var(--space-4, 16px);
      border-radius: var(--radius-md, 8px);
    }
    .fc-comment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-2, 8px);
      font-size: var(--text-sm, 0.875rem);
      flex-wrap: wrap;
      gap: 6px;
    }
    .fc-author-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .fc-comment-author {
      font-weight: 700;
      color: var(--text-primary);
    }
    .fc-author-link {
      font-weight: 700;
      color: var(--accent-primary-text) !important;
      text-decoration: underline;
    }
    .fc-guest-badge {
      display: inline-block;
      font-size: 0.7rem;
      padding: 1px 8px;
      border-radius: var(--radius-xs, 4px);
      background: var(--bg-muted);
      border: 1px solid var(--border-subtle);
      color: var(--text-secondary);
      font-weight: 600;
    }
    .fc-comment-meta {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .fc-comment-date {
      color: var(--text-secondary);
      font-size: var(--text-xs, 0.78rem);
    }
    .fc-edited-badge {
      font-size: 0.72rem;
      color: var(--text-secondary);
      font-style: italic;
    }

    .fc-comment-text {
      color: var(--text-primary);
      line-height: 1.7;
      word-break: break-word;
    }
    .fc-comment-text p { margin: 0 0 0.5rem 0; }
    .fc-comment-text p:last-child { margin-bottom: 0; }
    .fc-comment-text code {
      background: var(--bg-muted);
      border: 1px solid var(--border-subtle);
      padding: 0.1rem 0.35rem;
      border-radius: var(--radius-xs, 4px);
      font-size: 0.85em;
      font-family: var(--font-code);
    }
    .fc-comment-text a {
      color: var(--accent-primary-text);
      text-decoration: underline;
      font-weight: 600;
    }

    .fc-comment-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: var(--space-2, 8px);
    }
    .fc-like-btn, .fc-reply-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm, 6px);
      padding: 3px 10px;
      cursor: pointer;
      font-size: var(--text-xs, 0.78rem);
      font-weight: 600;
      color: var(--text-secondary);
      transition: background-color var(--duration-fast), border-color var(--duration-fast), color var(--duration-fast);
    }
    .fc-like-btn:hover, .fc-reply-btn:hover {
      background: var(--bg-muted);
      border-color: var(--border-strong);
      color: var(--text-primary);
    }
    .fc-like-btn.liked {
      background: var(--accent-primary-subtle);
      border-color: var(--accent-primary);
      color: var(--accent-primary-text);
    }
    .fc-like-count { font-size: 0.76rem; font-weight: 600; }
    .fc-edit-btn, .fc-delete-btn, .fc-ban-btn {
      background: none;
      border: none;
      cursor: pointer;
      font-size: var(--text-xs, 0.78rem);
      padding: 2px 4px;
      font-family: inherit;
    }
    .fc-edit-btn { color: var(--text-secondary); }
    .fc-edit-btn:hover { color: var(--text-primary); text-decoration: underline; }
    .fc-delete-btn { color: var(--state-error); }
    .fc-delete-btn:hover { text-decoration: underline; }
    .fc-ban-btn { color: var(--state-warning); }
    .fc-ban-btn:hover { text-decoration: underline; }

    .fc-replies-area {
      margin-top: var(--space-3, 12px);
      display: flex;
      flex-direction: column;
      gap: var(--space-3, 12px);
    }
    .fc-reply-avatar { width: 28px !important; height: 28px !important; }
    .fc-reply-form {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: var(--space-3, 12px);
      background: var(--bg-muted);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md, 8px);
    }
    .fc-reply-textarea, .fc-edit-textarea {
      width: 100%;
      min-height: 72px;
      padding: 8px 12px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm, 6px);
      background: var(--bg-surface);
      color: var(--text-primary);
      font-family: inherit;
      font-size: 0.9rem;
      resize: vertical;
      box-sizing: border-box;
    }
    .fc-reply-textarea:focus, .fc-edit-textarea:focus {
      outline: none;
      border-color: var(--accent-primary);
      box-shadow: var(--focus-ring);
    }
    .fc-reply-actions, .fc-edit-actions {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-top: 4px;
    }
    .fc-reply-submit-btn {
      padding: 6px 14px;
      font-size: var(--text-xs, 0.78rem);
      min-height: 34px;
    }

    .fc-notify-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 14px;
      margin-bottom: var(--space-4, 16px);
      background: var(--bg-muted);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md, 8px);
      font-size: var(--text-sm, 0.875rem);
      color: var(--text-primary);
    }
    .fc-notify-text { flex: 1; }
    .fc-notify-btn {
      padding: 6px 14px;
      border: 1px solid var(--accent-primary);
      border-radius: var(--radius-sm, 6px);
      background: var(--accent-primary);
      color: #ffffff;
      font-size: var(--text-xs, 0.78rem);
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
    }
  `

  return Comments
}) satisfies QuartzComponentConstructor<Options>
