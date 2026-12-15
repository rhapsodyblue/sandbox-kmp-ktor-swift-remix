import type { Handle } from 'remix/component'
import type { JsTask } from '#shared'

import { t } from '../../i18n/messages.ts'
import { routes } from '../../routes.ts'
import { button, card } from '../../ui/classes.ts'
import { AppLayout } from '../../ui/layout.tsx'
import { BackLink, PageContent, PageHeader } from '../../ui/page.tsx'
import { DeleteTaskButton, StatusBadge } from '../../ui/tasks.tsx'
import { TaskForm, type TaskFormProps } from './task-form.tsx'

// The pages of `routes.tasks`, ported from sandbox-dioxus (`pages/new_task.rs`, `task_detail.rs`,
// `edit_task.rs`).

type FormState = Pick<TaskFormProps, 'values' | 'errors' | 'failed' | 'csrfToken'>

/** `/tasks/new`. */
export function NewTaskPage(handle: Handle<FormState>) {
  return () => (
    <AppLayout title={t('New task')}>
      <PageContent narrow>
        <BackLink href={routes.home.href()} label={t('Back to tasks')} />
        <PageHeader title={t('Create a task')} subtitle={t('Write it down, then make it happen.')} />
        <div class={card('p-6 max-md:p-4')}>
          <TaskForm
            {...handle.props}
            action={routes.tasks.create.href()}
            submitLabel={t('Create task')}
            cancelHref={routes.home.href()}
          />
        </div>
      </PageContent>
    </AppLayout>
  )
}

/** `/tasks/:id/edit`. */
export function EditTaskPage(handle: Handle<FormState & { id: string }>) {
  return () => {
    const { id, ...form } = handle.props
    return (
      <AppLayout title={t('Edit task')}>
        <PageContent narrow>
          <BackLink href={routes.tasks.show.href({ id })} label={t('Back to task')} />
          <PageHeader title={t('Edit task')} subtitle={t('Make changes to keep things up to date.')} />
          <div class={card('p-6 max-md:p-4')}>
            <TaskForm
              {...form}
              action={routes.tasks.update.href({ id })}
              method="PUT"
              submitLabel={t('Save changes')}
              cancelHref={routes.tasks.show.href({ id })}
            />
          </div>
        </PageContent>
      </AppLayout>
    )
  }
}

/** `/tasks/:id`. */
export function TaskDetailPage(handle: Handle<{ task: JsTask; csrfToken: string }>) {
  return () => {
    const { task, csrfToken } = handle.props
    return (
      <AppLayout title={task.title}>
        <PageContent narrow>
          <BackLink href={routes.home.href()} label={t('Back to tasks')} />
          <div class={card('p-7 max-md:p-5')}>
            <div class="mb-5 flex items-center gap-3">
              <StatusBadge task={task} />
            </div>
            <h1 class="mb-3 text-2xl font-semibold tracking-tight break-words text-brand">{task.title}</h1>
            <p class="mb-6 min-h-10 text-sm leading-relaxed break-words whitespace-pre-wrap text-muted-foreground">
              {task.description ?? t('No description has been added.')}
            </p>
            <div class="flex justify-end gap-2 border-t pt-5">
              <DeleteTaskButton task={task} csrfToken={csrfToken} />
              <a href={routes.tasks.edit.href({ id: task.id })} class={button()}>
                {t('Edit task (button)')}
              </a>
            </div>
          </div>
        </PageContent>
      </AppLayout>
    )
  }
}
