/**
 * The editor is always on in development. In production it is only on once GitHub
 * mode is fully configured, so the local editor (which has no login) can never be
 * exposed on the live site.
 */
export const isAdminEnabled =
  process.env.NODE_ENV !== "production" ||
  Boolean(
    process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO &&
      process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG &&
      process.env.KEYSTATIC_GITHUB_CLIENT_ID &&
      process.env.KEYSTATIC_GITHUB_CLIENT_SECRET &&
      process.env.KEYSTATIC_SECRET,
  );
