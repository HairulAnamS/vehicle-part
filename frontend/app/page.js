"use client";

import Link from 'next/link';

export default function Home() {
  const features = [
    {
      icon: 'fa-bell',
      color: 'bg-amber-100 text-amber-600',
      title: 'Pengingat Otomatis',
      desc: 'Notifikasi email & dashboard sebelum atau saat jarak tempuh sparepart mencapai batas interval.',
    },
    {
      icon: 'fa-gauge-high',
      color: 'bg-blue-100 text-blue-600',
      title: 'Pantau Progress KM',
      desc: 'Visualisasi status setiap komponen kendaraan secara real-time dengan estimasi tanggal ganti.',
    },
    {
      icon: 'fa-gas-pump',
      color: 'bg-emerald-100 text-emerald-600',
      title: 'Catat Biaya & BBM',
      desc: 'Rekap pengeluaran bengkel dan konsumsi BBM per kendaraan lengkap dengan grafik bulanan & tahunan.',
    },
    {
      icon: 'fa-car-side',
      color: 'bg-indigo-100 text-indigo-600',
      title: 'Multi Kendaraan',
      desc: 'Kelola banyak motor dan mobil dalam satu akun dengan pengaturan interval masing-masing.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-blue-50/40 to-white text-slate-800">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 font-extrabold text-lg sm:text-xl text-blue-900 whitespace-nowrap flex-shrink-0">
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-sm flex-shrink-0">
              <i className="fa-solid fa-wrench text-xs sm:text-sm"></i>
            </span>
            <span>
              Vehicle <span className="text-blue-600">Part</span>
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <Link
              href="/login"
              className="px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-blue-700 transition-colors whitespace-nowrap"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="btn-primary inline-flex items-center justify-center text-center text-xs sm:text-sm px-3 sm:px-4 py-2 shadow-sm whitespace-nowrap"
            >
              Daftar Gratis
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 md:pt-20 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 text-blue-800 text-xs font-bold tracking-wide uppercase">
                <i className="fa-solid fa-shield-halved"></i>
                Asisten Perawatan Kendaraan Anda
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Jangan Sampai Telat <span className="text-blue-600">Ganti Sparepart</span> &amp; Service
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Kelola motor dan mobil Anda dalam satu tempat. Pantau sisa kilometer oli, kampas rem, dan service rutin secara otomatis, lengkap dengan pencatatan biaya bengkel serta pemakaian BBM.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  href="/register"
                  className="btn-primary w-full sm:w-auto text-center px-7 py-3.5 text-base font-semibold shadow-md shadow-blue-600/20"
                >
                  Mulai Gratis Sekarang
                  <i className="fa-solid fa-arrow-right ml-2"></i>
                </Link>
                <Link
                  href="/login"
                  className="w-full sm:w-auto text-center px-7 py-3.5 text-base font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-sm"
                >
                  Sudah Punya Akun
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-3 text-xs sm:text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-circle-check text-emerald-500"></i>
                  Gratis Digunakan
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-circle-check text-emerald-500"></i>
                  Reminder Email Otomatis
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-circle-check text-emerald-500"></i>
                  Mendukung Motor &amp; Mobil
                </span>
              </div>
            </div>

            {/* Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-5 sm:p-6 space-y-5 relative">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-900 text-white flex items-center justify-center">
                      <i className="fa-solid fa-motorcycle"></i>
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">B 1234 XYZ</p>
                      <p className="text-xs text-slate-500">Honda Vario 160</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Odometer</span>
                    <span className="text-sm font-bold text-blue-700">14.650 KM</span>
                  </div>
                </div>

                <div className="space-y-3.5">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700">Oli Mesin</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">Peringatan</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="bg-amber-500 h-2 rounded-full w-[85%]"></div>
                    </div>
                    <p className="text-[11px] text-slate-500 flex justify-between">
                      <span>Terpakai 1.700 / 2.000 KM</span>
                      <span className="font-medium text-amber-700">Sisa 300 KM</span>
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700">Kampas Rem Depan</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">Aman</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="bg-emerald-500 h-2 rounded-full w-[40%]"></div>
                    </div>
                    <p className="text-[11px] text-slate-500 flex justify-between">
                      <span>Terpakai 4.000 / 10.000 KM</span>
                      <span className="font-medium text-emerald-700">Sisa 6.000 KM</span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div className="bg-slate-50 rounded-xl p-3">
                    <span className="text-[11px] text-slate-500 block">Biaya Perawatan</span>
                    <span className="text-sm font-bold text-slate-800">Rp 250.000</span>
                  </div>
                  <div className="bg-amber-50/70 rounded-xl p-3">
                    <span className="text-[11px] text-amber-700 block">Biaya BBM Bulan Ini</span>
                    <span className="text-sm font-bold text-amber-900">Rp 180.000</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="bg-white border-t border-slate-200/70 py-14 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Semua yang Anda Butuhkan untuk Merawat Kendaraan
              </h2>
              <p className="text-slate-500 mt-2 text-sm sm:text-base">
                Dirancang sederhana, cepat, dan mudah digunakan baik dari HP maupun desktop.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="p-5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:shadow-md transition-all"
                >
                  <div className={`w-11 h-11 rounded-xl ${f.color} flex items-center justify-center text-lg mb-4`}>
                    <i className={`fa-solid ${f.icon}`}></i>
                  </div>
                  <h3 className="font-bold text-slate-800 mb-1.5">{f.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-6 text-center text-xs sm:text-sm">
        <div className="max-w-6xl mx-auto px-4">
          &copy; {new Date().getFullYear()} Vehicle Part Reminder
        </div>
      </footer>
    </div>
  );
}
