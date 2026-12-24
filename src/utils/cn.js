/** Join truthy class names without pulling in a dependency. */
export function cn(...inputs) {
  return inputs.flat(Infinity).filter(Boolean).join(' ')
}
