import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HeartHandshake,
  Trees,
  Sparkles,
  ShieldCheck,
  Clock,
  MapPin,
  Phone,
  Mail,
  BedDouble,
  DoorOpen,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import GuestLayout from '../../layouts/GuestLayout';
import { roomService, Room } from '../../services/room.service';
import { facilityService, Facility } from '../../services/facility.service';

const values = [
  {
    icon: HeartHandshake,
    title: 'Hangat Seperti Rumah',
    desc: 'Pelayanan ramah bernuansa kekeluargaan agar setiap tamu merasa nyaman layaknya pulang ke rumah sendiri.',
  },
  {
    icon: Trees,
    title: 'Suasana Asri & Tenang',
    desc: 'Dikelilingi nuansa alam hijau dan tata ruang bernuansa kayu yang mendukung waktu istirahat Anda.',
  },
  {
    icon: Sparkles,
    title: 'Kebersihan Terjaga',
    desc: 'Setiap unit kamar dibersihkan dan diperiksa secara menyeluruh sebelum tamu tiba untuk check-in.',
  },
  {
    icon: ShieldCheck,
    title: 'Reservasi Transparan',
    desc: 'Cek ketersediaan unit real-time, pembayaran daring terverifikasi, dan tiket check-in digital instan.',
  },
];

const stayPolicies = [
  {
    title: 'Waktu Check-in',
    value: 'Mulai pukul 13:00 WIB',
    note: 'Tunjukkan Kode Booking pada tiket digital atau invoice saat tiba di meja resepsionis.',
  },
  {
    title: 'Waktu Check-out',
    value: 'Pukul 11:00 – 12:00 WIB',
    note: 'Pengembalian kunci unit kamar dilakukan di resepsionis sesuai jadwal check-out.',
  },
  {
    title: 'Batas Waktu Pembayaran',
    value: '60 Menit setelah pemesanan',
    note: 'Unit kamar akan terkunci otomatis untuk Anda selama proses pembayaran berlangsung.',
  },
];

const About: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const [roomData, facilityData] = await Promise.all([
          roomService.getPublicRooms(),
          facilityService.getPublicFacilities(),
        ]);
        setRooms(roomData);
        setFacilities(facilityData);
      } catch {
        // Keep page functional even if summary fetch fails
      }
    };
    loadSummary();
  }, []);

  const totalUnits = rooms.reduce((sum, r) => sum + (r.totalUnits ?? 1), 0);

  return (
    <GuestLayout fullWidth>
      {/* Hero Banner */}
      <section className="relative">
        <div
          className="h-[340px] md:h-[400px] bg-cover bg-center bg-wood"
          style={{ backgroundImage: "url('/images/gallery-1.jpg')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/55 to-ink/75" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-center">
            <span className="inline-flex items-center gap-1.5 self-start bg-white/15 backdrop-blur text-white text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 rounded-full mb-4">
              Tentang Kami
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white max-w-2xl leading-tight">
              Cerita & Komitmen <span className="text-sage">Homestay Kita</span>
            </h1>
            <p className="mt-3 text-white/85 max-w-2xl text-sm sm:text-base leading-relaxed">
              Menghadirkan penginapan hangat berkonsep alami dengan kemudahan pemesanan digital dari pencarian hingga check-out.
            </p>
          </div>
        </div>
      </section>

      {/* Brand Story & Gallery Highlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-sage-dark text-sm font-semibold uppercase tracking-wider">
              Profil Penginapan
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-wood leading-snug">
              Tempat Singgah Nyaman untuk Liburan Keluarga & Perjalanan Bisnis
            </h2>
            <p className="text-ink/80 text-sm sm:text-base leading-relaxed">
              <strong>Homestay Kita</strong> dirancang untuk memadukan kehangatan arsitektur kayu dan lingkungan hijau yang tenang dengan kepraktisan layanan penginapan modern. Baik untuk perjalanan solo, pasangan, maupun rombongan keluarga, setiap tipe kamar kami siapkan agar Anda beristirahat dengan optimal.
            </p>
            <p className="text-ink/80 text-sm sm:text-base leading-relaxed">
              Melalui sistem reservasi daring kami, tamu dapat memantau sisa ketersediaan unit kamar secara real-time, memesan satu atau beberapa kamar sekaligus dalam satu transaksi, melakukan pembayaran non-tunai, serta mengunduh invoice resmi dan tiket check-in digital.
            </p>

            {/* Live Property Highlights */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="bg-white rounded-2xl p-4 border border-wood/10 shadow-sm text-center">
                <BedDouble size={20} className="mx-auto text-sage-dark mb-1" />
                <p className="font-serif text-2xl font-bold text-wood">
                  {rooms.length > 0 ? rooms.length : 3}
                </p>
                <p className="text-xs text-ink/70">Tipe Kamar</p>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-wood/10 shadow-sm text-center">
                <DoorOpen size={20} className="mx-auto text-sage-dark mb-1" />
                <p className="font-serif text-2xl font-bold text-wood">
                  {totalUnits > 0 ? totalUnits : 20}
                </p>
                <p className="text-xs text-ink/70">Total Unit</p>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-wood/10 shadow-sm text-center">
                <Sparkles size={20} className="mx-auto text-sage-dark mb-1" />
                <p className="font-serif text-2xl font-bold text-wood">
                  {facilities.length > 0 ? facilities.length : 6}
                </p>
                <p className="text-xs text-ink/70">Fasilitas</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="overflow-hidden rounded-3xl aspect-[4/3] bg-sage/20 shadow-md">
                <img
                  src="/images/gallery-2.jpg"
                  alt="Area santai Homestay Kita"
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <div className="overflow-hidden rounded-3xl aspect-square bg-sage/20 shadow-md">
                <img
                  src="/images/room-2.jpg"
                  alt="Kamar kayu hangat"
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
            </div>
            <div className="space-y-4 pt-8">
              <div className="overflow-hidden rounded-3xl aspect-square bg-sage/20 shadow-md">
                <img
                  src="/images/room-1.jpg"
                  alt="Interior kamar Suite"
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <div className="overflow-hidden rounded-3xl aspect-[4/3] bg-sage/20 shadow-md">
                <img
                  src="/images/gallery-3.jpg"
                  alt="Suasana asri homestay"
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-white/70 border-y border-wood/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-sage-dark text-sm font-semibold uppercase tracking-wider">
              Mengapa Memilih Kami
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-wood mt-1">
              Nilai Pelayanan Homestay Kita
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-white rounded-3xl p-6 border border-wood/10 shadow-sm hover:shadow-md transition"
              >
                <div className="w-12 h-12 rounded-2xl bg-sage/20 text-sage-dark flex items-center justify-center mb-4">
                  <Icon size={24} />
                </div>
                <h3 className="font-serif text-xl font-bold text-ink mb-2">{title}</h3>
                <p className="text-sm text-ink/75 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Operational Info & Contact */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Operational Hours & Policies */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-wood/10 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-sage-dark text-sm font-semibold uppercase tracking-wider mb-2">
                <Clock size={16} /> Kebijakan & Jam Operasional
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-wood mb-6">
                Informasi Penting Sebelum Menginap
              </h2>

              <div className="space-y-4">
                {stayPolicies.map((item) => (
                  <div
                    key={item.title}
                    className="bg-cream/60 rounded-2xl p-4 border border-wood/10 flex items-start gap-3"
                  >
                    <CheckCircle2 size={18} className="text-sage-dark shrink-0 mt-0.5" />
                    <div>
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-sm font-bold text-ink">{item.title}:</span>
                        <span className="text-sm font-bold text-wood">{item.value}</span>
                      </div>
                      <p className="text-xs text-ink/75 mt-1">{item.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-stone-100 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-ink/70">
                Siap merencanakan waktu istirahat Anda bersama kami?
              </p>
              <Link
                to="/rooms"
                className="inline-flex items-center gap-2 bg-sage-dark hover:bg-wood text-white text-sm font-semibold px-6 py-3 rounded-full transition shadow-sm"
              >
                Lihat Daftar Kamar <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Contact & Location Card */}
          <div className="lg:col-span-5 bg-wood text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-col justify-between">
            <div>
              <p className="text-sage text-xs font-semibold uppercase tracking-wider mb-2">
                Lokasi & Kontak
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold mb-3">
                Hubungi Resepsionis Kami
              </h2>
              <p className="text-sm text-white/80 leading-relaxed mb-6">
                Membutuhkan bantuan terkait pemesanan rombongan, permintaan khusus, atau informasi rute menuju homestay? Tim kami siap membantu Anda.
              </p>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3 bg-white/10 rounded-2xl p-4">
                  <MapPin size={18} className="text-sage shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Alamat Homestay</p>
                    <p className="text-white/80 text-xs mt-0.5">
                      Jl. Contoh No. 1, Indonesia
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/10 rounded-2xl p-4">
                  <Phone size={18} className="text-sage shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Telepon / WhatsApp</p>
                    <p className="text-white/80 text-xs mt-0.5">+62 812 3456 7890</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/10 rounded-2xl p-4">
                  <Mail size={18} className="text-sage shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Email Resmi</p>
                    <p className="text-white/80 text-xs mt-0.5">halo@homestaykita.id</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/15 text-xs text-white/75">
              Layanan resepsionis tersedia setiap hari untuk proses check-in dan check-out tamu.
            </div>
          </div>
        </div>
      </section>
    </GuestLayout>
  );
};

export default About;
