const { generateDocument } = require('./index');

const sampleExcel = {
    title: "Laporan Keuangan Q3 2026",
    chapters: [
        {
            title: "Ringkasan Eksekutif",
            paragraphs: [
                "Laporan ini menjabarkan performa finansial Myst-ADL sepanjang kuartal ketiga tahun 2026.",
                "Semua angka sudah diaudit secara internal."
            ]
        },
        {
            title: "Tabel Laba Rugi",
            tables: [
                {
                    headers: ["Bulan", "Revenue (Rp)", "Growth (%)", "Cost (Rp)", "Tahun"],
                    rows: [
                        ["Juli", 15000000, 0.05, 5000000, "2026"],
                        ["Agustus", 17500000.5, 0.12, 5500000, "2026"],
                        ["September", 21000000, 0.2, 5900000, "2026"],
                        ["Oktober", 0, 0, 0, "2026"]
                    ]
                }
            ]
        },
        {
            title: "Analisis Kelayakan Bisnis",
            tables: [
                {
                    headers: ["Proyek", "Multiple P/E", "Skor Tertimbang"],
                    rows: [
                        ["Alpha", 15.5, 8.2],
                        ["Beta", 22.0, 9.1],
                        ["Gamma", 8.4, 6.7]
                    ]
                }
            ]
        }
    ]
};

generateDocument('xlsx', sampleExcel).then(res => {
    console.log('\n--- SUCCESS ---');
    console.log('File Excel berhasil dibuat secara otomatis di:', res);
}).catch(err => console.error(err));
