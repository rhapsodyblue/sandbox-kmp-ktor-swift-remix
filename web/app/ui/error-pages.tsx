import type { Handle } from 'remix/component'

import { t } from '../i18n/messages.ts'
import { routes } from '../routes.ts'
import { button } from './classes.ts'
import { Document } from './document.tsx'
import { ErrorMessage } from './feedback.tsx'
import { ListTodo } from './icons.tsx'
import { AppLayout } from './layout.tsx'
import { BackLink, PageContent } from './page.tsx'

/** Unknown URLs (HTTP 404), without the sidebar. Ported from sandbox-dioxus (`pages/not_found.rs`). */
export function NotFoundPage() {
  return () => (
    <Document title={t('Page not found')}>
      <section class="flex min-h-[50vh] flex-col items-center justify-center px-6 text-center">
        <div class="mb-3 grid size-11 place-items-center rounded-xl bg-secondary text-secondary-foreground">
          <ListTodo size={22} />
        </div>
        <h1 class="mb-2 text-2xl font-semibold tracking-tight text-brand">{t('Page not found')}</h1>
        <p class="mb-4 text-sm text-muted-foreground">{t('We couldn’t find the page you were looking for.')}</p>
        <a href={routes.home.href()} class={button('default', 'lg')}>
          {t('Return to tasks')}
        </a>
      </section>
    </Document>
  )
}

export interface ErrorPageProps {
  /** The page to load again (a `GET` request's own URL); a link back to the tasks without it. */
  retryHref?: string
}

/** Unexpected failures such as an unreachable API (HTTP 500), inside the sidebar layout. */
export function ErrorPage(handle: Handle<ErrorPageProps>) {
  return () => (
    <AppLayout title={t('Error')}>
      <PageContent narrow>
        <BackLink href={routes.home.href()} label={t('Back to tasks')} />
        <ErrorMessage retryHref={handle.props.retryHref} />
      </PageContent>
    </AppLayout>
  )
}
