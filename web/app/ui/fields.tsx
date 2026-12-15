import type { Handle } from 'remix/component'

import { translateMessage } from '../i18n/messages.ts'

/** `aria-invalid` and `aria-describedby` for a field with an error. */
export function invalid(message: string | undefined, errorId: string) {
  return message ? { 'aria-invalid': 'true' as const, 'aria-describedby': errorId } : {}
}

/** A field's error message (English from `shared` or the API, translated), linked from the field with [invalid]. */
export function FieldError(handle: Handle<{ id: string; message?: string }>) {
  return () =>
    handle.props.message ? (
      <p id={handle.props.id} class="text-sm font-normal text-destructive">
        {translateMessage(handle.props.message)}
      </p>
    ) : null
}
