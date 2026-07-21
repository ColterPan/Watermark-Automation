/**
 * vitest-canvas-mock polyfills a global `ImageBitmap` class constructable with
 * (width, height) so jsdom tests can produce real ImageBitmap instances that pass
 * CanvasRenderingContext2D#drawImage's `instanceof` check. The real DOM lib types
 * don't declare that constructor (browsers don't expose one either — only this
 * test-only mock does), so the cast here is confined to this one helper.
 */
type MockImageBitmapConstructor = new (width: number, height: number) => ImageBitmap

export function makeBitmap(width: number, height: number): ImageBitmap {
  const Ctor = ImageBitmap as unknown as MockImageBitmapConstructor
  return new Ctor(width, height)
}
