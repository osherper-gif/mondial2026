export const SUPER_ADMIN_EMAILS = ['osherper@gmail.com'] as const;

export function isSuperAdminEmail(email?: string | null): boolean {
  return Boolean(
    email &&
      SUPER_ADMIN_EMAILS.some(
        (adminEmail) => adminEmail.toLowerCase() === email.toLowerCase(),
      ),
  );
}
