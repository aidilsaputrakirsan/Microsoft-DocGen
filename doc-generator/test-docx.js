const { generateDocument } = require('./index');

const sampleContent = {
    title: "Laporan Kegiatan SINTA Intel",
    chapters: [
        {
            title: "Pendahuluan",
            paragraphs: [
                "Aplikasi SINTA Intel dikembangkan untuk memberikan wawasan (insights) yang lebih mendalam mengenai data rekam jejak dosen, peneliti, dan institusi. Laporan ini merupakan penjabaran otomatis dari proses yang telah berjalan.",
                "Tujuan utama dari sistem ini meliputi:",
                "- Mempercepat proses pencarian data profil autor.",
                "- Mempermudah analisis sitasi Scopus dan Google Scholar.",
                "- Mengintegrasikan seluruh data kinerja dalam satu dasbor."
            ],
            diagrams: [
                {
                    type: "mermaid",
                    code: `
                    graph TD
                        A[Data SINTA] --> B(Proses Integrasi)
                        B --> C{Dashboard Analitik}
                        C -->|Tabel| D[Daftar Dosen]
                        C -->|Grafik| E[Perkembangan Sitasi]
                    `
                }
            ]
        },
        {
            title: "Rincian Output",
            paragraphs: [
                "Berdasarkan hasil pengumpulan data selama iterasi minggu lalu, berikut adalah rekam jejak distribusi kegiatan yang diimplementasikan pada platform SINTA Intel:",
                "1. Scraping data autor dari SINTA API.",
                "2. Transformasi relasi sitasi dan jaringan afiliasi penelitian.",
                "3. Visualisasi grafik analitik yang siap pakai."
            ],
            tables: [
                {
                    headers: ["Tahapan Kegiatan", "Durasi (Hari)", "Status Penyelesaian", "PIC Utama"],
                    rows: [
                        ["Perancangan Mockup", "3 Hari", "Selesai 100%", "Tim UI/UX"],
                        ["Integrasi API", "5 Hari", "Selesai 100%", "Backend Developer"],
                        ["Pengujian Dashboard", "2 Hari", "Selesai 80%", "QA Engineer"]
                    ]
                }
            ]
        },
        {
            title: "Rekomendasi",
            paragraphs: [
                "Berdasarkan matriks pengujian, platform ini sudah sangat siap untuk dirilis pada tahap Beta. Beberapa poin catatan yang perlu diselesaikan sebelum rilis publik:",
                "- Menyempurnakan fallback mekanisme saat SINTA API down.",
                "- Memperbaiki masalah pemotongan teks pada fitur cetak PDF.",
                "Dengan demikian, seluruh rangkaian aplikasi diharapkan dapat berjalan optimal mulai kuartal berikutnya."
            ]
        }
    ]
};

generateDocument('docx', sampleContent).then(res => {
    console.log('\n--- SUKSES ---');
    console.log('Laporan berhasil dibuat di:', res);
}).catch(err => console.error(err));
