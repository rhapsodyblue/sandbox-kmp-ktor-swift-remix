import type { Handle, RemixNode } from 'remix/component'
import { t } from '../i18n/messages.ts'
import { ArrowLeft } from './icons.tsx'

// Page building blocks, ported from sandbox-dioxus (`components/page.rs`).

export interface PageContentProps {
  /** The narrow width for forms and details; the list uses the wide one. */
  narrow?: boolean
  children?: RemixNode
}

export function PageContent(handle: Handle<PageContentProps>) {
  return () => {
    const width = handle.props.narrow ? 'max-w-[816px] px-6' : 'max-w-[1168px] px-6'
    return (
      <section class={`mx-auto w-full pt-10 pb-6 max-md:px-4 max-md:pt-6 ${width}`}>{handle.props.children}</section>
    )
  }
}

export interface PageHeaderProps {
  title: string
  subtitle: string
}

export function PageHeader(handle: Handle<PageHeaderProps>) {
  return () => (
    <div class="mb-5">
      <div class="mb-1 text-xs font-medium tracking-[0.6px] text-muted-foreground uppercase">{t('Task details')}</div>
      <h1 class="text-2xl font-semibold tracking-tight text-brand">{handle.props.title}</h1>
      <p class="mt-1 text-sm text-muted-foreground">{handle.props.subtitle}</p>
    </div>
  )
}

export interface BackLinkProps {
  href: string
  label: string
}

export function BackLink(handle: Handle<BackLinkProps>) {
  return () => (
    <a
      href={handle.props.href}
      class="mb-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"
    >
      <ArrowLeft size={16} />
      {handle.props.label}
    </a>
  )
}
