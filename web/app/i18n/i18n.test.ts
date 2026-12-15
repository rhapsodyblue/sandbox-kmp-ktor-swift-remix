import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'
import { createInMemoryBackend } from '#shared'

import { routes } from '../routes.ts'
import { createTestApp, unreachableBackend } from '../testing.ts'
import { negotiateLocale } from './locale.ts'
import { t, tParts, translateMessage } from './messages.ts'

describe('negotiateLocale', () => {
  it('picks Japanese or English from Accept-Language, and English otherwise', () => {
    assert.equal(negotiateLocale('ja'), 'ja')
    assert.equal(negotiateLocale('ja-JP,ja;q=0.9,en;q=0.8'), 'ja')
    assert.equal(negotiateLocale('en-US,en;q=0.9,ja;q=0.8'), 'en')
    assert.equal(negotiateLocale('fr,ja;q=0.5'), 'ja')
    assert.equal(negotiateLocale('fr'), 'en')
    assert.equal(negotiateLocale(null), 'en')
  })
})

describe('messages outside a request', () => {
  it('are English, with values filled in', () => {
    assert.equal(t('Delete {title}', { title: 'Report' }), 'Delete Report')
    assert.deepEqual(tParts('Signed in as {email}'), ['Signed in as ', ''])
    assert.equal(t('Edit task (button)'), 'Edit task', 'a note in the key is not shown')
  })

  it('leave unknown messages from shared or the API as they are', () => {
    assert.equal(translateMessage('The request failed (HTTP 409).'), 'The request failed (HTTP 409).')
  })
})

describe('Japanese pages (Accept-Language: ja)', () => {
  it('translate the list, its title, and the status labels, and vary by Accept-Language', async () => {
    const app = createTestApp({ acceptLanguage: 'ja' })
    await (await app.tasks()).create('Report', null)

    const { status, response, html } = await app.get(routes.home.href())

    assert.equal(status, 200)
    assert.match(html, /<html lang="ja">/)
    assert.match(html, /<title>Task Manager<\/title>/, 'the app name is not translated')
    assert.match(html, /<h1[^>]*>タスク<\/h1>/)
    assert.match(html, /<span class="sr-only">状態: <\/span>未着手</)
    assert.match(html, /aria-label="Reportを削除"/)
    assert.match(html, /「Report」を削除しますか？この操作は取り消せません。/)
    assert.match(html, /alice@example\.com<\/span> でサインイン中/)
    assert.match(response.headers.get('Vary') ?? '', /Accept-Language/)
  })

  it('translate the form and shared’s validation messages', async () => {
    const app = createTestApp({ acceptLanguage: 'ja' })
    const { status, html } = await app.post(routes.tasks.create.href(), { title: ' ', description: '' })

    assert.equal(status, 422)
    assert.match(html, /<title>新規タスク · Task Manager<\/title>/)
    assert.match(html, /<p id="task_title_error"[^>]*>タイトルを入力してください<\/p>/)
    assert.match(html, /<button type="submit"[^>]*>.*作成<\/button>/s)
  })

  it('translate the API’s validation messages and the status choices', async () => {
    const app = createTestApp({ acceptLanguage: 'ja' })
    const task = await (await app.tasks()).create('Edit me', null)

    const { status, html } = await app.post(routes.tasks.update.href({ id: task.id }), {
      _method: 'PUT',
      title: 'Fine',
      description: '',
      status: 'ARCHIVED',
    })

    assert.equal(status, 422)
    assert.match(
      html,
      /<p id="task_status_error"[^>]*>ステータスは TODO、IN_PROGRESS、DONE のいずれかを指定してください<\/p>/,
    )
    assert.match(html, /<option value="IN_PROGRESS"[^>]*>進行中<\/option>/)
  })

  it('translate the login page and its errors', async () => {
    const app = createTestApp({ signInAs: null, acceptLanguage: 'ja' })
    const page = await app.get('/login')
    assert.match(page.html, /<title>サインイン · Task Manager<\/title>/)
    assert.match(page.html, /Task Manager にサインイン/)

    const blank = await app.post('/login', { email: '', password: '' })
    assert.match(blank.html, /メールアドレスを入力してください/)
    const wrong = await app.post('/login', { email: 'alice@example.com', password: 'wrong' })
    assert.match(wrong.html, /メールアドレスまたはパスワードが正しくありません。/)
  })

  it('translate the session-expired notice', async () => {
    const backend = createInMemoryBackend(false)
    const app = createTestApp({ backend, acceptLanguage: 'ja' })
    await app.get('/')
    await backend.revokeAllSessions()
    await app.get('/')

    const { html } = await app.get('/login')
    assert.match(html, /セッションの有効期限が切れました。もう一度サインインしてください。/)
  })

  it('show the buttons that open the create form as 新規作成, apart from the form’s 作成', async () => {
    const app = createTestApp({ acceptLanguage: 'ja' })
    const empty = await app.get(routes.home.href())
    assert.equal(empty.html.match(/新規作成/g)?.length, 2, 'the header and the empty state')
    assert.doesNotMatch(empty.html, /新規タスク|>作成</)

    const form = await app.get(routes.tasks.new.href())
    assert.match(form.html, /<title>新規タスク · Task Manager<\/title>/)
    assert.match(form.html, /<button type="submit"[^>]*>.*作成<\/button>/s)
  })

  it('show the detail page’s edit button as the verb alone, under the full heading elsewhere', async () => {
    const app = createTestApp({ acceptLanguage: 'ja' })
    const task = await (await app.tasks()).create('Report', null)

    const detail = await app.get(routes.tasks.show.href({ id: task.id }))
    assert.match(detail.html, new RegExp(`href="/tasks/${task.id}/edit"[^>]*>編集</a>`))
    const edit = await app.get(routes.tasks.edit.href({ id: task.id }))
    assert.match(edit.html, /<title>タスクを編集 · Task Manager<\/title>/)
    assert.match(edit.html, /<h1[^>]*>タスクを編集<\/h1>/)
  })

  it('translate "Page not found", "Task not found", and the unexpected error', async () => {
    const app = createTestApp({ acceptLanguage: 'ja' })
    const missing = await app.get('/nowhere')
    assert.equal(missing.status, 404)
    assert.match(missing.html, /<html lang="ja">/)
    assert.match(missing.html, /ページが見つかりません/)

    const task = await app.get(routes.tasks.show.href({ id: '0196f0b4-8a4e-7c1a-9b2f-2d1e0c9a7b11' }))
    assert.equal(task.status, 404)
    assert.match(task.html, /タスクが見つかりません。/)

    const failing = createTestApp({ backend: unreachableBackend(), acceptLanguage: 'ja' })
    const error = await failing.get(routes.home.href())
    assert.equal(error.status, 500)
    assert.match(error.html, /予期しないエラーが発生しました。もう一度お試しください。/)
    assert.match(error.html, />再試行</)
  })
})

describe('English pages', () => {
  it('are the default, and vary by Accept-Language too', async () => {
    const app = createTestApp()
    const { response, html } = await app.get(routes.home.href())
    assert.match(html, /<html lang="en">/)
    assert.match(response.headers.get('Vary') ?? '', /Accept-Language/)
  })
})
