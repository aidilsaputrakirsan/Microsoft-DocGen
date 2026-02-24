const { generateDocument } = require('./index');

const content = {
    title: "Cloud Computing: Docker",
    chapters: [
        // === SLIDE 1: Apa itu Cloud Computing ===
        {
            title: "Apa itu Cloud Computing?",
            paragraphs: [
                "Layanan komputasi (server, storage, database, jaringan) yang diakses via internet.",
                "Pengguna tidak perlu memiliki infrastruktur fisik sendiri.",
                "Model bayar sesuai pemakaian (pay-as-you-go).",
                "Contoh penyedia: AWS, Google Cloud, Microsoft Azure.",
                "Analogi: Cloud Computing seperti listrik PLN — Anda pakai tanpa perlu bangun pembangkit sendiri."
            ],
            diagrams: [
                {
                    type: "mermaid",
                    code: "graph LR\n  U[Pengguna] -->|Internet| C[Cloud Provider]\n  C --> S[Server]\n  C --> D[Database]\n  C --> ST[Storage]\n  C --> N[Jaringan]\n  style C fill:#2563EB,color:#fff\n  style U fill:#0F172A,color:#fff"
                }
            ]
        },

        // === SLIDE 2: Model Layanan Cloud ===
        {
            title: "Model Layanan Cloud",
            paragraphs: [
                "IaaS — Infrastruktur (VM, jaringan) disewakan. Contoh: AWS EC2.",
                "PaaS — Platform siap pakai untuk develop & deploy aplikasi. Contoh: Heroku.",
                "SaaS — Aplikasi langsung digunakan pengguna akhir. Contoh: Gmail, Zoom."
            ],
            tables: [
                {
                    headers: ["Model", "Kelola Sendiri", "Dikelola Provider", "Contoh"],
                    rows: [
                        ["IaaS", "OS, App, Data", "Server, Storage, Jaringan", "AWS EC2, GCP Compute"],
                        ["PaaS", "App, Data", "OS, Runtime, Server", "Heroku, Google App Engine"],
                        ["SaaS", "Tidak ada", "Semuanya", "Gmail, Dropbox, Zoom"]
                    ]
                }
            ]
        },

        // === SLIDE 3: Apa itu Docker? ===
        {
            title: "Apa itu Docker?",
            paragraphs: [
                "Platform open-source untuk membuat, mengirim, dan menjalankan aplikasi dalam container.",
                "Container = unit ringan yang membungkus aplikasi + seluruh dependensinya.",
                "Menjamin: 'Works on my machine' → 'Works everywhere'.",
                "Didirikan oleh Solomon Hykes (2013), kini standar industri.",
                "Analogi: Docker seperti Koper Perjalanan — semua barang (aplikasi + library) dikemas rapi, tinggal bawa ke mana saja tanpa khawatir tertinggal."
            ],
            diagrams: [
                {
                    type: "mermaid",
                    code: "graph TB\n  subgraph Koper[Koper / Container]\n    A[Aplikasi]\n    L[Library]\n    C[Config]\n  end\n  Koper -->|Bawa ke| H1[Laptop Dev]\n  Koper -->|Bawa ke| H2[Server Staging]\n  Koper -->|Bawa ke| H3[Cloud Produksi]\n  style Koper fill:#2563EB,color:#fff\n  style H1 fill:#0F172A,color:#fff\n  style H2 fill:#0F172A,color:#fff\n  style H3 fill:#0F172A,color:#fff"
                }
            ]
        },

        // === SLIDE 4: VM vs Container ===
        {
            title: "Virtual Machine vs Container",
            paragraphs: [
                "VM menjalankan OS penuh di atas hypervisor — berat (GB) dan lambat boot.",
                "Container berbagi kernel Host OS — ringan (MB) dan boot dalam detik.",
                "Container lebih efisien untuk microservices dan CI/CD pipeline.",
                "Analogi: VM itu seperti menyewa Rumah lengkap (ada taman, garasi); Container seperti Kamar Kos — cukup ruang yang diperlukan saja."
            ],
            tables: [
                {
                    headers: ["Aspek", "Virtual Machine", "Container (Docker)"],
                    rows: [
                        ["Ukuran", "Besar (GB)", "Ringan (MB)"],
                        ["Boot Time", "Menit", "Detik"],
                        ["Isolasi", "Penuh (OS terpisah)", "Proses-level (shared kernel)"],
                        ["Overhead", "Tinggi", "Rendah"],
                        ["Portabilitas", "Terbatas", "Sangat tinggi"],
                        ["Use Case", "Legacy app, multi-OS", "Microservices, DevOps"]
                    ]
                }
            ],
            diagrams: [
                {
                    type: "mermaid",
                    code: "graph TB\n  subgraph VM[Virtual Machine]\n    direction TB\n    HW1[Hardware] --> HV[Hypervisor]\n    HV --> G1[Guest OS 1]\n    HV --> G2[Guest OS 2]\n    G1 --> A1[App A]\n    G2 --> A2[App B]\n  end\n  subgraph CT[Container]\n    direction TB\n    HW2[Hardware] --> HOS[Host OS]\n    HOS --> DE[Docker Engine]\n    DE --> C1[Container A]\n    DE --> C2[Container B]\n  end\n  style VM fill:#FEE2E2,color:#0F172A\n  style CT fill:#DCFCE7,color:#0F172A"
                }
            ]
        },

        // === SLIDE 5: Arsitektur Docker ===
        {
            title: "Arsitektur Docker",
            paragraphs: [
                "Docker Client — CLI tempat user mengetik perintah (docker run, build, pull).",
                "Docker Daemon — Proses background yang membangun, menjalankan, dan mengelola container.",
                "Docker Registry — Tempat menyimpan dan mendistribusikan image (Docker Hub).",
                "Ketiganya berkomunikasi lewat REST API."
            ],
            diagrams: [
                {
                    type: "mermaid",
                    code: "graph LR\n  CLI[Docker Client CLI] -->|REST API| D[Docker Daemon]\n  D -->|Pull Image| R[Docker Registry / Hub]\n  D -->|Buat & Jalankan| C1[Container 1]\n  D -->|Buat & Jalankan| C2[Container 2]\n  D -->|Buat & Jalankan| C3[Container 3]\n  style CLI fill:#0F172A,color:#fff\n  style D fill:#2563EB,color:#fff\n  style R fill:#7C3AED,color:#fff"
                }
            ]
        },

        // === SLIDE 6: Komponen Utama Docker ===
        {
            title: "Komponen Utama Docker",
            paragraphs: [
                "Image — Template read-only sebagai cetak biru container.",
                "Container — Instance berjalan dari sebuah image.",
                "Dockerfile — File script berisi instruksi untuk membangun image.",
                "Volume — Penyimpanan persisten di luar lifecycle container.",
                "Network — Jaringan virtual agar container dapat berkomunikasi."
            ],
            tables: [
                {
                    headers: ["Komponen", "Fungsi", "Perintah Utama"],
                    rows: [
                        ["Image", "Cetak biru container", "docker build, docker pull"],
                        ["Container", "Instance yang berjalan", "docker run, docker stop"],
                        ["Dockerfile", "Resep membuat image", "FROM, RUN, COPY, CMD"],
                        ["Volume", "Penyimpanan persisten", "docker volume create"],
                        ["Network", "Komunikasi antar container", "docker network create"]
                    ]
                }
            ]
        },

        // === SLIDE 7: Dockerfile Dasar ===
        {
            title: "Memahami Dockerfile",
            paragraphs: [
                "FROM — Menentukan base image (contoh: node:18-alpine).",
                "WORKDIR — Set direktori kerja di dalam container.",
                "COPY — Menyalin file dari host ke container.",
                "RUN — Menjalankan perintah saat build (install dependency).",
                "EXPOSE — Mendeklarasikan port yang digunakan.",
                "CMD — Perintah default saat container berjalan.",
                "Analogi: Dockerfile itu seperti Resep Masakan — setiap instruksi adalah langkah memasak hingga jadi hidangan (image) siap saji."
            ],
            diagrams: [
                {
                    type: "mermaid",
                    code: "graph TD\n  F[FROM base image] --> W[WORKDIR /app]\n  W --> CP[COPY kode sumber]\n  CP --> R[RUN install dependency]\n  R --> E[EXPOSE port]\n  E --> CM[CMD jalankan aplikasi]\n  CM --> IM[IMAGE siap!]\n  style F fill:#2563EB,color:#fff\n  style IM fill:#16A34A,color:#fff"
                }
            ]
        },

        // === SLIDE 8: Perintah Docker Esensial ===
        {
            title: "Perintah Docker Esensial",
            paragraphs: [
                "Berikut perintah-perintah yang paling sering digunakan sehari-hari."
            ],
            tables: [
                {
                    headers: ["Perintah", "Fungsi"],
                    rows: [
                        ["docker pull <image>", "Unduh image dari registry"],
                        ["docker build -t <nama> .", "Bangun image dari Dockerfile"],
                        ["docker run -d -p 8080:80 <image>", "Jalankan container di background"],
                        ["docker ps", "Lihat container yang berjalan"],
                        ["docker stop <id>", "Hentikan container"],
                        ["docker rm <id>", "Hapus container"],
                        ["docker images", "Lihat daftar image lokal"],
                        ["docker logs <id>", "Lihat log container"],
                        ["docker exec -it <id> bash", "Masuk ke shell container"]
                    ]
                }
            ]
        },

        // === SLIDE 9: Docker Compose ===
        {
            title: "Docker Compose",
            paragraphs: [
                "Tool untuk mendefinisikan dan menjalankan multi-container sekaligus.",
                "Konfigurasi ditulis dalam file docker-compose.yml.",
                "Satu perintah 'docker compose up' menyalakan seluruh stack.",
                "Ideal untuk: web server + database + cache dalam satu proyek.",
                "Analogi: Docker Compose ibarat Konduktor Orkestra — mengarahkan semua 'musisi' (container) bermain harmonis bersama."
            ],
            diagrams: [
                {
                    type: "mermaid",
                    code: "graph TB\n  DC[docker-compose.yml] --> W[Web App :3000]\n  DC --> DB[PostgreSQL :5432]\n  DC --> RD[Redis Cache :6379]\n  W --> DB\n  W --> RD\n  style DC fill:#7C3AED,color:#fff\n  style W fill:#2563EB,color:#fff\n  style DB fill:#16A34A,color:#fff\n  style RD fill:#DC2626,color:#fff"
                }
            ]
        },

        // === SLIDE 10: Docker Networking ===
        {
            title: "Docker Networking",
            paragraphs: [
                "Bridge — Default. Container di host yang sama bisa saling terhubung.",
                "Host — Container pakai jaringan host langsung, tanpa isolasi.",
                "Overlay — Koneksi antar container di host berbeda (Docker Swarm).",
                "None — Container terisolasi total dari jaringan."
            ],
            tables: [
                {
                    headers: ["Tipe Network", "Deskripsi", "Use Case"],
                    rows: [
                        ["Bridge", "Jaringan internal host", "Default, dev lokal"],
                        ["Host", "Pakai network host", "Performa tinggi"],
                        ["Overlay", "Multi-host (Swarm/K8s)", "Cluster produksi"],
                        ["None", "Tanpa jaringan", "Security sandbox"]
                    ]
                }
            ]
        },

        // === SLIDE 11: Docker Volume & Data Persistence ===
        {
            title: "Docker Volume & Persistensi Data",
            paragraphs: [
                "Container bersifat ephemeral — data hilang saat container dihapus.",
                "Volume menyimpan data secara persisten di luar container.",
                "Bind Mount — Menghubungkan folder host langsung ke container.",
                "Named Volume — Dikelola Docker, lebih portable.",
                "Analogi: Volume seperti Hard Disk External — data aman meskipun laptop (container) diganti."
            ],
            diagrams: [
                {
                    type: "mermaid",
                    code: "graph LR\n  C1[Container A] -->|Mount| V[Docker Volume]\n  C2[Container B] -->|Mount| V\n  V -->|Persisten di| H[Host Filesystem]\n  style V fill:#2563EB,color:#fff\n  style H fill:#16A34A,color:#fff\n  style C1 fill:#0F172A,color:#fff\n  style C2 fill:#0F172A,color:#fff"
                }
            ]
        },

        // === SLIDE 12: Docker di CI/CD ===
        {
            title: "Docker dalam CI/CD Pipeline",
            paragraphs: [
                "CI/CD = Continuous Integration / Continuous Deployment.",
                "Docker memastikan environment build = environment production.",
                "Developer push kode → CI server build image → test → deploy otomatis.",
                "Tool populer: GitHub Actions, GitLab CI, Jenkins dengan Docker."
            ],
            diagrams: [
                {
                    type: "mermaid",
                    code: "graph LR\n  DEV[Developer Push] --> CI[CI Server]\n  CI --> BUILD[Docker Build]\n  BUILD --> TEST[Run Tests]\n  TEST --> REG[Push to Registry]\n  REG --> DEPLOY[Deploy to Cloud]\n  style DEV fill:#0F172A,color:#fff\n  style CI fill:#7C3AED,color:#fff\n  style BUILD fill:#2563EB,color:#fff\n  style TEST fill:#F59E0B,color:#fff\n  style REG fill:#16A34A,color:#fff\n  style DEPLOY fill:#DC2626,color:#fff"
                }
            ]
        },

        // === SLIDE 13: Orkestrasi Container ===
        {
            title: "Orkestrasi Container: Docker Swarm & Kubernetes",
            paragraphs: [
                "Orkestrasi = mengelola banyak container di banyak server secara otomatis.",
                "Docker Swarm — Orkestrasi bawaan Docker, mudah disetup.",
                "Kubernetes (K8s) — Standar industri, fitur lengkap, kompleks.",
                "Keduanya menangani: scaling, load balancing, self-healing, rolling update."
            ],
            tables: [
                {
                    headers: ["Aspek", "Docker Swarm", "Kubernetes"],
                    rows: [
                        ["Kompleksitas", "Rendah", "Tinggi"],
                        ["Setup", "Mudah (built-in)", "Perlu instalasi terpisah"],
                        ["Skalabilitas", "Menengah", "Sangat tinggi"],
                        ["Ekosistem", "Terbatas", "Sangat luas"],
                        ["Community", "Kecil", "Sangat besar"],
                        ["Best For", "Proyek kecil-menengah", "Enterprise, produksi besar"]
                    ]
                }
            ]
        },

        // === SLIDE 14: Best Practice Docker ===
        {
            title: "Best Practices Docker",
            paragraphs: [
                "Gunakan image resmi & ringan (alpine) sebagai base.",
                "Buat .dockerignore untuk mengecualikan file tidak perlu.",
                "Setiap container hanya menjalankan satu proses (single responsibility).",
                "Gunakan multi-stage build untuk memperkecil ukuran image.",
                "Jangan simpan secret/password langsung di Dockerfile.",
                "Tag image dengan versi spesifik, hindari 'latest' di production.",
                "Scan image secara rutin untuk vulnerability (Trivy, Snyk)."
            ]
        },

        // === SLIDE 15: Studi Kasus — Deploy Web App ===
        {
            title: "Studi Kasus: Deploy Web App dengan Docker",
            paragraphs: [
                "Skenario: Deploy aplikasi Node.js + MongoDB ke cloud.",
                "Langkah 1 — Tulis Dockerfile untuk aplikasi Node.js.",
                "Langkah 2 — Buat docker-compose.yml (web + mongo + volume).",
                "Langkah 3 — Build & run: docker compose up -d.",
                "Langkah 4 — Akses aplikasi di http://localhost:3000."
            ],
            diagrams: [
                {
                    type: "mermaid",
                    code: "graph TB\n  DC[docker-compose.yml] --> WEB[Node.js App :3000]\n  DC --> MG[MongoDB :27017]\n  DC --> VOL[Volume: mongo-data]\n  WEB -->|Koneksi| MG\n  MG -->|Simpan Data| VOL\n  USER[Browser User] -->|HTTP| WEB\n  style DC fill:#7C3AED,color:#fff\n  style WEB fill:#2563EB,color:#fff\n  style MG fill:#16A34A,color:#fff\n  style VOL fill:#F59E0B,color:#fff\n  style USER fill:#0F172A,color:#fff"
                }
            ]
        },

        // === SLIDE 16: Kesimpulan ===
        {
            title: "Kesimpulan",
            paragraphs: [
                "Docker merevolusi cara kita membangun, mengirim, dan menjalankan aplikasi.",
                "Container lebih ringan, cepat, dan portable dibanding VM tradisional.",
                "Dockerfile + Docker Compose = workflow pengembangan yang efisien.",
                "Penting di ekosistem Cloud Computing modern, DevOps, dan Microservices.",
                "Kuasai Docker = fondasi kuat menuju Kubernetes dan arsitektur cloud-native."
            ]
        },

        // === SLIDE 17: Referensi ===
        {
            title: "Referensi & Sumber Belajar",
            paragraphs: [
                "Dokumentasi Resmi Docker — https://docs.docker.com",
                "Docker Hub — https://hub.docker.com",
                "Play with Docker (Lab Gratis) — https://labs.play-with-docker.com",
                "Kubernetes Docs — https://kubernetes.io/docs",
                "Kroki Diagram Engine — https://kroki.io"
            ]
        }
    ]
};

(async () => {
    try {
        const resultPath = await generateDocument('pptx', content);
        console.log(`\n========================================`);
        console.log(`PRESENTASI BERHASIL DIBUAT!`);
        console.log(`Lokasi file: ${resultPath}`);
        console.log(`========================================\n`);
    } catch (err) {
        console.error('GAGAL membuat presentasi:', err);
        process.exit(1);
    }
})();
