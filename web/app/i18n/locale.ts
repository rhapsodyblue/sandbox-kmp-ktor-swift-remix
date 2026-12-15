import { AcceptLanguage, Vary } from 'remix/headers'
import { getContext } from 'remix/middleware/async-context'
import { createContextKey, type Middleware } from 'remix/router'

/** The languages the pages are written in: English (the development language) and Japanese. */
export const LOCALES = ['en', 'ja'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'en'

export const LocaleKey = createContextKey<Locale>()

/** The browser's preferred language of `LOCALES` (`Accept-Language`), or English. */
export function negotiateLocale(acceptLanguage: string | null): Locale {
  return (AcceptLanguage.from(acceptLanguage).getPreferred(LOCALES) as Locale | null) ?? DEFAULT_LOCALE
}

/**
 * Picks the request's language from `Accept-Language` (there is no switcher: pages have no script)
 * and adds `Vary: Accept-Language` to the response, since the same URL answers in either language.
 * Components read it with `currentLocale()`.
 */
export function locale(): Middleware {
  return async (context, next) => {
    context.set(LocaleKey, negotiateLocale(context.request.headers.get('Accept-Language')))
    const response = await next()
    const vary = Vary.from(response.headers.get('Vary'))
    vary.add('Accept-Language')
    // A copy: some responses (e.g. `Response.redirect`) have immutable headers.
    const headers = new Headers(response.headers)
    headers.set('Vary', vary.toString())
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
  }
}

/** The current request's language; English outside a request (component tests). */
export function currentLocale(): Locale {
  try {
    const context = getContext()
    return (context.has(LocaleKey) ? context.get(LocaleKey) : undefined) ?? DEFAULT_LOCALE
  } catch {
    return DEFAULT_LOCALE
  }
}
