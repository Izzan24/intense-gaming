export interface Article {
  slug: string;
  category: "GAMING" | "TECH" | "COMICS" | "ANIME";
  title: string;
  excerpt: string;
  author: string;
  authorRole: string;
  publishedAt: string;
  readTime: string;
  image: string;
  editorScore?: number;
  communityScore: number;
  communityVotes: number;
  tags: string[];
  content: { type: "p" | "h2" | "quote"; text: string }[];
}

export const articles: Article[] = [
  {
    slug: "gta-vi-rilis-trailer-baru-vice-city",
    category: "GAMING",
    title: "GTA VI Rilis Trailer Baru: Peta Vice City Terkonfirmasi Dua Kali Lebih Luas",
    excerpt:
      "Rockstar Games memamerkan detail grafis generasi terbaru beserta mekanik cuaca dinamis yang memengaruhi gameplay secara real-time.",
    author: "Redaksi Intense",
    authorRole: "Senior Gaming Editor",
    publishedAt: "12 Desember 2026",
    readTime: "4 mnt baca",
    image:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
    communityScore: 9.4,
    communityVotes: 128,
    tags: ["GTA VI", "Rockstar Games", "PS5", "Open World"],
    content: [
      {
        type: "p",
        text: "Rockstar Games akhirnya melepas cuplikan terbaru Grand Theft Auto VI yang langsung memecahkan rekor penayangan dalam hitungan jam. Cuplikan berdurasi dua setengah menit tersebut memperlihatkan skala negara bagian Leonida dengan pusat kota Vice City yang jauh lebih padat.",
      },
      {
        type: "h2",
        text: "Sistem Cuaca Dinamis & Interaksi NPC Generasi Baru",
      },
      {
        type: "p",
        text: "Berbeda dari seri pendahulunya, badai tropis dan genangan air kini memengaruhi traksi kendaraan secara langsung. Kepadatan kerumunan di area pantai maupun klub malam juga tampak merespons tindakan pemain dengan animasi unik.",
      },
      {
        type: "quote",
        text: "Setiap distrik di Leonida dirancang memiliki ekosistem aktivitas dan rutinitas warga yang berjalan mandiri tanpa menunggu kehadiran pemain.",
      },
      {
        type: "p",
        text: "Hingga saat ini, Rockstar masih menjadwalkan perilisan perdana untuk konsol generasi terkini sebelum menyusul ke platform PC.",
      },
    ],
  },
  {
    slug: "benchmark-gpu-generasi-baru-ray-tracing",
    category: "TECH",
    title: "Benchmark GPU Generasi Baru: Performa Ray Tracing Melonjak 45%",
    excerpt:
      "Pengujian sintetis dan game AAA resolusi 4K menunjukkan efisiensi daya baru yang jauh lebih dingin dibanding seri sebelumnya.",
    author: "Izzan",
    authorRole: "Tech & Hardware Reviewer",
    publishedAt: "12 Desember 2026",
    readTime: "3 mnt baca",
    image:
      "https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=800&q=80",
    editorScore: 8.9,
    communityScore: 8.6,
    communityVotes: 64,
    tags: ["GPU", "Hardware", "PC Gaming", "Ray Tracing"],
    content: [
      {
        type: "p",
        text: "Arsitektur kartu grafis generasi terbaru membawa lompatan signifikan pada pemrosesan pencahayaan real-time tanpa membebani konsumsi daya listrik secara berlebihan.",
      },
      {
        type: "h2",
        text: "Hasil Uji Frame Rate di Resolusi 4K Native",
      },
      {
        type: "p",
        text: "Dalam pengujian pada judul berat seperti Cyberpunk 2077 dengan pengaturan Path Tracing aktif, peningkatan frame rate tercatat stabil di kisaran 42% hingga 45% dibanding generasi sebelumnya.",
      },
    ],
  },
  {
    slug: "jadwal-tayang-anime-musim-dingin",
    category: "ANIME",
    title: "Jadwal Tayang Anime Musim Dingin Paling Dinanti Tahun Ini",
    excerpt:
      "Deretan sekuel populer hingga adaptasi manga aksi terbaru siap mendominasi daftar tontonan akhir pekan.",
    author: "Redaksi Intense",
    authorRole: "Anime & Pop-Culture Desk",
    publishedAt: "11 Desember 2026",
    readTime: "5 mnt baca",
    image:
      "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80",
    communityScore: 9.0,
    communityVotes: 95,
    tags: ["Anime", "Winter Season", "Rekomendasi"],
    content: [
      {
        type: "p",
        text: "Musim penayangan baru kembali menghadirkan persaingan ketat antar studio animasi papan atas. Beberapa judul aksi fantasi dan sci-fi telah mengonfirmasi penayangan serentak secara global.",
      },
      {
        type: "h2",
        text: "Judul Unggulan yang Wajib Masuk Watchlist",
      },
      {
        type: "p",
        text: "Pastikan menandai jadwal rilis mingguan agar tidak ketinggalan episode perdana yang umumnya berdurasi spesial 45 menit.",
      },
    ],
  },
  {
    slug: "review-elden-ring-shadow-of-the-erdtree",
    category: "GAMING",
    title: "Review Elden Ring: Shadow of the Erdtree — Standar Baru Ekspansi Action RPG",
    excerpt:
      "Tingkat kesulitan menantang berpadu dengan desain dunia vertikal yang penuh rahasia.",
    author: "Izzan",
    authorRole: "Lead Reviewer",
    publishedAt: "12 Desember 2026",
    readTime: "6 mnt baca",
    image:
      "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1000&q=80",
    editorScore: 9.5,
    communityScore: 9.2,
    communityVotes: 214,
    tags: ["Review", "Elden Ring", "FromSoftware", "RPG"],
    content: [
      {
        type: "p",
        text: "FromSoftware kembali membuktikan kepiawaiannya meracik ekspansi berskala masif. Realm of Shadow bukan sekadar peta tambahan, melainkan dunia baru dengan struktur vertikal yang saling terhubung secara mengejutkan.",
      },
      {
        type: "h2",
        text: "Sistem Progresi Scadutree yang Memaksa Eksplorasi",
      },
      {
        type: "p",
        text: "Level karakter tinggi dari game utama tidak serta-merta membuat perjalanan terasa mudah. Pemain didorong mengumpulkan Scadutree Fragments untuk menyeimbangkan daya serang dan pertahanan menghadapi bos-bos baru yang agresif.",
      },
      {
        type: "quote",
        text: "Shadow of the Erdtree terasa seperti sekuel penuh yang dikemas menjadi ekspansi—padat, brutal, dan memuaskan untuk ditaklukkan.",
      },
    ],
  },
  {
    slug: "alur-cerita-secret-wars-komik-marvel",
    category: "COMICS",
    title: "Alur Cerita Secret Wars di Komik Marvel: Apa Saja yang Perlu Kamu Ketahui?",
    excerpt:
      "Panduan lengkap membaca runtutan peristiwa tabrakan multiverse sebelum adaptasi layar lebar.",
    author: "Redaksi Intense",
    authorRole: "Comics & Lore Writer",
    publishedAt: "12 Desember 2026",
    readTime: "4 mnt baca",
    image:
      "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=1000&q=80",
    communityScore: 8.8,
    communityVotes: 51,
    tags: ["Marvel", "Comics", "Secret Wars", "Multiverse"],
    content: [
      {
        type: "p",
        text: "Peristiwa Incursion yang menghancurkan realitas paralel menjadi fondasi utama dari kisah Secret Wars karya Jonathan Hickman. Memahami konflik antara kelompok Illuminati dan Cabal akan membantu pembaca mengikuti alur besarnya.",
      },
      {
        type: "h2",
        text: "Urutan Bacaan Esensial",
      },
      {
        type: "p",
        text: "Mulailah dari seri New Avengers (2013) beriringan dengan Avengers (2012) sebelum masuk ke seri utama Secret Wars #1 hingga #9.",
      },
    ],
  },
  {
    slug: "tips-merakit-pc-gaming-15-jutaan",
    category: "TECH",
    title: "Tips Merakit PC Gaming 15 Jutaan Terbaik untuk Resolusi 1440p",
    excerpt:
      "Kombinasi prosesor dan kartu grafis paling efisien tanpa bottleneck untuk game AAA.",
    author: "Izzan",
    authorRole: "Tech & Hardware Reviewer",
    publishedAt: "12 Desember 2026",
    readTime: "5 mnt baca",
    image:
      "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=80",
    editorScore: 8.7,
    communityScore: 9.0,
    communityVotes: 83,
    tags: ["Rakit PC", "Hardware", "1440p", "Panduan"],
    content: [
      {
        type: "p",
        text: "Dengan anggaran 15 jutaan, fokus utama pembagian bujet sebaiknya dialokasikan sekitar 45% pada kartu grafis agar mampu melibas game modern di resolusi 1440p secara mulus.",
      },
      {
        type: "h2",
        text: "Prioritaskan PSU Berkualitas dan Airflow Casing",
      },
      {
        type: "p",
        text: "Jangan memangkas anggaran pada Power Supply (PSU) bersertifikasi 80+ Bronze/Gold serta casing dengan panel depan mesh untuk menjaga suhu komponen tetap stabil saat sesi bermain panjang.",
      },
    ],
  },
];
