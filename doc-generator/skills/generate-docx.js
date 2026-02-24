const fs = require('fs');
const path = require('path');
const sizeOf = require('image-size').imageSize;
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel, AlignmentType, ImageRun, BorderStyle } = require('docx');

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

  // Buat style default profesional yang elegan
  const doc = new Document({
    styles: {
      paragraphStyles: [
        {
          id: "Normal",
          name: "Normal",
          basedOn: "Normal",
          next: "Normal",
          run: {
            font: "Calibri",
            size: 24, // 12pt (diukur dalam half-points)
            color: "000000",
          },
          paragraph: {
            spacing: { line: 360, before: 120, after: 120 }, // 1.5 spacing
            alignment: AlignmentType.JUSTIFIED,
          },
        },
        {
          id: "Heading1",
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          run: {
            font: "Arial",
            size: 32, // 16pt
            bold: true,
            color: "2F5496", // Microsoft Blue
          },
          paragraph: {
            spacing: { before: 240, after: 120 },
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
      properties: {},
      children: [
        new Paragraph({
          text: title || "Untitled Document",
          heading: HeadingLevel.TITLE,
        }),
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
              elements.push(new Paragraph({
                text: p,
              }));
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
                      data: diag.buffer,
                      transformation: {
                        width: w,
                        height: h,
                      },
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
              if (table.headers) {
                rows.push(new TableRow({
                  children: table.headers.map(h => new TableCell({
                    children: [new Paragraph({ text: h, alignment: AlignmentType.CENTER })],
                    shading: { fill: "D9E1F2" } // Light blue header
                  })),
                  tableHeader: true, // Word akan set ini sebagai header berulang di halaman berikut
                }));
              }
              if (table.rows) {
                table.rows.forEach(r => {
                  rows.push(new TableRow({
                    children: r.map(c => new TableCell({
                      children: [new Paragraph({ text: String(c) })],
                      margins: { top: 100, bottom: 100, left: 100, right: 100 }
                    })),
                  }));
                });
              }
              elements.push(new Table({
                rows,
                width: { size: 100, type: "pct" },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 1, color: "8EA9DB" },
                  bottom: { style: BorderStyle.SINGLE, size: 1, color: "8EA9DB" },
                  left: { style: BorderStyle.SINGLE, size: 1, color: "8EA9DB" },
                  right: { style: BorderStyle.SINGLE, size: 1, color: "8EA9DB" },
                  insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: "8EA9DB" },
                  insideVertical: { style: BorderStyle.SINGLE, size: 1, color: "8EA9DB" },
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
