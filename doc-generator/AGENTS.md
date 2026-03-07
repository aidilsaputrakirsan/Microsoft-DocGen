# MSDocGen - AI Agent Instructions

## Overview
MSDocGen is an AI-powered document generator system. When a user prompts you to generate a document, you must follow the workflow described here. The application supports four formats: DOCX, PDF, XLSX, and PPTX.

## Agent Strategy
1. **Detect Format:** Analyze the user's prompt to identify the desired output format (DOCX, PDF, XLSX, PPTX). If no format is explicitly requested, default to DOCX or ask the user to specify.
2. **Generate Structured Content:** Do NOT call the document generators with raw strings. Instead, pre-generate the entire content as a structured JSON object (see the schema below).
3. **Invoke Skill:** After building the structured JSON content, invoke the corresponding formatting skill from the application (e.g., `generateDocument('docx', content)`).
4. **Return Path:** Notify the user where the file was saved based on the generated timestamped file path.

## Content JSON Schema
Always structure the document content in the following standard JSON format before passing it to the skills:

```json
{
  "title": "Document Title Here",
  "chapters": [
    {
      "title": "Chapter or Section Title",
      "paragraphs": [
        "First paragraph of text.",
        "Second paragraph of text."
      ],
      "diagrams": [
        {
          "type": "mermaid", 
          "code": "graph TD; A-->B; A-->C; B-->D; C-->D;"
        },
        {
          "type": "plantuml", 
          "code": "@startuml\nAlice -> Bob: msg\n@enduml"
        }
      ],
      "tables": [
        {
          "headers": ["Column 1", "Column 2"],
          "rows": [
            ["Row 1 - Col 1", "Row 1 - Col 2"],
            ["Row 2 - Col 1", "Row 2 - Col 2"]
          ]
        }
      ]
    }
  ]
}
```

### Formatting Rules
### Formatting Rules
- **Text:** Do not use rich formatting like Markdown bold or italics inside the paragraphs unless the specific skill supports it. Keep it plain text.
- **Lists (DOCX & PDF):** Always use plain strings starting with `- ` or `* ` for bullets, and `1. ` for numbers. Ensure they are placed inside the `paragraphs` array. The generator will automatically parse them into native Word/PDF lists with proper hanging indents. Never use raw unicode bullet characters (`•`).
- **Diagrams:** Use the `diagrams` array to provide valid string code and its `type`. The engine bridges to Kroki API.
  - **CRITICAL RESTRICTION FOR DOCX & PPTX:** The document generators embedded in this project fetch images as **`png` buffers**. You **MUST ONLY CHOOSE** diagram engines that officially support PNG output.
  - **✅ PERMITTED ENGINES (Supporting PNG):** `blockdiag`, `seqdiag`, `actdiag`, `nwdiag`, `packetdiag`, `rackdiag`, `c4plantuml`, `ditaa` (great for hand-drawn/ASCII style), `erd`, `graphviz`, `mermaid`, `plantuml`, `structurizr`, `tikz`, `umlet`, `vega`, `vega-lite`, `wireviz`.
  - **❌ FORBIDDEN ENGINES (SVG Only, will cause corrupted doc/slides):** `bpmn`, `bytefield`, `d2`, `dbml`, `excalidraw`, `nomnoml`, `pikchr`, `svgbob`, `symbolator`, `wavedrom`.
- **Word (DOCX):** Documents are automatically generated in **A4 Size** with 1-inch margins. Tables are explicitly built dynamically using `DXA` widths to guarantee compatibility across Microsoft Word and Google Docs. The font is standardized to Arial/Calibri.
- **Powerpoint (PPTX):** Chapters correspond to slides. Paragraphs will automatically be mapped to native bullet points. Tables and **Diagrams** (PNG-only) will be automatically rendered on the slide. 
  - **Dynamic Backgrounds**: You can set a `"theme"` property at the root JSON level (`"professional"`, `"creative"`, `"elegant"`, or `"network"`) to automatically generate stunning geometric SVG backgrounds for the presentation instead of plain white. `"network"` generates an abstract interconnected nodes mesh perfect for technology topics.
  - **Dynamic Layouts**: You can set `"layout": "grid"` in a chapter to turn paragraphs into multi-column rounded shadow cards with icons (best for short lists of values/features). Use `"layout": "two-column"` to split the slide, putting text on the left and a chart/diagram on the right (best for process flows or metric overviews).
  - **Native Charts**: You can now inject native PPTX charts using the `charts` array. Supported types: `bar`, `pie`, `line`. Example: `"charts": [{ "type": "bar", "data": [{ "name": "Series 1", "labels": ["Q1", "Q2"], "values": [10, 20] }] }]` 
- **Excel (XLSX):** Chapters will be grouped by titles and rows. The tables are simply injected below paragraphs.
  - **Numeric Data Rules**: Provide pure numeric values (e.g., `15000000`, not `"15,000,000"`) for financial/numerical figures so the engine can format them professionally using Excel formats. Do not manually pre-format numbers as money/strings. Use clear headers like `"Revenue ($)"` or `"Margin (%)"` so the generator automatically detects the ideal format mask.
- **PDF:** Standard document flow with injected images if flowcharts/diagrams exist.
