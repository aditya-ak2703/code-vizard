/**
 * Removes the specified prefix from the given string if it exists.
 * @param str 
 * @param prefix 
 * @returns 
 */
export function removePrefix(str: string, prefix: string): string {
  if (str.startsWith(prefix)) {
    return str.substring(prefix.length);
  }
  return str;
}