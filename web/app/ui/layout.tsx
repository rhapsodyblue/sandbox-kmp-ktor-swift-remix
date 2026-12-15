import type { Handle, RemixNode } from 'remix/component'

import { t, tParts } from '../i18n/messages.ts'
import { currentAccount } from '../middleware/auth.ts'
import { routes } from '../routes.ts'
import { AppMark } from './app-mark.tsx'
import { button } from './classes.ts'
import { APP_NAME, Document } from './document.tsx'
import { ListTodo, LogOut } from './icons.tsx'
import { CsrfField } from './tasks.tsx'

export interface AppLayoutProps {
  title?: string
  children?: RemixNode
}

/**
 * The document with the sidebar (a top bar on narrow screens), ported from sandbox-dioxus
 * (`components/layout.rs`). Every page but "Page not found" and the login page uses it. The account
 * section (from sandbox-bun-hono-react-router) shows the request's signed-in user.
 */
export function AppLayout(handle: Handle<AppLayoutProps>) {
  return () => {
    const account = currentAccount()
    const [signedInBefore, signedInAfter] = tParts(
      account?.isAdmin ? 'Signed in as {email} (admin)' : 'Signed in as {email}',
    )
    return (
      <Document title={handle.props.title}>
        <div class="min-h-screen">
          <aside class="relative border-b border-sidebar-border bg-sidebar text-sidebar-foreground px-4 py-3 md:fixed md:inset-y-0 md:left-0 md:w-64 md:border-r md:border-b-0 md:px-3 md:py-4">
            <a
              href={routes.home.href()}
              class="inline-flex items-center gap-2 text-base font-semibold tracking-tight text-brand md:px-2"
            >
              <AppMark />
              <span>{APP_NAME}</span>
            </a>
            <nav class="mt-6 max-md:absolute max-md:top-2.5 max-md:right-4 max-md:mt-0">
              <a
                href={routes.home.href()}
                aria-current="page"
                class="flex h-8 items-center gap-2 rounded-md px-2 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-sidebar-accent-foreground"
              >
                <ListTodo size={16} />
                {t('Tasks')}
              </a>
            </nav>
            {account && (
              <div class="mt-8 border-t border-sidebar-border pt-3 md:absolute md:inset-x-3 md:bottom-4">
                <p class="mx-2 mb-2 truncate text-xs text-muted-foreground">
                  {signedInBefore}
                  <span class="font-medium">{account.signInName}</span>
                  {signedInAfter}
                </p>
                <form method="post" action={routes.logout.href()}>
                  <CsrfField token={account.csrfToken} />
                  <button type="submit" class={button('ghost', 'block')}>
                    <LogOut size={16} />
                    {t('Sign out')}
                  </button>
                </form>
              </div>
            )}
          </aside>
          <main class="min-h-screen md:ml-64">{handle.props.children}</main>
        </div>
      </Document>
    )
  }
}
