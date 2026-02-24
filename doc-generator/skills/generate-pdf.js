const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

async function generatePdf(content) {
    return new Promise((resolve, reject) => {
        try {
            const { title, chapters = [] } = content;
            const doc = new PDFDocument();

            const outputDir = path.join(__dirname, '..', 'output');
            if (!fs.existsSync(outputDir)) {
                fs.mkdirSync(outputDir, { recursive: true });
            }

            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const safeTitle = (title || "Document").replace(/[^a-z0-9]/gi, '_').toLowerCase();
            const filename = `${safeTitle}_${timestamp}.pdf`;
            const filepath = path.join(outputDir, filename);

            const stream = fs.createWriteStream(filepath);
            doc.pipe(stream);

            // Add Title
            if (title) {
                doc.fontSize(24).text(title, { align: 'center' });
                doc.moveDown();
            }

            for (const chapter of chapters) {
                if (chapter.title) {
                    doc.fontSize(18).text(chapter.title);
                    doc.moveDown(0.5);
                }
                if (chapter.paragraphs) {
                    doc.fontSize(12);
                    for (const p of chapter.paragraphs) {
                        doc.text(p);
                        doc.moveDown(0.5);
                    }
                }
                if (chapter.tables) {
                    doc.moveDown(1);
                    for (const table of chapter.tables) {
                        if (table.headers) {
                            doc.fontSize(12).text(table.headers.join(' | '), { underline: true });
                        }
                        if (table.rows) {
                            for (const row of table.rows) {
                                doc.text(row.join(' | '));
                            }
                        }
                        doc.moveDown();
                    }
                }
                doc.moveDown(1);
            }

            doc.end();

            stream.on('finish', () => resolve(filepath));
            stream.on('error', reject);
        } catch (err) {
            reject(err);
        }
    });
}

module.exports = { generatePdf };
