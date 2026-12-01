import { action, internalMutation } from './_generated/server'
import { internal } from './_generated/api'
import { v } from 'convex/values'

const contactArgs = {
  name: v.string(),
  email: v.optional(v.string()),
  phone: v.optional(v.string()),
  preferredTime: v.optional(v.string()),
  preferredDate: v.optional(v.string()),
  message: v.optional(v.string())
}

const normalizeOptionalText = (
  value: string | undefined,
  field: string,
  maxLength: number
) => {
  const text = value?.trim()

  if (text && text.length > maxLength) {
    throw new Error(`${field} is too long`)
  }

  return text || undefined
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const create = internalMutation({
  args: contactArgs,
  handler: async (ctx, args) => {
    const name = args.name.trim()
    const email = normalizeOptionalText(args.email, 'email', 254)
    const phone = normalizeOptionalText(args.phone, 'phone', 40)
    const preferredTime = normalizeOptionalText(args.preferredTime, 'preferredTime', 100)
    const preferredDate = normalizeOptionalText(args.preferredDate, 'preferredDate', 40)
    const message = normalizeOptionalText(args.message, 'message', 1000)

    if (!name || name.length > 100) {
      throw new Error('Name must be between 1 and 100 characters')
    }

    if (!email && !phone) {
      throw new Error('Email or phone is required')
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Invalid email')
    }

    return await ctx.db.insert('contactMessages', {
      name,
      ...(email ? { email } : {}),
      ...(phone ? { phone } : {}),
      ...(preferredTime ? { preferredTime } : {}),
      ...(preferredDate ? { preferredDate } : {}),
      ...(message ? { message } : {}),
      createdAt: Date.now()
    })
  }
})

export const submit = action({
  args: {
    ...contactArgs,
    turnstileToken: v.string()
  },
  handler: async (ctx, args): Promise<null> => {
    const secret = process.env.TURNSTILE_SECRET_KEY

    if (!secret) {
      throw new Error('Turnstile secret key is not configured')
    }

    if (!args.turnstileToken || args.turnstileToken.length > 2048) {
      throw new Error('Invalid Turnstile token')
    }

    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret,
        response: args.turnstileToken
      })
    })

    if (!response.ok) {
      throw new Error('Turnstile verification service is unavailable')
    }

    const verification: unknown = await response.json()

    if (!isRecord(verification) || verification.success !== true || verification.action !== 'contact') {
      throw new Error('Turnstile verification failed')
    }

    const { turnstileToken, ...contact } = args
    await ctx.runMutation(internal.contact.create, contact)
    return null
  }
})
