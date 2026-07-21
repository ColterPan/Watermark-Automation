import { readFile } from 'node:fs/promises'
import JSZip from 'jszip'
import { expect, test, type Page } from '@playwright/test'

/**
 * Generates a real, browser-encoded PNG (via <canvas>.toDataURL) instead of
 * hand-crafting image bytes or checking in binary fixtures — this guarantees the
 * file is genuinely decodable by the real Chromium instance running the test,
 * which is the whole point of having an E2E layer on top of the jsdom-mocked
 * canvas unit tests.
 */
async function generatePngBuffer(
  page: Page,
  width: number,
  height: number,
  color: string,
): Promise<Buffer> {
  const dataUrl = await page.evaluate(
    ({ width, height, color }) => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('2D context unavailable')
      ctx.fillStyle = color
      ctx.fillRect(0, 0, width, height)
      return canvas.toDataURL('image/png')
    },
    { width, height, color },
  )
  return Buffer.from(dataUrl.split(',')[1], 'base64')
}

test('batch watermark flow: upload logo + photos, process, download a zip with the expected entries', async ({
  page,
}) => {
  await page.goto('/')

  const logoBuffer = await generatePngBuffer(page, 100, 100, '#ff0000')
  const photo1Buffer = await generatePngBuffer(page, 800, 600, '#00ff00')
  const photo2Buffer = await generatePngBuffer(page, 640, 480, '#0000ff')

  await page
    .getByLabel('Logo file')
    .setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: logoBuffer })

  await page.getByLabel('Product photo files').setInputFiles([
    { name: 'product-1.png', mimeType: 'image/png', buffer: photo1Buffer },
    { name: 'product-2.png', mimeType: 'image/png', buffer: photo2Buffer },
  ])

  await expect(page.getByAltText('Watermarked preview')).toBeVisible()

  const processButton = page.getByRole('button', { name: /process all/i })
  await expect(processButton).toBeEnabled()
  await processButton.click()

  const downloadButton = page.getByRole('button', { name: /download all \(2\) as zip/i })
  await expect(downloadButton).toBeVisible({ timeout: 15_000 })

  const downloadPromise = page.waitForEvent('download')
  await downloadButton.click()
  const download = await downloadPromise

  const zipPath = await download.path()
  expect(zipPath).toBeTruthy()

  const zipBuffer = await readFile(zipPath as string)
  expect(zipBuffer.length).toBeGreaterThan(100)

  const zip = await JSZip.loadAsync(zipBuffer)
  const entryNames = Object.keys(zip.files).sort()
  expect(entryNames).toEqual(['product-1-watermarked.png', 'product-2-watermarked.png'])

  for (const name of entryNames) {
    const entryBuffer = await zip.file(name)?.async('nodebuffer')
    expect(entryBuffer && entryBuffer.length).toBeGreaterThan(0)
  }
})
