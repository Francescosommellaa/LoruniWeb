// Sample the rendered fill inside the left padding, away from the label and focus ring.
export async function paintedRow(link) {
  const box = await link.boundingBox()
  const bytes = await link.page().screenshot({ clip: {
    x: Math.round(box.x + 7), y: Math.round(box.y + box.height / 2), width: 1, height: 1,
  } })
  return link.evaluate(async (_, data) => {
    const image = await createImageBitmap(new Blob([new Uint8Array(data)]))
    const context = new OffscreenCanvas(1, 1).getContext('2d')
    context.drawImage(image, 0, 0)
    const rgb = context.getImageData(0, 0, 1, 1).data.slice(0, 3)
    return 'rgb(' + rgb.join(', ') + ')'
  }, [...bytes])
}

export async function settledRow(link) {
  await link.evaluate(async el => {
    const animations = el.closest('nav').getAnimations({ subtree: true })
    await Promise.all(animations.map(a => a.finished))
  })
  return paintedRow(link)
}
