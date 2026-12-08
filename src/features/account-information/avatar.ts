/** The avatar's letters: the first letter of the first and of the last name, upper case (v2's profile card). */
export function initials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

/**
 * The avatar's background, picked from `colors` by v2's hash of the full name, so a user has the same color in
 * both clients.
 */
export function avatarColor(
  firstName: string,
  lastName: string,
  colors: readonly string[]
): string {
  const name = `${firstName}${lastName}`;
  let hash = 0;
  for (let index = 0; index < name.length; index++) {
    hash = name.charCodeAt(index) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length] ?? '';
}
