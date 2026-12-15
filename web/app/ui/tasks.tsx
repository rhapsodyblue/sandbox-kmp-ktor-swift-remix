import type { Handle } from 'remix/component'
import type { JsTask } from '#shared'

import { t, tParts, translateMessage } from '../i18n/messages.ts'
import { routes } from '../routes.ts'
import { type ButtonSize, type ButtonVariant, button } from './classes.ts'
import { AlertMessage } from './feedback.tsx'
import { Trash } from './icons.tsx'
import { AppLayout } from './layout.tsx'
import { BackLink, PageContent } from './page.tsx'

// Task components shared by the list and the task pages, ported from sandbox-dioxus
// (`components/tasks.rs`).

const STATUS_COLORS: Record<string, string> = {
  TODO: 'bg-neutral-bg text-neutral-fg',
  IN_PROGRESS: 'bg-warning-bg text-warning-fg',
  DONE: 'bg-success-bg text-success-fg',
}

/** The status's label (translated), read out as "Status: To do" (Task Manager's design system). */
export function StatusBadge(handle: Handle<{ task: Pick<JsTask, 'status' | 'statusLabel'> }>) {
  return () => {
    const { status, statusLabel } = handle.props.task
    const [before, after] = tParts('Status: {status}')
    return (
      <span
        class={`inline-flex h-5 w-fit shrink-0 items-center justify-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${STATUS_COLORS[status] ?? STATUS_COLORS.TODO}`}
      >
        {before && <span class="sr-only">{before}</span>}
        {translateMessage(statusLabel)}
        {after && <span class="sr-only">{after}</span>}
      </span>
    )
  }
}

/** The hidden field `csrf()` checks on every form post. */
export function CsrfField(handle: Handle<{ token: string }>) {
  return () => <input type="hidden" name="_csrf" value={handle.props.token} />
}

export interface DeleteTaskButtonProps {
  task: Pick<JsTask, 'id' | 'title'>
  csrfToken: string
  /** `icon`: the list row's trash button; `button`: "Delete" on the detail page. */
  variant?: 'icon' | 'button'
}

/**
 * A delete button and its confirmation `<dialog>`, opened and closed with Invoker Commands (no
 * JavaScript). "Delete task" posts a `DELETE` (method override) to the task.
 */
export function DeleteTaskButton(handle: Handle<DeleteTaskButtonProps>) {
  return () => {
    const { task, csrfToken, variant = 'button' } = handle.props
    const dialogId = `delete-task-${task.id}`
    const [buttonVariant, size]: [ButtonVariant, ButtonSize] =
      variant === 'icon' ? ['ghost', 'icon'] : ['destructive', 'default']

    return (
      <>
        <button
          type="button"
          commandfor={dialogId}
          command="show-modal"
          aria-label={t('Delete {title}', { title: task.title })}
          class={button(buttonVariant, size)}
        >
          <Trash size={16} />
          {variant === 'button' && t('Delete')}
        </button>
        <dialog
          id={dialogId}
          role="alertdialog"
          aria-labelledby={`${dialogId}-title`}
          aria-describedby={`${dialogId}-message`}
          class="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-popover p-4 text-left whitespace-normal text-popover-foreground shadow-(--shadow-2) transition-[opacity,scale,display,overlay] transition-discrete duration-100 not-open:scale-95 not-open:opacity-0 backdrop:bg-overlay backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-100 starting:open:scale-95 starting:open:opacity-0 motion-reduce:transition-none starting:open:backdrop:opacity-0 not-open:backdrop:opacity-0"
        >
          <form method="post" action={routes.tasks.destroy.href({ id: task.id })} class="grid gap-4">
            <input type="hidden" name="_method" value="DELETE" />
            <CsrfField token={csrfToken} />
            <div class="grid gap-1.5">
              <h2 id={`${dialogId}-title`} class="text-base font-medium">
                {t('Delete task?')}
              </h2>
              <p id={`${dialogId}-message`} class="text-sm break-words text-muted-foreground">
                {t('Delete “{title}”? This action cannot be undone.', { title: task.title })}
              </p>
            </div>
            <div class="-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4 sm:flex-row sm:justify-end">
              <button type="button" commandfor={dialogId} command="close" autofocus class={button('outline')}>
                {t('Cancel')}
              </button>
              <button type="submit" class={button('destructive')}>
                {t('Delete task')}
              </button>
            </div>
          </form>
        </dialog>
      </>
    )
  }
}

/** A task id that doesn't exist (HTTP 404), inside the sidebar layout. */
export function TaskNotFound() {
  return () => (
    <AppLayout title={t('Task not found')}>
      <PageContent narrow>
        <BackLink href={routes.home.href()} label={t('Back to tasks')} />
        <AlertMessage>{t('Task not found.')}</AlertMessage>
      </PageContent>
    </AppLayout>
  )
}
