export interface Facility {
  id: string;
  icon: string;
  title: string;
  description: string;
  photo: string;
}

export interface Supplier {
  id: string;
  name: string;
  vegetables: string;
  address: string;
  phone: string;
  photo: string;
  x: number; // persen dari kiri peta
  y: number; // persen dari atas peta
}

export interface MapLine {
  id: string;
  x1: number; // unit peta: 0–75 (lebar)
  y1: number; // unit peta: 0–100 (tinggi)
  x2: number;
  y2: number;
  color: string; // warna garis (stroke)
  width: number; // ketebalan garis (unit peta)
}

export interface GalleryItem {
  id: string;
  src: string;
  caption: string;
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
}

export interface RentalItem {
  id: string;
  name: string;
  description: string;
  price: number; // dalam Rupiah
  unit: string; // contoh: "/malam"
  icon: string;
  photo: string;
}

export interface SiteContent {
  adminWaNumber: string; // format: 628xxxxxxxxxx
  rentalWaNumber: string; // nomor WA tujuan pesanan sewa alat
  heroBadge: string;
  heroTitle1: string;
  heroTitle2: string;
  heroSubtitle: string;
  heroImage: string;
  stats: StatItem[];
  facilitiesTitle: string;
  facilitiesSubtitle: string;
  facilities: Facility[];
  rentalTitle: string;
  rentalSubtitle: string;
  rentalItems: RentalItem[];
  seasonTitle: string;
  seasonVeggies: string[];
  mapTitle: string;
  mapSubtitle: string;
  mapImage: string;
  suppliers: Supplier[];
  mapLines: MapLine[];
  galleryTitle: string;
  gallerySubtitle: string;
  gallery: GalleryItem[];
  contactTitle: string;
  contactSubtitle: string;
  contactAddress: string;
  contactHours: string;
  sectionOrder: string[];
}

export const ADMIN_PASSWORD = "lencohkajor30";
export const WA_GREETING = "Halo, saya ingin bertanya tentang Tanggulangsi Camping Ground.";
export const WA_NUMBER = "628995449628";
export const WA_DISPLAY = "0899-5449-628";
export const WA_LINK = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_GREETING)}`;

export function waLinkFor(phone: string, text?: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function formatRupiah(n: number): string {
  return `Rp${new Intl.NumberFormat("id-ID").format(Math.max(0, Math.round(n)))}`;
}

export function formatPhone(wa: string): string {
  let d = wa.replace(/\D/g, "");
  if (d.startsWith("62")) d = `0${d.slice(2)}`;
  return d.replace(/(\d{4})(?=\d)/g, "$1-");
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const SECTION_LABELS: Record<string, string> = {
  facilities: "Fasilitas",
  rental: "Persewaan",
  map: "Peta Supplier",
  gallery: "Galeri",
};

/** Urutan baku seluruh seksi yang bisa diatur tata letaknya */
export const KNOWN_SECTIONS = ["facilities", "rental", "map", "gallery"];

export const defaultContent: SiteContent = {
  adminWaNumber: "628995449628",
  rentalWaNumber: "628995449628",
  heroBadge: "Dusun Kajor, Desa Lencoh, Kec. Selo, Boyolali",
  heroTitle1: "Selamat Datang di",
  heroTitle2: "Tanggulangsi Camping Ground",
  heroSubtitle:
    "Nikmati pengalaman berkemah yang asri dan sejuk di lereng Merapi–Merbabu. Udara pegunungan yang segar, hamparan kebun sayur, dan langit penuh bintang menanti kamu di Selo, Boyolali.",
  heroImage: "/images/hero.jpg",
  stats: [
    { id: "stat-1", value: "±1.450 mdpl", label: "Ketinggian" },
    { id: "stat-2", value: "15–22°C", label: "Suhu Sejuk" },
    { id: "stat-3", value: "60+ Tenda", label: "Kapasitas Area" },
  ],
  facilitiesTitle: "Fasilitas Camping Ground",
  facilitiesSubtitle:
    "Semua kebutuhan dasar tersedia supaya kamu bisa berkemah dengan nyaman, aman, dan tetap dekat dengan alam.",
  facilities: [
    {
      id: "fac-1",
      icon: "bath",
      title: "Kamar Mandi",
      description:
        "Kamar mandi & toilet bersih dengan air pegunungan yang segar, tersedia di beberapa titik area kemah.",
      photo: "/images/fac-bathroom.jpg",
    },
    {
      id: "fac-2",
      icon: "mosque",
      title: "Mushola",
      description:
        "Mushola yang tenang dan nyaman untuk beribadah, dilengkapi tempat wudhu dan sajadah.",
      photo: "/images/fac-mosque.jpg",
    },
    {
      id: "fac-3",
      icon: "camera",
      title: "Spot Foto",
      description:
        "Sudut-sudut instagramable dengan latar gunung dan hamparan kebun sayur — paling cantik saat sunrise.",
      photo: "/images/fac-photo.jpg",
    },
    {
      id: "fac-4",
      icon: "trash",
      title: "Tempat Sampah",
      description:
        "Tempat sampah terpilah (organik & anorganik) di banyak titik, demi alam yang tetap bersih dan asri.",
      photo: "/images/fac-trash.jpg",
    },
    {
      id: "fac-5",
      icon: "zap",
      title: "Instalasi Listrik",
      description:
        "Titik listrik yang aman untuk mengisi daya perangkat dan penerangan tenda di malam hari.",
      photo: "/images/fac-electric.jpg",
    },
    {
      id: "fac-6",
      icon: "parking",
      title: "Tempat Parkir",
      description:
        "Area parkir yang luas dan aman untuk sepeda motor maupun mobil, dekat dengan area kemah.",
      photo: "/images/fac-parking.jpg",
    },
  ],
  rentalTitle: "Persewaan Alat Kemah",
  rentalSubtitle:
    "Pilih alat yang kamu butuhkan, atur jumlahnya, lalu kirim pesananmu langsung ke WhatsApp admin. Harga tertera per malam.",
  rentalItems: [
    {
      id: "rent-1",
      name: "Tenda Dome (kap. 4 orang)",
      description: "Tenda dome kokoh untuk 4 orang, sudah termasuk pasak dan tali.",
      price: 45000,
      unit: "/malam",
      icon: "tent",
      photo: "/images/rent-tent.jpg",
    },
    {
      id: "rent-2",
      name: "Kompor Portable + Gas",
      description: "Kompor portable lengkap dengan gas kaleng, siap masak di tenda.",
      price: 25000,
      unit: "/malam",
      icon: "flame",
      photo: "/images/rent-stove.jpg",
    },
    {
      id: "rent-3",
      name: "Sleeping Bag",
      description: "Sleeping bag hangat, nyaman menghadapi suhu malam Selo.",
      price: 15000,
      unit: "/malam",
      icon: "bed",
      photo: "/images/rent-sleepingbag.jpg",
    },
    {
      id: "rent-4",
      name: "Matras",
      description: "Matras empuk per orang, anti lembap langsung dari tanah.",
      price: 10000,
      unit: "/malam",
      icon: "layers",
      photo: "/images/rent-matras.jpg",
    },
    {
      id: "rent-5",
      name: "Senter / Headlamp",
      description: "Penerangan praktis untuk sekitar tenda, baterai sudah termasuk.",
      price: 8000,
      unit: "/malam",
      icon: "flashlight",
      photo: "/images/rent-flashlight.jpg",
    },
    {
      id: "rent-6",
      name: "Kursi Lipat Portable",
      description: "Kursi portable ringan untuk bersantai menikmati pemandangan.",
      price: 10000,
      unit: "/malam",
      icon: "armchair",
      photo: "/images/rent-chair.jpg",
    },
  ],
  seasonTitle: "Musim Sayur Saat Ini",
  seasonVeggies: [
    "Kubis",
    "Wortel",
    "Kentang",
    "Brokoli",
    "Sawi Hijau",
    "Cabai Rawit",
    "Daun Bawang",
    "Tomat",
    "Buncis",
    "Labu Siam",
  ],
  mapTitle: "Peta Supplier Sayur Warga",
  mapSubtitle:
    "Butuh sayur segar untuk masak di tenda? Klik pin pada peta untuk menemukan warga sekitar yang menjual hasil kebun langsung — segar, murah, dan ikut mendukung ekonomi desa.",
  mapImage: "/images/peta-kajor.jpg",
  suppliers: [
    {
      id: "sup-1",
      name: "Ibu Painem",
      vegetables: "Kubis, Wortel, Kentang, Buncis",
      address: "RT 03 / RW 05, Dusun Kajor (depan warung kelontong)",
      phone: "0812-2745-8890",
      photo: "/images/sup-1.jpg",
      x: 24,
      y: 28,
    },
    {
      id: "sup-2",
      name: "Bapak Slamet Riyadi",
      vegetables: "Brokoli, Sawi Hijau, Cabai Rawit, Daun Bawang",
      address: "RT 01 / RW 04, Dusun Kajor (dekat balai dusun)",
      phone: "0857-1173-2245",
      photo: "/images/sup-2.jpg",
      x: 52,
      y: 55,
    },
    {
      id: "sup-3",
      name: "Tani Makmur (Pak Joko)",
      vegetables: "Tomat, Terong, Labu Siam, Jagung Manis",
      address: "RT 02 / RW 06, Dusun Kajor (samping area parkir kemah)",
      phone: "0896-3321-7788",
      photo: "/images/sup-3.jpg",
      x: 76,
      y: 24,
    },
  ],
  mapLines: [],
  galleryTitle: "Galeri Tanggulangsi",
  gallerySubtitle:
    "Potret keindahan alam, fasilitas, dan kehangatan warga di sekitar camping ground.",
  gallery: [
    { id: "gal-1", src: "/images/hero.jpg", caption: "Panorama Pagi Tanggulangsi" },
    { id: "gal-2", src: "/images/fac-photo.jpg", caption: "Spot Foto Andalan" },
    { id: "gal-3", src: "/images/sup-3.jpg", caption: "Panen Segar Warga" },
    { id: "gal-4", src: "/images/fac-electric.jpg", caption: "Suasana Malam di Kemah" },
    { id: "gal-5", src: "/images/sup-1.jpg", caption: "Warung Sayur Warga" },
    { id: "gal-6", src: "/images/fac-parking.jpg", caption: "Area Parkir Luas" },
  ],
  contactTitle: "Kontak & Lokasi",
  contactSubtitle:
    "Kami siap membantu merencanakan kempingmu. Kunjungi langsung lokasi kami atau hubungi pusat informasi wisatawan.",
  contactAddress:
    "Dusun Kajor, Desa Lencoh, Kecamatan Selo, Kabupaten Boyolali, Jawa Tengah 57363",
  contactHours: "Pusat informasi aktif setiap hari, pukul 06.00 – 21.00 WIB",
  sectionOrder: ["facilities", "rental", "map", "gallery"],
};
