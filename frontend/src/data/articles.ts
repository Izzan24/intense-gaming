export interface Article {
  id?: string | number;
  slug: string;
  category: "GAMING" | "TECH" | "COMICS" | "ANIME" | "DEALS" | string;
  title: string;
  excerpt: string;
  author: string;
  authorRole: string;
  publishedAt: string;
  publishedAtIso?: string;
  readTime: string;
  image: string;
  editorScore?: number;
  communityScore: number;
  communityVotes: number;
  isHero?: boolean;
  tags: string[];
  contentHtml: string;
  content?: { type: "p" | "h2" | "quote"; text: string }[];
  views?: number;
}

export const articles: Article[] = [
  {
    id: 1,
    slug: "gta-vi-rilis-trailer-baru-vice-city",
    category: "GAMING",
    title: "GTA VI Rilis Trailer Baru: Peta Vice City Terkonfirmasi Dua Kali Lebih Luas",
    excerpt:
      "Rockstar Games memamerkan detail grafis generasi terbaru beserta mekanik cuaca dinamis yang memengaruhi gameplay secara real-time.",
    author: "Redaksi Intense",
    authorRole: "Senior Gaming Editor",
    publishedAt: "12 Desember 2026",
    publishedAtIso: "2026-12-12T14:00:00Z",
    readTime: "4 mnt baca",
    image:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
    editorScore: 9.5,
    communityScore: 9.4,
    communityVotes: 128,
    isHero: true,
    tags: ["GTA VI", "Rockstar Games", "PS5", "Open World"],
    contentHtml: `<p>Rockstar Games akhirnya melepas cuplikan terbaru Grand Theft Auto VI yang langsung memecahkan rekor penayangan dalam hitungan jam. Cuplikan berdurasi dua setengah menit tersebut memperlihatkan skala negara bagian Leonida dengan pusat kota Vice City yang jauh lebih padat.</p>
<h2>Sistem Cuaca Dinamis &amp; Interaksi NPC Generasi Baru</h2>
<p>Berbeda dari seri pendahulunya, badai tropis dan genangan air kini memengaruhi traksi kendaraan secara langsung. Kepadatan kerumunan di area pantai maupun klub malam juga tampak merespons tindakan pemain dengan animasi unik.</p>
<blockquote>Setiap distrik di Leonida dirancang memiliki ekosistem aktivitas dan rutinitas warga yang berjalan mandiri tanpa menunggu kehadiran pemain.</blockquote>
<p>Hingga saat ini, Rockstar masih menjadwalkan perilisan perdana untuk konsol generasi terkini sebelum menyusul ke platform PC.</p>`,
  },
  {
    id: 2,
    slug: "review-elden-ring-shadow-of-the-erdtree",
    category: "GAMING",
    title: "Review Elden Ring: Shadow of the Erdtree — Standar Baru Ekspansi Action RPG",
    excerpt:
      "Tingkat kesulitan menantang berpadu dengan desain dunia vertikal yang penuh rahasia.",
    author: "Izzan",
    authorRole: "Lead Reviewer",
    publishedAt: "12 Desember 2026",
    publishedAtIso: "2026-12-12T10:30:00Z",
    readTime: "6 mnt baca",
    image:
      "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1000&q=80",
    editorScore: 9.5,
    communityScore: 9.2,
    communityVotes: 214,
    isHero: true,
    tags: ["Review", "Elden Ring", "FromSoftware", "RPG", "PS5"],
    contentHtml: `<p>FromSoftware kembali membuktikan kepiawaiannya meracik ekspansi berskala masif. Realm of Shadow bukan sekadar peta tambahan, melainkan dunia baru dengan struktur vertikal yang saling terhubung secara mengejutkan.</p>
<h2>Sistem Progresi Scadutree yang Memaksa Eksplorasi</h2>
<p>Level karakter tinggi dari game utama tidak serta-merta membuat perjalanan terasa mudah. Pemain didorong mengumpulkan Scadutree Fragments untuk menyeimbangkan daya serang dan pertahanan menghadapi bos-bos baru yang agresif.</p>
<div data-spoiler="true"><p><strong>Spoiler Bos Akhir:</strong> Di puncak Menara Enir-Ilim, pemain akan berhadapan langsung dengan Promised Consort Radahn yang dibangkitkan Miquella melalui tubuh Mohg dalam dua fase pertarungan brutal dengan serangan cahaya area luas.</p></div>
<blockquote>Shadow of the Erdtree terasa seperti sekuel penuh yang dikemas menjadi ekspansi—padat, brutal, dan memuaskan untuk ditaklukkan.</blockquote>
<p>Bagi penggemar RPG aksi menantang, ekspansi ini menawarkan lebih dari 40 jam konten berkualitas tinggi dengan rahasia di hampir setiap sudut jurang.</p>`,
  },
  {
    id: 3,
    slug: "benchmark-gpu-generasi-baru-ray-tracing",
    category: "TECH",
    title: "Benchmark GPU Generasi Baru: Performa Ray Tracing Melonjak 45%",
    excerpt:
      "Pengujian sintetis dan game AAA resolusi 4K menunjukkan efisiensi daya baru yang jauh lebih dingin dibanding seri sebelumnya.",
    author: "Izzan",
    authorRole: "Tech & Hardware Reviewer",
    publishedAt: "12 Desember 2026",
    publishedAtIso: "2026-12-12T08:00:00Z",
    readTime: "3 mnt baca",
    image:
      "https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=800&q=80",
    editorScore: 8.9,
    communityScore: 8.6,
    communityVotes: 64,
    isHero: true,
    tags: ["GPU", "Hardware", "PC Gaming", "Ray Tracing", "Review"],
    contentHtml: `<p>Arsitektur kartu grafis generasi terbaru membawa lompatan signifikan pada pemrosesan pencahayaan real-time tanpa membebani konsumsi daya listrik secara berlebihan.</p>
<h2>Hasil Uji Frame Rate di Resolusi 4K Native</h2>
<p>Dalam pengujian pada judul berat seperti Cyberpunk 2077 dengan pengaturan Path Tracing aktif, peningkatan frame rate tercatat stabil di kisaran 42% hingga 45% dibanding generasi sebelumnya.</p>
<p>Selain performa mentah, sistem pendingin ruang uap terbaru mampu menjaga suhu di bawah 66 derajat Celsius saat beban penuh selama tiga jam pengujian.</p>`,
  },
  {
    id: 4,
    slug: "jadwal-tayang-anime-musim-dingin",
    category: "ANIME",
    title: "Jadwal Tayang Anime Musim Dingin Paling Dinanti Tahun Ini",
    excerpt:
      "Deretan sekuel populer hingga adaptasi manga aksi terbaru siap mendominasi daftar tontonan akhir pekan.",
    author: "Redaksi Intense",
    authorRole: "Anime & Pop-Culture Desk",
    publishedAt: "11 Desember 2026",
    publishedAtIso: "2026-12-11T16:00:00Z",
    readTime: "5 mnt baca",
    image:
      "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80",
    communityScore: 9.0,
    communityVotes: 95,
    isHero: false,
    tags: ["Anime", "Winter Season", "Rekomendasi"],
    contentHtml: `<p>Musim penayangan baru kembali menghadirkan persaingan ketat antar studio animasi papan atas. Beberapa judul aksi fantasi dan sci-fi telah mengonfirmasi penayangan serentak secara global.</p>
<h2>Judul Unggulan yang Wajib Masuk Watchlist</h2>
<p>Pastikan menandai jadwal rilis mingguan agar tidak ketinggalan episode perdana yang umumnya berdurasi spesial 45 menit.</p>
<p>Beberapa studio juga merilis versi simulcast subtitle Bahasa Indonesia kurang dari dua jam setelah penayangan perdana di Jepang.</p>`,
  },
  {
    id: 5,
    slug: "alur-cerita-secret-wars-komik-marvel",
    category: "COMICS",
    title: "Alur Cerita Secret Wars di Komik Marvel: Apa Saja yang Perlu Kamu Ketahui?",
    excerpt:
      "Panduan lengkap membaca runtutan peristiwa tabrakan multiverse sebelum adaptasi layar lebar.",
    author: "Redaksi Intense",
    authorRole: "Comics & Lore Writer",
    publishedAt: "12 Desember 2026",
    publishedAtIso: "2026-12-12T07:00:00Z",
    readTime: "4 mnt baca",
    image:
      "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=1000&q=80",
    communityScore: 8.8,
    communityVotes: 51,
    isHero: false,
    tags: ["Marvel", "Comics", "Secret Wars", "Multiverse"],
    contentHtml: `<p>Peristiwa Incursion yang menghancurkan realitas paralel menjadi fondasi utama dari kisah Secret Wars karya Jonathan Hickman. Memahami konflik antara kelompok Illuminati dan Cabal akan membantu pembaca mengikuti alur besarnya.</p>
<h2>Urutan Bacaan Esensial</h2>
<p>Mulailah dari seri New Avengers (2013) beriringan dengan Avengers (2012) sebelum masuk ke seri utama Secret Wars #1 hingga #9.</p>
<div data-spoiler="true"><p><strong>Spoiler Ending Komik:</strong> Doctor Doom menyerap kekuatan Molecule Man dan para Beyonders untuk membentuk Battleworld sebagai God Emperor Doom, sebelum akhirnya Reed Richards dan Franklin memulihkan seluruh Multiverse Marvel.</p></div>
<p>Kisah ini menjadi referensi terkuat bagi masa depan saga sinematik superhero dalam beberapa tahun mendatang.</p>`,
  },
  {
    id: 6,
    slug: "tips-merakit-pc-gaming-15-jutaan",
    category: "TECH",
    title: "Tips Merakit PC Gaming 15 Jutaan Terbaik untuk Resolusi 1440p",
    excerpt:
      "Kombinasi prosesor dan kartu grafis paling efisien tanpa bottleneck untuk game AAA.",
    author: "Izzan",
    authorRole: "Tech & Hardware Reviewer",
    publishedAt: "12 Desember 2026",
    publishedAtIso: "2026-12-12T05:00:00Z",
    readTime: "5 mnt baca",
    image:
      "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=80",
    editorScore: 8.7,
    communityScore: 9.0,
    communityVotes: 83,
    isHero: false,
    tags: ["Rakit PC", "Hardware", "1440p", "PC Gaming", "Panduan"],
    contentHtml: `<p>Dengan anggaran 15 jutaan, fokus utama pembagian bujet sebaiknya dialokasikan sekitar 45% pada kartu grafis agar mampu melibas game modern di resolusi 1440p secara mulus.</p>
<h2>Prioritaskan PSU Berkualitas dan Airflow Casing</h2>
<p>Jangan memangkas anggaran pada Power Supply (PSU) bersertifikasi 80+ Bronze/Gold serta casing dengan panel depan mesh untuk menjaga suhu komponen tetap stabil saat sesi bermain panjang.</p>
<p>Dengan kombinasi RAM DDR5 32GB dan NVMe Gen 4 1TB, rakitan ini siap dipakai bertahun-tahun untuk bermain sekaligus produktivitas konten.</p>`,
  },
];
