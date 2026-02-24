const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');

async function generateXlsx(content) {
    const { title, chapters = [] } = content;
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(title ? title.substring(0, 31) : 'Sheet 1');

    sheet.addRow([title || "Untitled Document"]);
    sheet.getCell('A1').font = { size: 16, bold: true };

    let currentRow = 3;

    for (const chapter of chapters) {
        if (chapter.title) {
            const row = sheet.getRow(currentRow);
            row.getCell(1).value = chapter.title;
            row.getCell(1).font = { size: 14, bold: true };
            currentRow += 2;
        }

        if (chapter.paragraphs) {
            for (const p of chapter.paragraphs) {
                sheet.getRow(currentRow).getCell(1).value = p;
                currentRow++;
            }
            currentRow++;
        }

        if (chapter.tables) {
            for (const table of chapter.tables) {
                if (table.headers) {
                    const r = sheet.getRow(currentRow);
                    table.headers.forEach((h, i) => {
                        const cell = r.getCell(i + 1);
                        cell.value = h;
                        cell.font = { bold: true };
                    });
                    currentRow++;
                }
                if (table.rows) {
                    for (const rowData of table.rows) {
                        sheet.getRow(currentRow).values = rowData;
                        currentRow++;
                    }
                }
                currentRow++;
            }
        }
    }

    const outputDir = path.join(__dirname, '..', 'output');
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const safeTitle = (title || "Document").replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `${safeTitle}_${timestamp}.xlsx`;
    const filepath = path.join(outputDir, filename);

    await workbook.xlsx.writeFile(filepath);
    return filepath;
}

module.exports = { generateXlsx };
