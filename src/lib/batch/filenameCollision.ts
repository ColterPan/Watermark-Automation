/**
 * Resolves a desired filename against a running set of names already used in this
 * batch (e.g. two source photos from different folders both named "IMG_0001.jpg"),
 * appending "-1", "-2", etc. until it's unique. Mutates `existingNames` with the
 * chosen result so the caller can pass the same set through a whole batch loop.
 */
export function resolveFilename(existingNames: Set<string>, desiredName: string): string {
  if (!existingNames.has(desiredName)) {
    existingNames.add(desiredName)
    return desiredName
  }

  const dotIndex = desiredName.lastIndexOf('.')
  const base = dotIndex > 0 ? desiredName.slice(0, dotIndex) : desiredName
  const extension = dotIndex > 0 ? desiredName.slice(dotIndex) : ''

  let counter = 1
  let candidate = `${base}-${counter}${extension}`
  while (existingNames.has(candidate)) {
    counter += 1
    candidate = `${base}-${counter}${extension}`
  }

  existingNames.add(candidate)
  return candidate
}
