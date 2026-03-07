const { generateDocument } = require('./index');

const sampleContent = {
    title: "Materi Desain Framework",
    chapters: [
        {
            title: "Pengantar (Standard Layout)",
            paragraphs: [
                "Slide ini menggunakan layout standard layaknya daftar biasa.",
                "Sangat cocok untuk paragraf perpanjangan atau introduksi materi awal.",
                "Tidak ada layout spesifik yang dipanggil."
            ]
        },
        {
            title: "Nilai Inti (Grid Layout)",
            layout: "grid",
            paragraphs: [
                "Kecepatan: Framework kami didesain agar sangat cepat untuk dieksekusi dari baris pertama.",
                "Keamanan: Perlindungan CSRF, XSS, dan SQL Injection sudah ditangani otomatis oleh sistem.",
                "Ekosistem: Dukungan library pihak ketiga dan package manager yang sangat kaya.",
                "Skalabilitas: Mudah di-deploy ke serverless infrastructure maupun VPS biasa tanpa konfigurasi pelik."
            ]
        },
        {
            title: "Proses Alur (Two-Column Layout)",
            layout: "two-column",
            paragraphs: [
                "Dengan layout Two-Column, Anda bisa menjelaskan langkah-langkah di sebelah kiri, sementara visualisasinya ada di sebelah kanan.",
                "1. User mengirimkan Request HTTP.",
                "2. Middleware menyaring Authentication Token.",
                "3. Controller bereaksi terhadap Route yang valid.",
                "4. View mengembalikan response HTML kepada browser."
            ],
            diagrams: [
                {
                    type: "mermaid",
                    code: `
                    graph TD
                        A[Request] --> B{Auth Middleware}
                        B -->|Valid| C[Controller]
                        B -->|Invalid| D[401 Error]
                        C --> E[Response]
                    `
                }
            ]
        },
        {
            title: "Arsitektur Distribusi (Two-Column + Chart)",
            layout: "two-column",
            paragraphs: [
                "Pola ini juga sangat cocok untuk menampilkan metrik analitik penting di layar tanpa membuang banyak *whitespace* di sisi kiri.",
                "Visual ini dibuat menggunakan Native PPTX Chart."
            ],
            charts: [
                {
                    type: "pie",
                    data: [
                        { name: "Server Requests", labels: ["App A", "App B", "App C"], values: [450, 200, 350] }
                    ]
                }
            ]
        }
    ]
};

generateDocument('pptx', sampleContent).then(res => {
    console.log('\n--- SUCCESS ---');
    console.log('Presentasi Desain Advanced berhasil dibuat di:', res);
}).catch(err => console.error(err));
