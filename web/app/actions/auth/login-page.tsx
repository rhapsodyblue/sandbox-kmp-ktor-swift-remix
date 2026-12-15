import type { Handle } from 'remix/component'

import { t, translateMessage } from '../../i18n/messages.ts'
import { routes } from '../../routes.ts'
import { AppMark } from '../../ui/app-mark.tsx'
import { button, field } from '../../ui/classes.ts'
import { Document } from '../../ui/document.tsx'
import { AlertMessage } from '../../ui/feedback.tsx'
import { FieldError, invalid } from '../../ui/fields.tsx'
import { CsrfField } from '../../ui/tasks.tsx'

export interface LoginPageProps {
  email: string
  /** The "session expired" notice, or why signing in failed (English from `shared`, translated here). */
  alert?: string
  errors?: Record<string, string>
  csrfToken: string
}

/** `/login`, without the sidebar. Markup and texts from sandbox-rails-hotwire (`sessions/new`). */
export function LoginPage(handle: Handle<LoginPageProps>) {
  return () => {
    const { email, alert, errors = {}, csrfToken } = handle.props
    return (
      <Document title={t('Sign in')}>
        <main class="grid min-h-screen place-items-center px-6 py-12">
          <section class="w-full max-w-sm rounded-xl bg-card p-8 text-card-foreground shadow-(--ring-card)">
            <div class="mb-6">
              <AppMark large />
            </div>
            <h1 class="text-2xl font-semibold tracking-tight text-brand">{t('Sign in to Task Manager')}</h1>
            <p class="mt-2 text-sm leading-6 text-muted-foreground">
              {t('Enter your email and password to continue.')}
            </p>

            {alert && (
              <div class="mt-4">
                <AlertMessage>{translateMessage(alert)}</AlertMessage>
              </div>
            )}

            <form method="post" action={routes.login.action.href()} novalidate class="mt-6 grid gap-4">
              <CsrfField token={csrfToken} />
              <div class="grid gap-2 text-sm font-medium text-foreground">
                <label for="email">{t('Email')}</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  required
                  autofocus
                  autocomplete="username"
                  value={email}
                  class={field('h-9 py-1')}
                  {...invalid(errors.email, 'email_error')}
                />
                <FieldError id="email_error" message={errors.email} />
              </div>

              <div class="grid gap-2 text-sm font-medium text-foreground">
                <label for="password">{t('Password')}</label>
                <input
                  id="password"
                  type="password"
                  name="password"
                  required
                  autocomplete="current-password"
                  class={field('h-9 py-1')}
                  {...invalid(errors.password, 'password_error')}
                />
                <FieldError id="password_error" message={errors.password} />
              </div>

              <button type="submit" class={`${button('default', 'lg')} mt-2 w-full`}>
                {t('Sign in')}
              </button>
            </form>
          </section>
        </main>
      </Document>
    )
  }
}
