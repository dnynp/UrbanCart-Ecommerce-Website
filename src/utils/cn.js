/** Joins truthy class names without adding another dependency. */
export function cn(...inputs) {
  return inputs.flat(Infinity).filter(Boolean).join(' ')
}
