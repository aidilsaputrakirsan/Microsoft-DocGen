# MSDocGen - Kumpulan Prompt Generator AI

Gunakan prompt-prompt di bawah ini pada AI Assistant (ChatGPT, Claude, Gemini, dll) atau New Chat di agen ini untuk secara otomatis men-generate dokumen berdesain profesional dengan konten yang kaya visual menggunakan sistem `doc-generator` kita. 

Anda dapat mengkombinasikan prompt ini dengan men-_drag-and-drop_ file materi (PDF, DOCX, TXT) ke dalam chat.

---

## 1. Prompt untuk Output Microsoft Word (DOCX)
**Tujuan:** Membuat dokumen laporan/materi formal yang kaya akan diagram, tabel, dan format tipografi terstandar tanpa teks yang bertele-tele.

**Copy Prompt Berikut:**
```text
Tolong bertindak sebagai Expert Document Generator. Buatkan saya dokumen berformat Microsoft Word (DOCX) menggunakan sistem Node.js `doc-generator` yang ada di workspace ini. 

Topik/Materi yang ingin dibahas: [MASUKKAN TOPIK ATAU RUJUK KE FILE LAMPIRAN ANDA]

Instruksi Pembuatan Konten:
1. Kurangi teks dan paragraf yang panjang/bertele-tele. Fokus pada poin-poin inti.
2. Gunakan list dengan awalan `- ` atau `1. ` di dalam teks array `paragraphs` Anda. Sistem DOCX kita akan otomatis mem-parsingnya menjadi Native Word Bullet/Numbering yang rapi.
3. Perbanyak visualisasi! Gunakan array `diagrams` secara maksimal pada JSON Anda untuk menyisipkan Flowchart, Sequence, Usecase, atau arsitektur sistem (gunakan engine Kroki API yang relevan seperti `mermaid`, `plantuml`, `graphviz`, dll).
4. Buatkan minimal 3 bab terstruktur yang logis. Setiap bab dianjurkan memiliki matriks perbandingan/kesimpulan dalam array `tables` JSON Anda agar DOCX memformatnya menjadi tabel resmi yang anti-pecah (menggunakan standard DXA doc-generator).
5. Pastikan `title` dokumen mencerminkan kesan profesional dan akademis.

Eksekusi kodenya secara otomatis dan beritahu saya jika file DOCX sudah tersedia di folder `output/`.
```

---

## 2. Prompt untuk Output Microsoft PowerPoint (PPTX)
**Tujuan:** Membuat slide presentasi interaktif, modern, point-by-point, dan rapi untuk rapat, kuliah, atau pitching.

**Copy Prompt Berikut:**
```text
Tolong bertindak sebagai Presentation Designer. Buatkan saya materi presentasi berformat PowerPoint (PPTX) menggunakan sistem Node.js `doc-generator` yang ada di workspace ini.

Topik/Materi presentasi: [MASUKKAN TOPIK ATAU RUJUK KE FILE LAMPIRAN ANDA]

Instruksi Pembuatan Konten:
1. Sesuaikan jumlah *slide* (object `chapters` pada JSON) dengan panjang materi yang saya minta. Tidak ada batasan baku, asalkan topik tertuang utuh.
2. Tambahkan properti `"theme"` di root JSON Anda dengan nilai `"professional"`, `"creative"`, `"elegant"`, atau `"network"` (abstrak titik-garis ala teknologi) agar PPTX di-render dengan latar belakang berkelas (bukan sekadar polos!).
3. Jangan gunakan slide peluru rata kiri semua—itu membosankan! Gunakan properti `"layout": "grid"` pada chapter JSON Anda untuk memecah daftar fitur/nilai menjadi kartu-kartu cantik berbayangan.
4. Gunakan `"layout": "two-column"` jika ingin menjelaskan proses, di mana teks berada di kiri dan diagram/grafik di kanan.
5. Strukturkan data ke dalam `tables` jika ada perbandingan teks/angka.
6. Tampilkan data statistik menggunakan Native PPTX Charts! Masukkan data ke dalam array `charts` (mendukung `bar`, `pie`, `line`) pada JSON.
7. WAJIB: Sertakan [Analogi Sederhana] pada materi teknis/sulit agar mudah dimengerti. Selain teks "Analogi: ...", Anda **WAJIB menunjang analogi tersebut dengan visualisasi diagram** (gunakan engine Kroki di bawah array `diagrams`).
8. PENTING: Untuk PPTX, Anda WAJIB menggunakan diagram Kroki yang didukung format PNG (`mermaid`, `ditaa`, `plantuml`, dll) sebagaimana tertulis di referensi `AGENTS.md`. Jangan gunakan format SVG-only seperti `excalidraw` karena dapat merusak file.
9. Pastikan memanggil `generateDocument('pptx', ...)` kita agar master template modern yang sudah dikonfigurasi otomatis terpakai.

Eksekusi langsung scriptnya dan kabari saya lokasi file presentasi PPTX tersebut.
```

---

## 3. Prompt untuk Output Microsoft Excel (XLSX)
**Tujuan:** Menghasilkan laporan tabular, rekap data, atau struktur matriks.

**Copy Prompt Berikut:**
```text
Tolong bertindak sebagai Data Analyst. Buatkan saya laporan tabular/worksheet berformat Microsoft Excel (XLSX) menggunakan sistem Node.js `doc-generator` yang ada di workspace ini.

Topik/Materi laporan: [MASUKKAN TOPIK ATAU DATA LAMPIRAN]

Instruksi Pembuatan Konten:
1. Ekstrak data dari materi saya dan susun sepenuhnya ke dalam array `tables` pada struktur JSON Anda. 
2. Hindari penggunaan paragraf panjang, fokuslah pada baris dan kolom. 
3. Berikan judul tabel (`headers`) yang sangat jelas dan mengandung simbol tipe data (misal: "Revenue (Rp)" atau "Growth (%)" atau "Multiple (x)").
4. PENTING: Untuk angka, masukkan nilai *raw number* (contoh: `15000000` atau `0.55`) BUKAN teks/string (`"15.000.000"`). Sistem cerdas kita akan mem-formatnya otomatis dengan lambang Rupiah/Dolar/Persen sesuai bunyi judul kolomnya!
5. Pisahkan set data yang berbeda menjadi *chapter* yang berbeda agar terbentuk jarak antar-tabel di Excel.

Eksekusi fungsi pembuat XLSX tersebut dan berikan saya path file hasilnya.
```

---

## 4. Prompt untuk Output Dokumen PDF
**Tujuan:** Menghitung dan menghasilkan dokumen final yang bersifat statis (tidak bisa diubah) untuk publikasi cepat.

**Copy Prompt Berikut:**
```text
Tolong bertindak sebagai Technical Writer. Buatkan saya dokumen statis berformat PDF menggunakan sistem Node.js `doc-generator` yang ada di workspace ini.

Topik/Materi publikasi: [MASUKKAN TOPIK ATAU RUJUK KE FILE LAMPIRAN]

Instruksi Pembuatan Konten:
1. Buat struktur narasi yang profesional untuk publikasi resmi (seperti Whitepaper atau Ringkasan Eksekutif).
2. Sertakan tabel data (`tables`) untuk meringkas angka, parameter, atau metrik yang ada dalam materi.
3. Susun ke dalam bab (`title`) dan paragraf (`paragraphs`) yang tata bahasanya sangat baku dan rapi.
4. Gunakan fungsi `generateDocument('pdf', ...)` yang memanggil PDFKit di sistem kita.

Beritahu saya lokasi PDF yang sudah siap dibaca.
```
