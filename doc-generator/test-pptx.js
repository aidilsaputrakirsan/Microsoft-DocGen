const { generateDocument } = require('./index');

const sampleContent = {
    title: "Project Progress Report",
    chapters: [
        {
            title: "Project Overview",
            paragraphs: [
                "This presentation uses the modern 'Midnight Executive' design pattern.",
                "Bullet points are natively parsed as text arrays instead of fake unicode symbols.",
                "- Sub-item requirement 1",
                "- Sub-item requirement 2",
                "As requested by the user, we also added Native PPTX Charts support!"
            ],
            tables: [
                {
                    headers: ["Task", "Status", "Owner"],
                    rows: [
                        ["Design UI", "Completed", "Alice"],
                        ["Build API", "In Progress", "Bob"],
                        ["Testing", "Pending", "Charlie"]
                    ]
                }
            ]
        },
        {
            title: "Performance Metrics",
            paragraphs: ["Below is a randomly generated performance Native Bar Chart to demonstrate the new capabilities without needing Kroki images."],
            charts: [
                {
                    type: "bar",
                    data: [
                        { name: "Server A", labels: ["Jan", "Feb", "Mar"], values: [450, 520, 600] },
                        { name: "Server B", labels: ["Jan", "Feb", "Mar"], values: [320, 390, 410] }
                    ]
                }
            ]
        },
        {
            title: "System Architecture",
            diagrams: [
                {
                    type: "mermaid",
                    code: `
                    graph LR
                        User --> UI
                        UI --> Backend
                        Backend --> DB
                    `
                }
            ]
        }
    ]
};

generateDocument('pptx', sampleContent).then(res => {
    console.log('\n--- SUCCESS ---');
    console.log('Presentation created at:', res);
}).catch(err => console.error(err));
