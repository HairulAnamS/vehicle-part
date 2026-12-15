"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import Swal from 'sweetalert2';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    Swal.fire({
      title: 'Memproses...',
      text: 'Mohon tunggu sebentar.',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    const res = await login(email, password);
    Swal.close();

    if (!res.success) {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-50">
      {/* Left Branding Panel (Desktop) */}
      <div className="hidden lg:flex flex-col justify-between bg-blue-900 bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-900 text-white p-12">
        <div>
          <Link href="/" className="inline-flex items-center gap-3 text-2xl font-extrabold tracking-tight">
            <span className="w-10 h-10 rounded-xl bg-blue-500/30 border border-blue-400/40 flex items-center justify-center">
              <i className="fa-solid fa-wrench text-blue-200"></i>
            </span>
            <span>Vehicle Part</span>
          </Link>
        </div>

        <div className="space-y-6 max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight">
            Pantau Perawatan Kendaraan Tanpa Ribet.
          </h1>
          <p className="text-blue-100/90 leading-relaxed">
            Masuk untuk melihat status sparepart, pengingat ganti oli atau service, serta catatan biaya perawatan dan BBM Anda.
          </p>
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3 text-sm text-blue-100">
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                <i className="fa-solid fa-bell text-amber-300"></i>
              </span>
              <span>Pengingat otomatis via Email &amp; Dashboard</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-blue-100">
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                <i className="fa-solid fa-gauge-high text-emerald-300"></i>
              </span>
              <span>Prediksi tanggal ganti berdasarkan KM harian</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-blue-100">
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                <i className="fa-solid fa-gas-pump text-sky-300"></i>
              </span>
              <span>Laporan biaya bengkel &amp; pemakaian BBM</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-blue-200/70">
          &copy; {new Date().getFullYear()} Vehicle Part Reminder
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden text-center mb-6">
            <Link href="/" className="inline-flex items-center gap-2 text-2xl font-extrabold text-blue-900">
              <span className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                <i className="fa-solid fa-wrench text-sm"></i>
              </span>
              <span>Vehicle Part</span>
            </Link>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-slate-200/80 p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Selamat Datang</h2>
              <p className="text-slate-500 mt-1 text-sm">Masuk ke akun Vehicle Part Anda</p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-5 text-sm flex items-center gap-2">
                <i className="fa-solid fa-circle-exclamation flex-shrink-0"></i>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                <div className="relative">
                  <i className="fa-solid fa-envelope text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-sm"></i>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field pl-10"
                    placeholder="nama@email.com"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <i className="fa-solid fa-lock text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-sm"></i>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field pl-10 pr-10"
                    placeholder="Masukkan password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  >
                    <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                  </button>
                </div>
              </div>
              <button type="submit" className="btn-primary w-full py-3 font-semibold shadow-sm">
                Masuk
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm">
              <p className="text-slate-600">
                Belum punya akun?{' '}
                <Link href="/register" className="text-blue-600 font-semibold hover:underline">
                  Daftar di sini
                </Link>
              </p>
              <Link href="/" className="text-slate-400 hover:text-slate-600 text-xs">
                ← Beranda
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
