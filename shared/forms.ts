import { z as classic } from 'zod'
import { z } from 'zod/mini'

// ViteHub reads JSON Schema from the server forms. The browser only validates the fields.
const string = import.meta.client ? z.string : classic.string
const object = import.meta.client ? z.object : classic.object
if (import.meta.client && !z.config().localeError) z.config(z.locales.en())

const email = (message: string) => string().check(z.trim(), z.toLowerCase(), z.maxLength(320), z.email(message))

export const ContactSchema = object({
  email: email('Enter a valid email'),
  message: string().check(z.trim(), z.minLength(10, 'Tell me a little more so I can give you a useful reply'), z.maxLength(5_000))
})

export const WorkflowReviewSchema = object({
  email: email('Enter a valid work email'),
  company: string().check(z.trim(), z.minLength(2, 'Enter your company name'), z.maxLength(120)),
  workflow: string().check(z.trim(), z.minLength(20, 'Describe the current process in a little more detail'), z.maxLength(5_000))
})
