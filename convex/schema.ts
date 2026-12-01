import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  contactMessages: defineTable({
    name: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    preferredTime: v.optional(v.string()),
    preferredDate: v.optional(v.string()),
    message: v.optional(v.string()),
    createdAt: v.number()
  })
})
