import { defineEventHandler } from 'nuxt/server'
import { getActivity } from '../oss'

export default defineEventHandler(event => getActivity(event))
