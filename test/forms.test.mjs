import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkForm, formFields } from 'vite-hub/forms'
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
