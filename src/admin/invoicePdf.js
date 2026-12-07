/*
 * invoicePdf.js — turns the invoice (Invoice.jsx) into a PDF file and downloads it.
 *
 * PDF libraries can't join Arabic letters or write right-to-left properly, so instead the
 * browser draws the invoice (Arabic looks perfect), html2canvas takes a sharp picture of it,
 * and jsPDF puts that picture on A4 pages.
 *
 * The two libraries are big, so they're only downloaded the first time someone clicks the button.
 */

const A4_WIDTH_MM = 210
const A4_HEIGHT_MM = 297

export async function downloadInvoicePdf(element, fileName) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas-pro'),
    import('jspdf'),
  ])

  // Make sure the Cairo font has loaded, or the picture would use a fallback font.
  await document.fonts.ready

  const canvas = await html2canvas(element, {
    scale: 2, // 2× resolution so the text is crisp when zoomed or printed
    backgroundColor: '#ffffff',
    useCORS: true,
    // The invoice is invisible on the page; make it visible in the copy that gets photographed.
    onclone: (doc) => {
      const stage = doc.querySelector('.invoice-stage')
      if (stage) stage.style.opacity = '1'
    },
  })

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true })
  const image = canvas.toDataURL('image/jpeg', 0.92)
  const imageHeight = (canvas.height * A4_WIDTH_MM) / canvas.width

  // A long order can be taller than one page: place the same picture on each page, shifted up.
  let offset = 0
  pdf.addImage(image, 'JPEG', 0, 0, A4_WIDTH_MM, imageHeight)
  while (imageHeight - offset > A4_HEIGHT_MM + 1) {
    offset += A4_HEIGHT_MM
    pdf.addPage()
    pdf.addImage(image, 'JPEG', 0, -offset, A4_WIDTH_MM, imageHeight)
  }

  pdf.save(fileName)
}
