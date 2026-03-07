const fs = require('fs');
const path = require('path');
const sizeOf = require('image-size').imageSize;
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel, AlignmentType, ImageRun, BorderStyle, WidthType, ShadingType, LevelFormat, TableOfContents } = require('docx');

/**
 * Helper untuk merender diagram (Mermaid, PlantUML, dll) menjadi gambar PNG melalui Kroki API.
 * 
 * @param {string} type - Jenis diagram (misal: 'mermaid', 'plantuml', 'graphviz')
 * @param {string} code - Sintaks diagram
 * @returns {Promise<Buffer|null>} buffer gambar PNG
 */
async function fetchDiagramPng(type, code) {
  try {
    const url = `https://kroki.io/${type}/png`;
    const response = await fetch(url, {
      method: 'POST',
      body: code,
      headers: { 'Content-Type': 'text/plain' }
    });

    if (response.ok) {
      const arrayBuffer = await response.arrayBuffer();
      return Buffer.from(arrayBuffer);
    } else {
      console.error(`Gagal Request Kroki API (${type}):`, response.status, await response.text());
      return null;
    }
  } catch (error) {
    console.error(`Gagal memanggil Kroki API (${type}):`, error);
    return null;
  }
}

async function generateDocx(content) {
  const { title, chapters = [] } = content;

  // Pra-proses bab untuk mendownload gambar-gambar diagram secara asynchronous
  const processedChapters = [];
  for (const chapter of chapters) {
    let diagramBuffers = [];

    // Support legacy "mermaid" key if it exists
    if (chapter.mermaid) {
      chapter.diagrams = chapter.diagrams || [];
      chapter.diagrams.push({ type: "mermaid", code: chapter.mermaid });
    }

    if (chapter.diagrams && Array.isArray(chapter.diagrams)) {
      for (const diag of chapter.diagrams) {
        console.log(`Rendering diagram Bab: "${chapter.title || 'Untitled'}" via Kroki API (${diag.type})...`);
        const buf = await fetchDiagramPng(diag.type, diag.code);
        if (buf) {
          const dimensions = sizeOf(buf);
          diagramBuffers.push({
            buffer: buf,
            type: diag.type,
            width: dimensions.width,
            height: dimensions.height
          });
        }
      }
    }
    processedChapters.push({ ...chapter, diagramBuffers });
  }

  // A4 Page Size configuration (DXA units)
  const pageWidth = 11906; // A4 width
  const pageHeight = 16838; // A4 height
  const margins = { top: 1440, right: 1440, bottom: 1440, left: 1440 }; // 1 inch
  const contentWidth = pageWidth - margins.left - margins.right; // 9026 DXA

  // Buat style default profesional yang elegan
  const doc = new Document({
    numbering: {
      config: [
        {
          reference: "bullets",
          levels: [{
            level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } }
          }]
        },
        {
          reference: "numbers",
          levels: [{
            level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } }
          }]
        },
      ]
    },
    styles: {
      default: { document: { run: { font: "Arial", size: 24 } } }, // 12pt default
      paragraphStyles: [
        {
          id: "Normal",
          name: "Normal",
          basedOn: "Normal",
          next: "Normal",
          run: {
            font: "Arial",
            size: 24, // 12pt (diukur dalam half-points)
            color: "000000",
          },
          paragraph: {
            spacing: { line: 360, before: 120, after: 120 }, // 1.5 spacing
            alignment: AlignmentType.JUSTIFIED,
          },
        },
        {
          id: "Heading1", // IMPORTANT: Exact ID required for overriding built-in
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: {
            font: "Arial",
            size: 32, // 16pt
            bold: true,
            color: "2F5496", // Microsoft Blue
          },
          paragraph: {
            spacing: { before: 240, after: 120 },
            outlineLevel: 0 // Required for TOC
          },
        },
        {
          id: "Heading2",
          name: "Heading 2",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: {
            font: "Arial",
            size: 28, // 14pt
            bold: true,
            color: "2F5496",
          },
          paragraph: {
            spacing: { before: 240, after: 120 },
            outlineLevel: 1 // Required for TOC
          },
        },
        {
          id: "Title",
          name: "Title",
          basedOn: "Normal",
          next: "Normal",
          run: {
            font: "Arial",
            size: 48, // 24pt
            bold: true,
            color: "1F3763",
          },
          paragraph: {
            alignment: AlignmentType.CENTER,
            spacing: { before: 240, after: 240 },
          },
        }
      ]
    },
    sections: [{
      properties: {
        page: {
          size: { width: pageWidth, height: pageHeight },
          margin: margins
        }
      },
      children: [
        new Paragraph({
          text: title || "Untitled Document",
          heading: HeadingLevel.TITLE,
        }),
        ...(content.includeToc ? [
          new TableOfContents("Daftar Isi", {
            hyperlink: true,
            headingStyleRange: "1-3",
          }),
          new Paragraph({
            text: "",
            pageBreakBefore: true,
          })
        ] : []),
        ...processedChapters.flatMap(chapter => {
          const elements = [];
          if (chapter.title) {
            elements.push(new Paragraph({
              text: chapter.title,
              heading: HeadingLevel.HEADING_1,
            }));
          }

          if (chapter.paragraphs) {
            chapter.paragraphs.forEach(p => {
              // Deteksi manual lists dari teks menggunakan numbering config
              if (p.startsWith('- ') || p.startsWith('• ') || p.startsWith('* ')) {
                elements.push(new Paragraph({
                  numbering: { reference: "bullets", level: 0 },
                  children: [new TextRun(p.substring(2))]
                }));
              } else if (/^\d+\.\s/.test(p)) {
                elements.push(new Paragraph({
                  numbering: { reference: "numbers", level: 0 },
                  children: [new TextRun(p.replace(/^\d+\.\s/, ''))]
                }));
              } else {
                elements.push(new Paragraph({
                  text: p,
                }));
              }
            });
          }

          if (chapter.diagramBuffers && chapter.diagramBuffers.length > 0) {
            chapter.diagramBuffers.forEach(diag => {
              // Kalkulasi lebar maks untuk Word (500px standard fit content)
              const maxW = 500;
              let w = diag.width;
              let h = diag.height;

              // Jika gambar kepanjangan, kecilkan proporsional
              if (w > maxW) {
                h = Math.round((maxW / w) * h);
                w = maxW;
              }

              elements.push(
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new ImageRun({
                      type: "png", // CRITICAL: type parameter is REQUIRED
                      data: diag.buffer,
                      transformation: {
                        width: w,
                        height: h,
                      },
                      altText: { title: "Diagram", description: "Diagram from Kroki", name: "Diagram" } // Required for ImageRun in some versions
                    }),
                  ],
                })
              );
              elements.push(new Paragraph({ text: "" })); // spacing
            });
          }

          if (chapter.tables) {
            chapter.tables.forEach(table => {
              const rows = [];

              // Hitung jumlah kolom maksimal
              let numCols = 0;
              if (table.headers) numCols = table.headers.length;
              if (table.rows && table.rows.length > 0) {
                numCols = Math.max(numCols, ...table.rows.map(r => r.length));
              }

              if (numCols === 0) return; // Tabel kosong

              // CRITICAL: Tables need dual widths (columnWidths + cell width)
              const colWidth = Math.floor(contentWidth / numCols);
              const columnWidths = Array(numCols).fill(colWidth);

              if (table.headers) {
                rows.push(new TableRow({
                  children: table.headers.map(h => new TableCell({
                    children: [new Paragraph({ text: String(h), alignment: AlignmentType.CENTER })],
                    width: { size: colWidth, type: WidthType.DXA },
                    shading: { fill: "D9E1F2", type: ShadingType.CLEAR }, // CLEAR not SOLID
                    margins: { top: 80, bottom: 80, left: 120, right: 120 } // Cell padding
                  })),
                  tableHeader: true, // Word akan set ini sebagai header berulang di halaman berikut
                }));
              }
              if (table.rows) {
                table.rows.forEach(r => {
                  // Jika baris kurang kolomnya, pad dengan string kosong
                  const paddedRow = [...r];
                  while (paddedRow.length < numCols) paddedRow.push("");

                  rows.push(new TableRow({
                    children: paddedRow.map(c => new TableCell({
                      children: [new Paragraph({ text: String(c) })],
                      width: { size: colWidth, type: WidthType.DXA },
                      shading: { type: ShadingType.CLEAR }, // Penting untuk konsistensi
                      margins: { top: 80, bottom: 80, left: 120, right: 120 } // Cell padding
                    })),
                  }));
                });
              }

              const border = { style: BorderStyle.SINGLE, size: 1, color: "8EA9DB" };
              elements.push(new Table({
                rows,
                width: { size: contentWidth, type: WidthType.DXA }, // Always use DXA
                columnWidths: columnWidths, // Must sum to table width
                borders: {
                  top: border, bottom: border, left: border, right: border,
                  insideHorizontal: border, insideVertical: border,
                }
              }));
              elements.push(new Paragraph({ text: "" })); // Spasi sesudah tabel
            });
          }
          return elements;
        })
      ]
    }]
  });

  const outputDir = path.join(__dirname, '..', 'output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const safeTitle = (title || "Document").replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const filename = `${safeTitle}_${timestamp}.docx`;
  const filepath = path.join(outputDir, filename);

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(filepath, buffer);

  return filepath;
}

module.exports = { generateDocx };
