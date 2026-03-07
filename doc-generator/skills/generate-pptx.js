const pptxgen = require('pptxgenjs');
const path = require('path');
const fs = require('fs');

// Advanced Design Components
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const { FaCheckCircle, FaChartLine, FaLightbulb, FaCubes, FaRocket } = require("react-icons/fa");

/**
 * Render react-icons as SVG strings
 */
function renderIconSvg(IconComponent, color = "#000000", size = 256) {
    return ReactDOMServer.renderToStaticMarkup(
        React.createElement(IconComponent, { color, size: String(size) })
    );
}

/**
 * Convert SVG icons to Base64 PNG buffers via Sharp for PPTX injection
 */
async function iconToBase64Png(IconComponent, color, size = 256) {
    const svg = renderIconSvg(IconComponent, color, size);
    const pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();
    return "image/png;base64," + pngBuffer.toString("base64");
}

async function fetchDiagramPng(type, code) {
    try {
        const ext = type === 'excalidraw' ? 'svg' : 'png';
        const url = `https://kroki.io/${type}/${ext}`;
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

async function generateBackgroundPng(colors, themeId) {
    let svg = '';

    if (themeId === 'network') {
        const numNodes = 100;
        const nodes = [];
        for (let i = 0; i < numNodes; i++) {
            let x = Math.random() * 1400 - 100; // Tersebar dominan di area kiri/tengah
            let y = Math.random() * 1280 - 100;
            nodes.push({ x, y });
        }

        let linesSvg = '';
        let nodesSvg = '';
        const maxDist = 180;

        for (let i = 0; i < numNodes; i++) {
            for (let j = i + 1; j < numNodes; j++) {
                const dx = nodes[i].x - nodes[j].x;
                const dy = nodes[i].y - nodes[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < maxDist) {
                    const opacity = (1 - (dist / maxDist)) * 0.35;
                    linesSvg += `<line x1="${nodes[i].x}" y1="${nodes[i].y}" x2="${nodes[j].x}" y2="${nodes[j].y}" stroke="#${colors.primary}" stroke-width="1.5" opacity="${opacity.toFixed(2)}" />`;
                }
            }
            nodesSvg += `<circle cx="${nodes[i].x}" cy="${nodes[i].y}" r="${Math.random() * 3 + 2}" fill="#${colors.accent}" opacity="${(Math.random() * 0.5 + 0.3).toFixed(2)}" />`;
        }

        svg = `
        <svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#${colors.secondary}" stop-opacity="0.3" />
                    <stop offset="100%" stop-color="#${colors.background}" stop-opacity="1" />
                </linearGradient>
                <linearGradient id="fadeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#${colors.background}" stop-opacity="0" />
                    <stop offset="85%" stop-color="#${colors.background}" stop-opacity="0.8" />
                    <stop offset="100%" stop-color="#${colors.background}" stop-opacity="1" />
                </linearGradient>
            </defs>
            <rect width="1920" height="1080" fill="#${colors.background}" />
            <rect width="1920" height="1080" fill="url(#bgGrad)" />
            <g id="network">
                ${linesSvg}
                ${nodesSvg}
            </g>
            <rect x="800" y="0" width="1120" height="1080" fill="url(#fadeGrad)" />
        </svg>`;
    } else {
        // Generate a sleek geometric SVG background based on the palette
        svg = `
        <svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg">
            <rect width="1920" height="1080" fill="#${colors.background}" />
            <path d="M 0 0 L 600 0 L 300 1080 L 0 1080 Z" fill="#${colors.primary}" opacity="0.03" />
            <circle cx="1700" cy="200" r="400" fill="#${colors.secondary}" opacity="0.05" />
            <path d="M 1920 1080 L 1200 1080 L 1500 0 L 1920 0 Z" fill="#${colors.accent}" opacity="0.02" />
        </svg>`;
    }

    const pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();
    return "image/png;base64," + pngBuffer.toString("base64");
}

async function generatePptx(content) {
    const { title, chapters = [], theme = "professional" } = content;
    const pres = new pptxgen();

    // Define Layouts: Explicitly 10" x 5.625"
    pres.layout = 'LAYOUT_16x9';

    // Theme Collections
    const themes = {
        professional: {
            primary: "1E2761", secondary: "CADCFC", background: "F8FAFC", textDark: "0F172A", textLight: "64748B", accent: "38BDF8", border: "E2E8F0"
        },
        creative: {
            primary: "4A044E", secondary: "FDF4FF", background: "FAFAFA", textDark: "171717", textLight: "737373", accent: "D946EF", border: "E5E5E5"
        },
        elegant: {
            primary: "0F172A", secondary: "E2E8F0", background: "FFFFFF", textDark: "1E293B", textLight: "94A3B8", accent: "10B981", border: "F1F5F9"
        },
        network: {
            // Skema warna terinspirasi dari gambar referensi pengguna (Biru Abstrak)
            primary: "0369A1", secondary: "BAE6FD", background: "FFFFFF", textDark: "0F172A", textLight: "475569", accent: "0284C7", border: "E2E8F0"
        }
    };
    const colors = themes[theme] || themes.professional;

    // Generate Dynamic Geometric SVG Background
    const bgBase64 = await generateBackgroundPng(colors, theme);

    // Pre-render common icons for layouts
    const iconCheck = await iconToBase64Png(FaCheckCircle, `#${colors.accent}`, 256);
    const iconBulb = await iconToBase64Png(FaLightbulb, `#${colors.accent}`, 256);
    const iconCube = await iconToBase64Png(FaCubes, `#${colors.accent}`, 256);
    const iconRocket = await iconToBase64Png(FaRocket, `#${colors.accent}`, 256);
    const iconSet = [iconCheck, iconBulb, iconCube, iconRocket];

    // Helper function for drop shadows to ensure fresh objects and valid properties
    const makeShadow = () => ({ type: "outer", color: "000000", blur: 5, offset: 2, angle: 90, opacity: 0.08 });

    // Master Slide untuk Judul (Title Slide)
    pres.defineSlideMaster({
        title: "TITLE_SLIDE",
        background: { data: bgBase64 },
        objects: [
            // Left Accent Bar (Dominance over equality)
            { rect: { x: 0, y: 0, w: 0.3, h: "100%", fill: { color: colors.primary } } },
            // Branding / Watermark text
            { text: { text: "Myst-ADL (myst-tech.com)", options: { x: 0.5, y: 5.2, w: 4, h: 0.2, fontSize: 10, color: colors.textLight, align: "left", bold: true } } }
        ]
    });

    // Master Slide untuk Konten
    pres.defineSlideMaster({
        title: "CONTENT_SLIDE",
        background: { data: bgBase64 },
        objects: [
            // Top Accent Bar (Consistent Motif)
            { rect: { x: 0, y: 0, w: "100%", h: 0.15, fill: { color: colors.primary } } },
            // Right Corner Accent
            { rect: { x: 9.7, y: 0.15, w: 0.3, h: 0.6, fill: { color: colors.accent } } },
            // Header divider line (Subtle)
            { rect: { x: 0.5, y: 0.8, w: 9, h: 0.02, fill: { color: colors.border } } },
            // Footer Branding
            { text: { text: "Myst-ADL (myst-tech.com)", options: { x: 0.5, y: 5.3, w: 4, h: 0.2, fontSize: 9, color: colors.textLight, align: "left" } } }
        ],
        slideNumber: { x: 9.0, y: 5.3, color: colors.textLight, fontSize: 9, bold: true }
    });

    // Slide Judul
    if (title) {
        const slide = pres.addSlide({ masterName: "TITLE_SLIDE" });

        slide.addText(title, {
            x: 0.8, y: 2, w: 8.5, h: 1.5,
            fontSize: 44, align: 'left', bold: true, color: colors.primary,
            fontFace: "Arial Black",
            margin: 0
        });

        slide.addText("Generated Summary Report", {
            x: 0.8, y: 3.5, w: 8.5, h: 0.5,
            fontSize: 20, align: 'left', color: colors.textLight,
            fontFace: "Calibri",
            margin: 0
        });
    }

    // Slide Konten
    for (const chapter of chapters) {
        const slide = pres.addSlide({ masterName: "CONTENT_SLIDE" });
        const layoutMode = chapter.layout || "standard"; // can be "standard", "grid", "two-column"

        // Layout Parameters
        let contentX = 0.5;
        let contentW = 9;

        if (layoutMode === "two-column") {
            contentW = 4.5;
        }

        // Header Title
        if (chapter.title) {
            slide.addText(chapter.title, {
                x: 0.5, y: 0.2, w: 8.5, h: 0.5,
                fontSize: 28, bold: true, color: colors.primary,
                fontFace: "Arial",
                margin: 0
            });
        }

        let currentY = 1.0;

        // ----------------------------------------------------
        // GRID CARDS LAYOUT
        // ----------------------------------------------------
        if (layoutMode === "grid" && chapter.paragraphs && chapter.paragraphs.length > 0) {
            // Distribute paragraphs into a 2x2 or 2x3 grid
            let idx = 0;
            const columns = 2;
            const cardWidth = 4.3;
            const cardHeight = 1.3;
            const gapX = 0.4;
            const gapY = 0.3;

            for (const p of chapter.paragraphs) {
                // Remove list notations if used in grid
                let cleanText = p.replace(/^[-*•]\s/, '').replace(/^\d+\.\s/, '').trim();

                const col = idx % columns;
                const row = Math.floor(idx / columns);
                const xPos = 0.5 + (col * (cardWidth + gapX));
                const yPos = currentY + (row * (cardHeight + gapY));

                // 1. Draw Card Background (Rounded Rectangle with shadow)
                slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
                    x: xPos, y: yPos, w: cardWidth, h: cardHeight,
                    rectRadius: 0.08,
                    fill: { color: "FFFFFF" },
                    shadow: makeShadow()
                });

                // 2. Draw Vector Icon (Rotate through the loaded icons)
                const iconBase64 = iconSet[idx % iconSet.length];
                slide.addImage({
                    data: iconBase64,
                    x: xPos + 0.15, y: yPos + 0.15,
                    w: 0.25, h: 0.25
                });

                // 3. Add Content Text
                slide.addText(cleanText, {
                    x: xPos, y: yPos + 0.5, w: cardWidth, h: 0.7,
                    valign: 'top', align: 'left',
                    fontSize: 14, color: colors.textDark,
                    fontFace: "Calibri",
                    margin: 15 // Internal card padding
                });

                idx++;
            }

            // Advance Y based on amount of rows generated
            const rows = Math.ceil(chapter.paragraphs.length / columns);
            currentY += (rows * (cardHeight + gapY));
        }

        // ----------------------------------------------------
        // STANDARD / TWO COLUMN TEXT LAYOUT
        // ----------------------------------------------------
        else if (chapter.paragraphs && chapter.paragraphs.length > 0) {
            const textObjects = [];
            chapter.paragraphs.forEach((p, idx) => {
                const isLast = idx === chapter.paragraphs.length - 1;
                let cleanText = p.trim();
                let isBullet = false;
                let isNumber = false;

                if (cleanText.startsWith('- ') || cleanText.startsWith('* ') || cleanText.startsWith('• ')) {
                    cleanText = cleanText.substring(2).trim();
                    isBullet = true;
                } else if (/^\d+\.\s/.test(cleanText)) {
                    cleanText = cleanText.replace(/^\d+\.\s/, '').trim();
                    isNumber = true;
                } else {
                    isBullet = true;
                }

                const options = {
                    fontSize: 16,
                    color: colors.textDark,
                    fontFace: "Calibri",
                    breakLine: !isLast,
                    bullet: isNumber ? { type: 'number' } : { color: colors.accent }
                };

                textObjects.push({ text: cleanText, options });
            });

            slide.addText(textObjects, {
                x: contentX, y: currentY, w: contentW, h: 1.5,
                valign: 'top',
                margin: 0,
                paraSpaceAfter: 12
            });
            // If two-column, we don't push Y down immediately
            if (layoutMode !== "two-column") {
                currentY += 1.8;
            }
        }

        // Reset X to default if not two-column
        let mediaX = (layoutMode === "two-column") ? 5.2 : 0.5;
        let mediaY = (layoutMode === "two-column") ? 1.0 : currentY;
        let mediaW = (layoutMode === "two-column") ? 4.3 : 9;

        // ----------------------------------------------------
        // TABLES
        // ----------------------------------------------------
        if (chapter.tables && chapter.tables.length > 0) {
            for (const table of chapter.tables) {
                const tableData = [];
                const colLength = table.headers ? table.headers.length : (table.rows && table.rows[0] ? table.rows[0].length : 1);

                if (table.headers) {
                    tableData.push(table.headers.map(h => ({
                        text: h,
                        options: { bold: true, fill: colors.primary, color: "FFFFFF", fontSize: 13, align: 'left', valign: 'middle', margin: 6 }
                    })));
                }

                if (table.rows) {
                    table.rows.forEach((r, idx) => {
                        const rowColor = (idx % 2 === 0) ? "F8FAFC" : "FFFFFF";
                        tableData.push(r.map(cell => ({
                            text: String(cell),
                            options: { fill: rowColor, color: colors.textDark, fontSize: 12, margin: 6, align: 'left', valign: 'middle' }
                        })));
                    });
                }

                if (tableData.length > 0) {
                    slide.addTable(tableData, {
                        x: mediaX, y: mediaY, w: mediaW,
                        colW: tableData[0].map(() => mediaW / colLength),
                        border: { type: "solid", color: colors.border, pt: 1 }
                    });
                    mediaY += (tableData.length * 0.4);
                    if (layoutMode !== "two-column") currentY = mediaY;
                }
            }
        }

        // ----------------------------------------------------
        // NATIVE CHARTS
        // ----------------------------------------------------
        if (chapter.charts && chapter.charts.length > 0) {
            for (const chartDef of chapter.charts) {
                let targetSlide = slide;
                let chartY = mediaY;
                if (chartY > 2.5 && layoutMode !== "two-column") {
                    targetSlide = pres.addSlide({ masterName: "CONTENT_SLIDE" });
                    if (chapter.title) {
                        targetSlide.addText(chapter.title + ' (Data)', {
                            x: 0.5, y: 0.2, w: 8.5, h: 0.5,
                            fontSize: 28, bold: true, color: colors.primary, fontFace: "Arial", margin: 0
                        });
                    }
                    chartY = 1.0;
                }

                let chartType = pres.charts.BAR;
                if (chartDef.type.toLowerCase() === 'pie') chartType = pres.charts.PIE;
                if (chartDef.type.toLowerCase() === 'line') chartType = pres.charts.LINE;

                targetSlide.addChart(chartType, chartDef.data, {
                    x: mediaX, y: chartY, w: mediaW, h: 4,
                    barDir: "col",
                    chartColors: [colors.primary, colors.accent, colors.secondary, "94A3B8", "64748B"],
                    chartArea: { fill: { color: "FFFFFF" }, border: { color: colors.border, pt: 1 }, roundedCorners: true },
                    catAxisLabelColor: colors.textLight,
                    valAxisLabelColor: colors.textLight,
                    valGridLine: { color: colors.border, size: 0.5 },
                    catGridLine: { style: "none" },
                    showValue: true,
                    dataLabelPosition: "outEnd",
                    dataLabelColor: colors.textDark,
                    showLegend: chartDef.data.length > 1,
                    legendPos: "b",
                    lineSmooth: true
                });

                mediaY = chartY + 4.2;
                if (layoutMode !== "two-column") currentY = mediaY;
            }
        }

        // ----------------------------------------------------
        // KROKI DIAGRAMS
        // ----------------------------------------------------
        if (chapter.diagrams && Array.isArray(chapter.diagrams)) {
            for (const diag of chapter.diagrams) {
                console.log(`Rendering diagram presentasi Bab: "${chapter.title || 'Untitled'}" via Kroki API (${diag.type})...`);
                const buf = await fetchDiagramPng(diag.type, diag.code);
                if (buf) {
                    const base64Data = buf.toString('base64');

                    let targetSlide = slide;
                    let imgY = mediaY;
                    let imgH = 3.8;

                    if (imgY + imgH > 5.2 && layoutMode !== "two-column") {
                        targetSlide = pres.addSlide({ masterName: "CONTENT_SLIDE" });
                        if (chapter.title) {
                            targetSlide.addText(chapter.title + ' (Diagram)', {
                                x: 0.5, y: 0.2, w: 8.5, h: 0.5,
                                fontSize: 28, bold: true, color: colors.primary, fontFace: "Arial", margin: 0
                            });
                        }
                        imgY = 1.0;
                        mediaX = 0.5;
                        mediaW = 9;
                    }

                    // Calculate max dimensions
                    const availableH = 5.2 - imgY;
                    imgH = Math.min(imgH, availableH);

                    targetSlide.addImage({
                        data: `image/${diag.type === 'excalidraw' ? 'svg+xml' : 'png'};base64,${base64Data}`,
                        x: mediaX,
                        y: imgY,
                        w: mediaW,
                        h: imgH,
                        sizing: { type: 'contain', w: mediaW, h: imgH }
                    });

                    mediaY = imgY + imgH + 0.2;
                    if (layoutMode !== "two-column") currentY = mediaY;
                }
            }
        }
    }

    const outputDir = path.join(__dirname, '..', 'output');
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const safeTitle = (title || "Presentation").replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `${safeTitle}_${timestamp}.pptx`;
    const filepath = path.join(outputDir, filename);

    await pres.writeFile({ fileName: filepath });
    return filepath;
}

module.exports = { generatePptx };
