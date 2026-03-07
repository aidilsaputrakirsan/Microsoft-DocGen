const { generateDocument } = require('./index');

const laravelContent = {
    title: "Pengenalan Laravel",
    chapters: [
        {
            title: "Apa Itu Laravel?",
            paragraphs: [
                "Laravel adalah framework aplikasi web berbasis PHP yang sumber terbuka (open-source) dan memiliki sintaks yang elegan serta ekspresif.",
                "Tujuan utama Laravel adalah membuat proses pengembangan web menjadi sangat menyenangkan dan produktif.",
                "- Mengadopsi arsitektur Model-View-Controller (MVC).",
                "- Dikembangkan oleh Taylor Otwell pada tahun 2011.",
                "- Saat ini menjadi salah satu framework PHP terpopuler di dunia."
            ]
        },
        {
            title: "Arsitektur MVC (Model-View-Controller)",
            paragraphs: [
                "Analogi: Anggap restoran. Model adalah bahan di dapur, View adalah hidangan jadi di meja tamu, dan Controller adalah Pelayan yang menjembatani pesanan pengunjung ke dapur.",
                "Pemisahan tiga logika ini menjaga agar kode sumber mudah dibaca, di-maintain, dan dapat diskalakan untuk aplikasi tingkat enterprise."
            ],
            diagrams: [
                {
                    type: "mermaid",
                    code: `
                    graph TD
                        User(User / Browser)
                        Controller[Controller]
                        Model[(Model / Database)]
                        View[View / UI]
                        
                        User -- "Request" --> Controller
                        Controller -- "Manipulasi Data" --> Model
                        Model -- "Return Data" --> Controller
                        Controller -- "Berikan Data" --> View
                        View -- "Tampilkan HTML" --> User
                    `
                }
            ]
        },
        {
            title: "Mengapa Memilih Laravel?",
            paragraphs: [
                "Laravel tidak hanya populer karena keindahannya, tetapi karena fitur bawaannya yang mengatasi masalah repetitif pada web-development modern: keamanan, otentikasi, dan routing.",
                "Beberapa fitur unggulan yang menjadi andalan developer:"
            ],
            tables: [
                {
                    headers: ["Fitur Unggulan", "Fungsi Utama"],
                    rows: [
                        ["Eloquent ORM", "Memanipulasi database menggunakan representasi Model Object ketimbang query SQL mentah."],
                        ["Artisan CLI", "Alat baris perintah bawaan untuk men-generate skeleton kode, menjalankan migrasi, dan testing."],
                        ["Blade Templating", "Engine template yang ringan namun sangat kuat, mendukung pewarisan (inheritance) dan komponen komponen UI."],
                        ["Middlewares", "Mekanisme simpel untuk menyaring HTTP request yang masuk (contoh: Pengecekan status Login)."]
                    ]
                }
            ]
        },
        {
            title: "Tren Kepopuleran Backend Framework",
            paragraphs: [
                "Berdasarkan survei tahunan terhadap ekosistem PHP, dominasi Laravel tidak tertandingi berkat dukungan komunitas yang masif, paket *first-party* (seperti Sail, Sanctum, Nova), dan kemudahan akses dokumentasinya yang sempurna."
            ],
            charts: [
                {
                    type: "pie",
                    data: [
                        { name: "Pangsa Pasar PHP Frameworks", labels: ["Laravel", "Symfony", "CodeIgniter", "Lainnya"], values: [65, 15, 10, 10] }
                    ]
                }
            ]
        },
        {
            title: "Kesimpulan & Tahap Selanjutnya",
            paragraphs: [
                "Laravel adalah investasi teknologi jangka panjang yang aman untuk industri maupun startup. Berikut langkah selanjutnya jika Anda ingin berfokus di ekosistem ini:",
                "1. Pelajari fundamental PHP & Konsep Dasar OOP (Object-Oriented Programming).",
                "2. Pahami konsep instalasi mandiri via `composer`.",
                "3. Kunjungi **Laracasts**: Platform edukasi video ala 'Netflix for Developers' yang didedikasikan khusus untuk belajar Laravel secara holistik dan terstruktur."
            ]
        }
    ]
};

// Insert new theme property to test dynamic background
laravelContent.theme = "network";

generateDocument('pptx', laravelContent).then(res => {
    console.log('\n--- SUCCESS ---');
    console.log('Presentasi Laravel berhasil dibuat di:', res);
}).catch(err => console.error(err));
