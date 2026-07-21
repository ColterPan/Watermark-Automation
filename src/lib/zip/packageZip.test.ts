import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { buildZip } from './packageZip'

describe('buildZip', () => {
  it('packages every entry into a zip readable back with the original names', async () => {
    const entries = [
      { name: 'a-watermarked.png', blob: new Blob(['fake-png-bytes'], { type: 'image/png' }) },
      { name: 'b-watermarked.jpg', blob: new Blob(['fake-jpg-bytes'], { type: 'image/jpeg' }) },
    ]

    const zipBlob = await buildZip(entries)
    expect(zipBlob).toBeInstanceOf(Blob)

    const loaded = await JSZip.loadAsync(zipBlob)
    expect(Object.keys(loaded.files).sort()).toEqual(['a-watermarked.png', 'b-watermarked.jpg'])

    const contents = await loaded.file('a-watermarked.png')?.async('string')
    expect(contents).toBe('fake-png-bytes')
  })

  it('produces an empty-but-valid zip for an empty batch', async () => {
    const zipBlob = await buildZip([])
    const loaded = await JSZip.loadAsync(zipBlob)
    expect(Object.keys(loaded.files)).toHaveLength(0)
  })

  it('reports progress as entries are compressed', async () => {
    const entries = [{ name: 'a.png', blob: new Blob(['x'], { type: 'image/png' }) }]
    const progressValues: number[] = []

    await buildZip(entries, (percent) => progressValues.push(percent))

    expect(progressValues.length).toBeGreaterThan(0)
    expect(progressValues[progressValues.length - 1]).toBe(100)
  })
})
