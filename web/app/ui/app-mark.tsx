import type { Handle } from 'remix/component'

import { Mountain } from './icons.tsx'

/**
 * The app mark from the design system: a rounded square filled with the brand gradient (blue-700
 * to sky-blue at 135°) and Lucide's "mountain" in white with a 3px stroke, half the square's size.
 * The iOS app's sign-in mark is the same. `large` is the login page's 44px mark; the sidebar's is
 * 28px.
 */
export function AppMark(handle: Handle<{ large?: boolean }>) {
  return () =>
    handle.props.large ? (
      <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-linear-135 from-blue-700 to-sky-blue text-brand-foreground">
        <Mountain size={22} strokeWidth={3} />
      </span>
    ) : (
      <span class="grid size-7 shrink-0 place-items-center rounded-lg bg-linear-135 from-blue-700 to-sky-blue text-brand-foreground">
        <Mountain size={14} strokeWidth={3} />
      </span>
    )
}
