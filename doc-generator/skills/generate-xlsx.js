const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');

// Professional Font Rules
const FONT_DEFAULT = { name: 'Calibri', size: 11, color: { argb: '00000000' } };
const FONT_TITLE = { name: 'Calibri', size: 16, bold: true, color: { argb: '00000000' } };
const FONT_HEADING = { name: 'Calibri', size: 14, bold: true, color: { argb: '00000000' } };
const FONT_TABLE_HEADER = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
const FONT_INPUT_VAR = { name: 'Calibri', size: 11, color: { argb: 'FF0000FF' } }; // Blue text for inputs/data

// Fills & Borders
const FILL_TABLE_HEADER = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E2761' } }; // Navy
const FILL_WARNING = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF00' } }; // Yellow
const BORDER_THIN = {
    top: { style: 'thin', color: { argb: 'FFCCCCCC' } },
    left: { style: 'thin', color: { argb: 'FFCCCCCC' } },
    bottom: { style: 'thin', color: { argb: 'FFCCCCCC' } },
    right: { style: 'thin', color: { argb: 'FFCCCCCC' } }
};

// Smart Number Formatting
const FMT_ACCOUNTING = '_($* #,##0.00_);_($* (#,##0.00);_($* "-"??_);_(@_)';
const FMT_ACCOUNTING_NO_DECIMAL = '_($* #,##0_);_($* (#,##0);_($* "-"??_);_(@_)';
const FMT_PERCENT = '0.0%';
const FMT_MULTIPLE = '0.0x';
const FMT_NUMBER = '#,##0.00_-';

// Utility to apply style to a cell safely
function styleCell(cell, font, fill = null, border = null, numFmt = null, alignment = null) {
    if (font) cell.font = font;
    if (fill) cell.fill = fill;
    if (border) cell.border = border;
    if (numFmt) cell.numFmt = numFmt;
    if (alignment) cell.alignment = alignment;
}

// Utility to attempt parsing strings into actual Numbers
function parseNumericValue(val) {
    if (typeof val === 'number') return val;
    if (typeof val !== 'string') return val;

    const trimmed = val.trim();
    // Exclude strings that look like dates or years if not strictly numeric (e.g. "2024" should stay a string per standard, but "1,000.50" should be number)
    if (/^(19|20)\d{2}$/.test(trimmed)) return trimmed; // Keep years as string

    // Remove $ or commas
    const cleanStr = trimmed.replace(/[\$+,]/g, '');
    const num = parseFloat(cleanStr);

    // Check if it successfully parsed and the remainder isn't garbage
    if (!isNaN(num) && cleanStr.length > 0 && /^-?\d+(\.\d+)?%?$/.test(cleanStr)) {
        if (cleanStr.endsWith('%')) {
            return num / 100; // Store as raw decimal for excel percent format
        }
        return num;
    }
    return val;
}

// Utility to guess numeric format based on column header
function guessFormatForColumn(headerStr) {
    if (!headerStr) return null;
    const h = String(headerStr).toLowerCase();

    if (h.includes('$') || h.includes('rp') || h.includes('cost') || h.includes('price') || h.includes('revenue')) {
        return FMT_ACCOUNTING;
    }
    if (h.includes('%') || h.includes('percent') || h.includes('rate') || h.includes('margin')) {
        return FMT_PERCENT;
    }
    if (h.includes('multiple') || h.includes('p/e')) {
        return FMT_MULTIPLE;
    }
    return FMT_NUMBER;
}


async function generateXlsx(content) {
    const { title, chapters = [] } = content;
    const workbook = new ExcelJS.Workbook();

    // Best practice: remove illegal characters from sheet name
    const sheetTitle = (title ? title.substring(0, 31) : 'Sheet 1').replace(/[\[\]\*\/\\\?\:]/g, '');
    const sheet = workbook.addWorksheet(sheetTitle);

    // Apply default font to entire sheet (approx. 50 cols, 200 rows to be safe)
    for (let r = 1; r <= 200; r++) {
        for (let c = 1; c <= 50; c++) {
            sheet.getCell(r, c).font = FONT_DEFAULT;
        }
    }

    // Document Title
    sheet.getCell('A1').value = title || "Untitled Document";
    styleCell(sheet.getCell('A1'), FONT_TITLE);

    let currentRow = 3;

    for (const chapter of chapters) {
        // Chapter Heading
        if (chapter.title) {
            const cell = sheet.getCell(currentRow, 1);
            cell.value = chapter.title;
            styleCell(cell, FONT_HEADING);
            currentRow += 2;
        }

        // Paragraphs
        if (chapter.paragraphs) {
            for (const p of chapter.paragraphs) {
                const cell = sheet.getCell(currentRow, 1);
                cell.value = p;
                styleCell(cell, FONT_DEFAULT, null, null, null, { wrapText: false }); // We'll auto-size later
                currentRow++;
            }
            currentRow++;
        }

        // Tables
        if (chapter.tables) {
            for (const table of chapter.tables) {
                const colFormats = [];

                // Table Headers
                if (table.headers) {
                    const row = sheet.getRow(currentRow);
                    table.headers.forEach((h, i) => {
                        const cell = row.getCell(i + 1);
                        cell.value = h;
                        styleCell(cell, FONT_TABLE_HEADER, FILL_TABLE_HEADER, BORDER_THIN, null, { vertical: 'middle', horizontal: 'center' });

                        // Detect format for column
                        colFormats[i] = guessFormatForColumn(h);
                    });
                    currentRow++;
                }

                // Table Rows
                if (table.rows) {
                    for (const rowData of table.rows) {
                        const row = sheet.getRow(currentRow);
                        rowData.forEach((cellValue, i) => {
                            const cell = row.getCell(i + 1);

                            // Parse strictly
                            const parsedVal = parseNumericValue(cellValue);
                            cell.value = parsedVal;

                            let fontToUse = FONT_DEFAULT;
                            let numFmtToUse = null;

                            if (typeof parsedVal === 'number') {
                                // Industry standard: Blue text for inputs/data
                                fontToUse = FONT_INPUT_VAR;
                                numFmtToUse = colFormats[i] || FMT_NUMBER; // Fallback to raw number with dashes for zeros
                            }

                            styleCell(cell, fontToUse, null, BORDER_THIN, numFmtToUse);
                        });
                        currentRow++;
                    }
                }
                currentRow++;
            }
        }
    }

    // ----------------------------------------------------
    // Auto-Fit Columns
    // ----------------------------------------------------
    // We iterate over all columns and find the max length string
    sheet.columns.forEach(column => {
        let maxLength = 0;
        column.eachCell({ includeEmpty: true }, (cell) => {
            let columnLength = cell.value ? cell.value.toString().length : 0;
            // Add padding for numeric formatting
            if (typeof cell.value === 'number') columnLength += 5;

            // Limit max width to avoid crazy wide columns from long paragraphs
            if (columnLength > maxLength) {
                maxLength = columnLength;
            }
        });

        column.width = Math.min(Math.max(maxLength + 2, 12), 100);
    });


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
