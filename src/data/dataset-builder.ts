import type { Accreditation, SchoolLevel, SchoolSeed, SchoolStatus } from "@/types/school";

interface ProvinceLocationSeed {
  province: string;
  weight: number;
  cities: string[];
}

const INDONESIA_PROVINCES: ProvinceLocationSeed[] = [
  { province: "Jawa Barat", weight: 14, cities: ["Kota Bandung", "Kota Bekasi", "Kota Bogor", "Kota Depok", "Kab. Bandung", "Kab. Cirebon", "Kota Cimahi", "Kab. Karawang"] },
  { province: "Jawa Timur", weight: 13, cities: ["Kota Surabaya", "Kota Malang", "Kab. Sidoarjo", "Kab. Gresik", "Kota Kediri", "Kab. Jember", "Kab. Banyuwangi", "Kota Madiun"] },
  { province: "Jawa Tengah", weight: 12, cities: ["Kota Semarang", "Kota Surakarta", "Kab. Banyumas", "Kab. Magelang", "Kab. Klaten", "Kota Pekalongan", "Kab. Cilacap", "Kab. Kudus"] },
  { province: "DKI Jakarta", weight: 9, cities: ["Kota Jakarta Selatan", "Kota Jakarta Pusat", "Kota Jakarta Timur", "Kota Jakarta Barat", "Kota Jakarta Utara"] },
  { province: "Sumatera Utara", weight: 6, cities: ["Kota Medan", "Kab. Deli Serdang", "Kota Pematangsiantar", "Kota Binjai", "Kab. Toba", "Kota Padangsidimpuan"] },
  { province: "Banten", weight: 5, cities: ["Kota Tangerang Selatan", "Kota Tangerang", "Kab. Tangerang", "Kota Serang", "Kota Cilegon"] },
  { province: "DI Yogyakarta", weight: 5, cities: ["Kota Yogyakarta", "Kab. Sleman", "Kab. Bantul", "Kab. Kulon Progo", "Kab. Gunungkidul"] },
  { province: "Sulawesi Selatan", weight: 4, cities: ["Kota Makassar", "Kab. Gowa", "Kota Parepare", "Kota Palopo", "Kab. Bone"] },
  { province: "Sumatera Selatan", weight: 4, cities: ["Kota Palembang", "Kota Lubuklinggau", "Kota Prabumulih", "Kab. Banyuasin", "Kab. Muara Enim"] },
  { province: "Sumatera Barat", weight: 3, cities: ["Kota Padang", "Kota Bukittinggi", "Kota Payakumbuh", "Kab. Agam", "Kab. Tanah Datar"] },
  { province: "Lampung", weight: 3, cities: ["Kota Bandar Lampung", "Kota Metro", "Kab. Lampung Selatan", "Kab. Lampung Tengah"] },
  { province: "Riau", weight: 3, cities: ["Kota Pekanbaru", "Kota Dumai", "Kab. Kampar", "Kab. Siak"] },
  { province: "Bali", weight: 3, cities: ["Kota Denpasar", "Kab. Badung", "Kab. Gianyar", "Kab. Buleleng"] },
  { province: "Kalimantan Timur", weight: 3, cities: ["Kota Balikpapan", "Kota Samarinda", "Kota Bontang", "Kab. Kutai Kartanegara"] },
  { province: "Kalimantan Selatan", weight: 2, cities: ["Kota Banjarmasin", "Kota Banjarbaru", "Kab. Banjar", "Kab. Tabalong"] },
  { province: "Kalimantan Barat", weight: 2, cities: ["Kota Pontianak", "Kota Singkawang", "Kab. Kubu Raya", "Kab. Sintang"] },
  { province: "Aceh", weight: 2, cities: ["Kota Banda Aceh", "Kota Lhokseumawe", "Kab. Aceh Besar", "Kota Sabang"] },
  { province: "Nusa Tenggara Barat", weight: 2, cities: ["Kota Mataram", "Kota Bima", "Kab. Lombok Barat", "Kab. Sumbawa"] },
  { province: "Nusa Tenggara Timur", weight: 2, cities: ["Kota Kupang", "Kab. Ende", "Kab. Manggarai", "Kab. Sikka"] },
  { province: "Sulawesi Utara", weight: 2, cities: ["Kota Manado", "Kota Bitung", "Kota Tomohon", "Kab. Minahasa"] },
  { province: "Jambi", weight: 2, cities: ["Kota Jambi", "Kota Sungai Penuh", "Kab. Muaro Jambi", "Kab. Bungo"] },
  { province: "Kepulauan Riau", weight: 2, cities: ["Kota Batam", "Kota Tanjungpinang", "Kab. Bintan", "Kab. Karimun"] },
  { province: "Kalimantan Tengah", weight: 1, cities: ["Kota Palangka Raya", "Kab. Kotawaringin Timur", "Kab. Kotawaringin Barat"] },
  { province: "Sulawesi Tengah", weight: 1, cities: ["Kota Palu", "Kab. Banggai", "Kab. Donggala"] },
  { province: "Sulawesi Tenggara", weight: 1, cities: ["Kota Kendari", "Kota Baubau", "Kab. Kolaka"] },
  { province: "Bengkulu", weight: 1, cities: ["Kota Bengkulu", "Kab. Rejang Lebong", "Kab. Bengkulu Utara"] },
  { province: "Kepulauan Bangka Belitung", weight: 1, cities: ["Kota Pangkalpinang", "Kab. Bangka", "Kab. Belitung"] },
  { province: "Gorontalo", weight: 1, cities: ["Kota Gorontalo", "Kab. Bone Bolango", "Kab. Gorontalo"] },
  { province: "Sulawesi Barat", weight: 1, cities: ["Kab. Mamuju", "Kab. Polewali Mandar", "Kab. Majene"] },
  { province: "Maluku", weight: 1, cities: ["Kota Ambon", "Kota Tual", "Kab. Maluku Tengah"] },
  { province: "Maluku Utara", weight: 1, cities: ["Kota Ternate", "Kota Tidore Kepulauan", "Kab. Halmahera Barat"] },
  { province: "Kalimantan Utara", weight: 1, cities: ["Kota Tarakan", "Kab. Bulungan", "Kab. Nunukan"] },
  { province: "Papua", weight: 1, cities: ["Kota Jayapura", "Kab. Jayapura", "Kab. Biak Numfor"] },
  { province: "Papua Barat", weight: 1, cities: ["Kab. Manokwari", "Kab. Fakfak", "Kab. Teluk Bintuni"] },
  { province: "Papua Barat Daya", weight: 1, cities: ["Kota Sorong", "Kab. Sorong", "Kab. Raja Ampat"] },
  { province: "Papua Tengah", weight: 1, cities: ["Kab. Nabire", "Kab. Mimika", "Kab. Paniai"] },
  { province: "Papua Selatan", weight: 1, cities: ["Kab. Merauke", "Kab. Boven Digoel", "Kab. Mappi"] },
  { province: "Papua Pegunungan", weight: 1, cities: ["Kab. Jayawijaya", "Kab. Yahukimo", "Kab. Lanny Jaya"] },
];

const WEIGHTED_PROVINCE_POOL: ProvinceLocationSeed[] = INDONESIA_PROVINCES.flatMap(
  (entry) => Array.from({ length: entry.weight }, () => entry)
);

const PRIVATE_PREFIXES = [
  "Harapan Bangsa",
  "Cendekia Nusantara",
  "Bina Karya",
  "Pelita Ilmu",
  "Tunas Mandiri",
  "Karya Utama",
  "Dharma Bakti",
  "Putra Pertiwi",
  "Bhakti Mulia",
  "Wijaya Kusuma",
  "Sinar Harapan",
  "Budi Utomo",
  "Kartini",
  "Pancasila",
  "Al-Azhar",
  "Muhammadiyah",
  "Bina Nusantara",
  "Taman Siswa",
  "Mutiara Insan",
  "Global Prestasi",
];

const MA_PRIVATE_NAMES = [
  "Al-Hikmah",
  "Darul Ulum",
  "Nurul Jadid",
  "Al-Falah",
  "Miftahul Huda",
  "Raudhatul Ulum",
  "As-Syafi'iyah",
  "Al-Munawwir",
  "Darussalam",
  "Hidayatullah",
  "Matholi'ul Anwar",
  "Attaqwa",
  "Al-Kautsar",
  "Manba'ul Ulum",
  "Ihyaul Ulum",
];

const SMK_MAJORS_GROUPS = [
  ["Rekayasa Perangkat Lunak", "Teknik Komputer dan Jaringan", "Desain Komunikasi Visual"],
  ["Teknik Mesin", "Teknik Otomasi Industri", "Teknik Kendaraan Ringan"],
  ["Akuntansi dan Keuangan Lembaga", "Manajemen Perkantoran", "Bisnis Digital"],
  ["Teknik Elektronika Industri", "Teknik Instalasi Tenaga Listrik", "Mekatronika"],
  ["Perhotelan", "Kuliner", "Usaha Layanan Wisata"],
];

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function cleanCityShortName(city: string): string {
  return city
    .replace(/^Kota\s+/i, "")
    .replace(/^Kab\.\s+/i, "")
    .trim();
}

function buildSimulatedSchoolName(
  level: SchoolLevel,
  status: SchoolStatus,
  city: string,
  indexInCity: number,
  rng: () => number
): string {
  const shortCity = cleanCityShortName(city);
  const num = indexInCity;

  if (level === "SMA") {
    if (status === "negeri") {
      return `SMAN ${num} ${shortCity}`;
    }
    const name = PRIVATE_PREFIXES[Math.floor(rng() * PRIVATE_PREFIXES.length)];
    return `SMAS ${name} ${shortCity}`;
  }

  if (level === "SMK") {
    if (status === "negeri") {
      return `SMKN ${num} ${shortCity}`;
    }
    const name = PRIVATE_PREFIXES[Math.floor(rng() * PRIVATE_PREFIXES.length)];
    return `SMKS ${name} ${shortCity}`;
  }

  if (level === "MA") {
    if (status === "negeri") {
      return `MAN ${num} ${shortCity}`;
    }
    const name = MA_PRIVATE_NAMES[Math.floor(rng() * MA_PRIVATE_NAMES.length)];
    return `MAS ${name} ${shortCity}`;
  }

  if (level === "SMP") {
    if (status === "negeri") {
      return `SMPN ${num} ${shortCity}`;
    }
    const name = PRIVATE_PREFIXES[Math.floor(rng() * PRIVATE_PREFIXES.length)];
    return `SMPS ${name} ${shortCity}`;
  }

  // MTs
  if (status === "negeri") {
    return `MTsN ${num} ${shortCity}`;
  }
  const name = MA_PRIVATE_NAMES[Math.floor(rng() * MA_PRIVATE_NAMES.length)];
  return `MTsS ${name} ${shortCity}`;
}

function generateCategorySeeds(
  targetCount: number,
  existingSeeds: SchoolSeed[],
  levels: SchoolLevel[],
  seedSalt: number
): SchoolSeed[] {
  const needed = Math.max(0, targetCount - existingSeeds.length);
  const rng = createSeededRng(seedSalt);
  const cityCounters = new Map<string, number>();
  const generated: SchoolSeed[] = [];

  for (let i = 0; i < needed; i += 1) {
    const level =
      levels.length === 1
        ? levels[0]
        : i < Math.floor(needed * 0.62)
          ? levels[0]
          : levels[1];

    const provObj =
      WEIGHTED_PROVINCE_POOL[
        Math.floor(rng() * WEIGHTED_PROVINCE_POOL.length)
      ];
    const city = provObj.cities[Math.floor(rng() * provObj.cities.length)];
    const status: SchoolStatus =
      level === "MA"
        ? rng() < 0.45
          ? "negeri"
          : "swasta"
        : rng() < 0.64
          ? "negeri"
          : "swasta";

    const counterKey = `${level}-${status}-${city}`;
    const nextNum = (cityCounters.get(counterKey) ?? 2) + 1;
    cityCounters.set(counterKey, nextNum);

    const name = buildSimulatedSchoolName(level, status, city, nextNum, rng);
    const codePrefix = level.toUpperCase();
    const npsn = `SIM-${codePrefix}-${String(i + 1).padStart(4, "0")}`;

    // Smooth descending quality tier across 1000 schools
    const progress = i / Math.max(1, needed - 1);
    const jitter = (rng() - 0.5) * 4.2;

    // Small realistic subset (~2%) marked unavailable for data integrity coverage
    const isUnavailable = i >= needed - 18 && i % 2 === 0;

    const accreditation: Accreditation = isUnavailable
      ? rng() < 0.5
        ? null
        : "C"
      : progress < 0.58
        ? "A"
        : progress < 0.9
          ? "B"
          : "C";

    const isJunior = level === "SMP" || level === "MTs";
    const baseAcademic = isJunior
      ? 89.5 - progress * 34 + jitter
      : 81.5 - progress * 36 + jitter;

    const academicIndex = isUnavailable
      ? null
      : Number(Math.max(38, Math.min(91, baseAcademic)).toFixed(2));

    const ptnIndex =
      isJunior || isUnavailable
        ? null
        : Number(
            Math.max(
              34,
              Math.min(82, (academicIndex ?? 55) * 0.92 + (rng() - 0.5) * 5)
            ).toFixed(1)
          );

    const majors =
      level === "SMK"
        ? SMK_MAJORS_GROUPS[i % SMK_MAJORS_GROUPS.length]
        : undefined;

    generated.push({
      id: `sch-${npsn.toLowerCase()}`,
      npsn,
      name,
      level,
      status,
      province: provObj.province,
      city,
      address: `Data lokasi simulasi — ${city}, ${provObj.province}`,
      accreditation,
      rawUtbkScore: null,
      ltmpt2022Rank: null,
      ptnIndex,
      academicIndex,
      dataYear: 2025,
      source: isUnavailable
        ? "Simulasi Ekspansi EduRank ID (Data Indikator Tidak Tersedia)"
        : `Simulasi Ekspansi EduRank ID (Skala 1000 ${level})`,
      dataQuality: isUnavailable ? "unavailable" : "estimated",
      isSimulated: true,
      overview: isUnavailable
        ? `Entri simulasi ${name} di ${city}, ${provObj.province} dengan indikator numerik belum tersedia sehingga tidak diberi skor buatan.`
        : `Entri simulasi skala 1.000 sekolah untuk ${name} (${level} ${status === "negeri" ? "Negeri" : "Swasta"}) di ${city}, ${provObj.province}.`,
      strengths: isUnavailable
        ? []
        : level === "SMK"
          ? [
              "Simulasi program keahlian vokasi terstandar",
              "Model penelusuran tamatan & uji kompetensi",
            ]
          : [
              `Simulasi indikator akademik jenjang ${level}`,
              `Pemetaan sebaran wilayah ${provObj.province}`,
            ],
      vocationalMajors: majors,
      industryPartners:
        level === "SMK" && !isUnavailable
          ? [`Simulasi kemitraan industri regional ${provObj.province}`]
          : undefined,
      ptnNotes: isJunior
        ? "Indeks PTN tidak berlaku pada jenjang SMP/MTs."
        : isUnavailable
          ? "Data tidak tersedia."
          : "Indeks PTN berbasis simulasi ekspansi dataset.",
      rankingHistory: [],
      officialLinks: [],
    });
  }

  return [...existingSeeds, ...generated];
}

export function buildExpandedDataset(verifiedSeeds: SchoolSeed[]): SchoolSeed[] {
  // Keep only verified / real-NPSN entries from schools.json (exclude legacy SIM-001..006 if any)
  const cleanVerified = verifiedSeeds.filter(
    (s) => !s.npsn.startsWith("SIM-")
  );

  const smaVerified = cleanVerified.filter((s) => s.level === "SMA");
  const smkVerified = cleanVerified.filter((s) => s.level === "SMK");
  const maVerified = cleanVerified.filter((s) => s.level === "MA");
  const juniorVerified = cleanVerified.filter(
    (s) => s.level === "SMP" || s.level === "MTs"
  );

  const sma1000 = generateCategorySeeds(1000, smaVerified, ["SMA"], 10101);
  const smk1000 = generateCategorySeeds(1000, smkVerified, ["SMK"], 20202);
  const ma1000 = generateCategorySeeds(1000, maVerified, ["MA"], 30303);
  const smpMts1000 = generateCategorySeeds(
    1000,
    juniorVerified,
    ["SMP", "MTs"],
    40404
  );

  return [...sma1000, ...smk1000, ...ma1000, ...smpMts1000];
}
