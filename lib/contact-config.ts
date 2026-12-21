/**
 * The form always shows in development. In production it needs a working email
 * setup; until then visitors only see the email address, never a dead form.
 */
export const isContactFormEnabled =
  process.env.NODE_ENV !== "production" ||
  Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_FROM_EMAIL);
