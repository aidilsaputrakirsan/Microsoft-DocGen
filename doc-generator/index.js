const { generateDocx } = require('./skills/generate-docx');
const { generatePdf } = require('./skills/generate-pdf');
const { generateXlsx } = require('./skills/generate-xlsx');
const { generatePptx } = require('./skills/generate-pptx');

/**
 * Main application entry point for MSDocGen
 * 
 * @param {string} format - The document format: 'docx', 'pdf', 'xlsx', 'pptx'
 * @param {object} content - The structured document content
 * @returns {Promise<string>} The path to the generated file
 */
async function generateDocument(format, content) {
    const normFormat = format.toLowerCase();
    let resultPath = '';

    try {
        console.log(`Generating ${normFormat.toUpperCase()} document: "${content.title || 'Untitled'}"...`);
        switch (normFormat) {
            case 'docx':
                resultPath = await generateDocx(content);
                break;
            case 'pdf':
                resultPath = await generatePdf(content);
                break;
            case 'xlsx':
                resultPath = await generateXlsx(content);
                break;
            case 'pptx':
                resultPath = await generatePptx(content);
                break;
            default:
                throw new Error(`Unsupported format: ${format}`);
        }
        console.log(`Successfully generated document at: ${resultPath}`);
        return resultPath;
    } catch (err) {
        console.error(`Error generating document: ${err.message}`);
        throw err;
    }
}

// Map user request formats to skills based on AGENTS.md instructions
module.exports = {
    generateDocument,
    skills: {
        generateDocx,
        generatePdf,
        generateXlsx,
        generatePptx
    }
};
