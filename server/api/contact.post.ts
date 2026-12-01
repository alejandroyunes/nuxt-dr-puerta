import { ConvexHttpClient } from 'convex/browser'
import { anyApi } from 'convex/server'

type ContactBody = Record<string, unknown>

const isRecord = (value: unknown): value is ContactBody =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const optionalText = (
  body: ContactBody,
  field: string,
  maxLength: number
): string | null => {
  const value = body[field]

  if (value === undefined || value === null) {
    return null
  }

  if (typeof value !== 'string') {
    throw createError({ statusCode: 400, statusMessage: `Invalid ${field}` })
  }

  const text = value.trim()

  if (text.length > maxLength) {
    throw createError({ statusCode: 400, statusMessage: `${field} is too long` })
  }

  return text || null
}

export default defineEventHandler(async (event) => {
  const body = await readBody<unknown>(event)

  if (!isRecord(body)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid contact data' })
  }

  const name = optionalText(body, 'name', 100)
  const email = optionalText(body, 'email', 254)
  const phone = optionalText(body, 'phone', 40)
  const preferredTime = optionalText(body, 'preferredTime', 100)
  const preferredDate = optionalText(body, 'preferredDate', 40)
  const message = optionalText(body, 'message', 1000)
  const turnstileToken = optionalText(body, 'turnstileToken', 2048)

  if (!name) {
    throw createError({ statusCode: 400, statusMessage: 'Name is required' })
  }

  if (!email && !phone) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Email or phone is required'
    })
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid email' })
  }

  if (!turnstileToken) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Turnstile verification is required'
    })
  }

  const config = useRuntimeConfig(event)

  if (!config.convexUrl) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Contact service is not configured'
    })
  }

  const convex = new ConvexHttpClient(config.convexUrl, { logger: false })

  await convex.action(anyApi.contact.submit, {
    name,
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    ...(preferredTime ? { preferredTime } : {}),
    ...(preferredDate ? { preferredDate } : {}),
    ...(message ? { message } : {}),
    turnstileToken
  })

  setResponseStatus(event, 201)
  return { success: true }
})
