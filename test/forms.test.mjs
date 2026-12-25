import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkForm, createMemoryFormsStore, defineForm, formFields, handleFormRequest } from 'vite-hub/forms'
import { submitForm } from 'vite-hub/forms/client'
import { ContactSchema, WorkflowReviewSchema } from '../shared/forms.ts'

test('ViteHub can read both forms and normalize the reply address', async () => {
  for (const [schema, fields] of [
    [ContactSchema, { message: 'A question about a project' }],
    [WorkflowReviewSchema, { company: 'Acme', workflow: 'We review each request by hand.' }]
  ]) {
    assert.deepEqual(formFields(schema).map(field => field.name), ['email', ...Object.keys(fields)])
    const [error, data] = await checkForm(schema, { ...fields, email: '  Team@Example.org  ' })
    assert.equal(error, undefined)
    assert.deepEqual(data, { ...fields, email: 'team@example.org' })
  }
})

const forms = [['contact', ContactSchema, { email: 'me@example.org', message: 'A question about a project' }], ['workflow-review', WorkflowReviewSchema, { email: 'me@example.org', company: 'Acme', workflow: 'We review each request by hand.' }]]

test('a send that timed out but arrived is stored once when the person tries again', async () => {
  for (const [name, schema, values] of forms) {
    const store = createMemoryFormsStore()
    const emails = []
    const definition = defineForm({ schema, notify: { email: { to: 'a@example.invalid', from: 'b@example.invalid', subject: () => 'Note', replyTo: 'email' } } })
    let late = true
    const fetchLate = (url, init) => new Promise((resolve, reject) => {
      const arrived = handleFormRequest(name, definition, new Request(new URL(url, 'http://localhost'), { ...init, signal: undefined }), { store, email: async message => void emails.push(message) })
      if (!late) return arrived.then(resolve, reject)
      init.signal.addEventListener('abort', () => reject(init.signal.reason))
    })

    const [error] = await submitForm(name, values, { fetch: fetchLate, signal: AbortSignal.timeout(20) })
    assert.equal(error.status, 0)
    late = false
    const [failed, receipt] = await submitForm(name, values, { fetch: fetchLate, signal: AbortSignal.timeout(1000) })
    assert.equal(failed, undefined)
    assert.equal((await store.list()).length, 1)
    assert.equal((await store.list())[0].id, receipt.id)
    assert.equal(emails.length, 1)
  }
})
