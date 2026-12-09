import { i18n } from "../../i18n"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"

const NotFound: QuartzComponent = ({ cfg }: QuartzComponentProps) => {
  const url = new URL(`https://${cfg.baseUrl ?? "example.com"}`)
  const baseDir = url.pathname

  return (
    <article class="popover-hint error-page-card">
      <p class="error-page-code">404</p>
      <h1 class="error-page-title">الصفحة غير موجودة / Page Not Found</h1>
      <p class="error-page-desc">{i18n(cfg.locale).pages.error.notFound}</p>
      <div class="error-page-actions">
        <a href={baseDir} class="editorial-btn-primary">
          العودة للرئيسية / {i18n(cfg.locale).pages.error.home}
        </a>
      </div>
    </article>
  )
}

export default (() => NotFound) satisfies QuartzComponentConstructor
