"use client";

import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { fetchAPI } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { formatNumber, parseNumber } from '../../lib/utils';
import Swal from 'sweetalert2';

export default function SettingsPage() {
  const { user, loading: authLoading, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'password'
  const [dataLoading, setDataLoading] = useState(true);

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    email_reminder_enabled: true,
    warning_km_threshold: '500',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  useEffect(() => {
    if (authLoading || !user) return;

    const loadSettings = async () => {
      try {
        const profileData = await fetchAPI('/auth/profile');
        setProfileForm({
          name: profileData.name || '',
          email: profileData.email || '',
          email_reminder_enabled: profileData.email_reminder_enabled !== false,
          warning_km_threshold: String(profileData.warning_km_threshold ?? 500),
        });
      } catch (err) {
        console.error(err);
      } finally {
        setDataLoading(false);
      }
    };

    loadSettings();
  }, [authLoading, user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    Swal.fire({ title: 'Menyimpan...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
      const updated = await fetchAPI('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: profileForm.name,
          email_reminder_enabled: profileForm.email_reminder_enabled,
          warning_km_threshold: parseInt(profileForm.warning_km_threshold, 10) || 0,
        }),
      });
      updateUser(updated);
      Swal.fire('Berhasil', 'Profil dan preferensi reminder berhasil disimpan.', 'success');
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      Swal.fire('Peringatan', 'Konfirmasi password baru tidak cocok.', 'warning');
      return;
    }

    Swal.fire({ title: 'Memperbarui password...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
      await fetchAPI('/auth/password', {
        method: 'PUT',
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      Swal.fire('Berhasil', 'Password berhasil diperbarui.', 'success');
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  if (authLoading || dataLoading) return <DashboardLayout>Loading...</DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Pengaturan</h2>
        <p className="text-slate-500">Kelola profil, preferensi pengingat, dan keamanan akun</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'profile'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <i className="fa-solid fa-user-gear mr-2"></i>
          Profil & Preferensi
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('password')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'password'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <i className="fa-solid fa-lock mr-2"></i>
          Keamanan (Password)
        </button>
      </div>

      {/* Tab 1: Profil & Preferensi */}
      {activeTab === 'profile' && (
        <div className="card max-w-2xl">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Profil & Preferensi Reminder</h3>
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                value={profileForm.email}
                disabled
                className="input-field bg-slate-100 text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Batas KM Peringatan Awal (Warning)</label>
              <input
                type="text"
                inputMode="numeric"
                value={formatNumber(profileForm.warning_km_threshold)}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, warning_km_threshold: parseNumber(e.target.value) })
                }
                className="input-field"
                required
              />
              <p className="text-xs text-slate-400 mt-1">
                Status Peringatan (Kuning) akan muncul ketika sisa jarak ganti kurang dari atau sama dengan nilai ini. Default: 500 KM.
              </p>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div>
                <p className="font-medium text-slate-800 text-sm">Aktifkan Pengingat Email Otomatis</p>
                <p className="text-xs text-slate-500">
                  Kirim rekap sparepart yang perlu diganti ke email Anda secara berkala.
                </p>
              </div>
              <input
                type="checkbox"
                checked={profileForm.email_reminder_enabled}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, email_reminder_enabled: e.target.checked })
                }
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button type="submit" className="btn-primary">
                Simpan Pengaturan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab 2: Keamanan (Password) */}
      {activeTab === 'password' && (
        <div className="card max-w-2xl">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Ubah Password</h3>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Password Saat Ini</label>
              <div className="relative">
                <input
                  type={showPasswords.current ? 'text' : 'password'}
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  className="input-field pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPasswords.current ? 'Sembunyikan password' : 'Lihat password'}
                >
                  <i className={`fa-solid ${showPasswords.current ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password Baru</label>
              <div className="relative">
                <input
                  type={showPasswords.new ? 'text' : 'password'}
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="input-field pr-10"
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPasswords.new ? 'Sembunyikan password' : 'Lihat password'}
                >
                  <i className={`fa-solid ${showPasswords.new ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Konfirmasi Password Baru</label>
              <div className="relative">
                <input
                  type={showPasswords.confirm ? 'text' : 'password'}
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="input-field pr-10"
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPasswords.confirm ? 'Sembunyikan password' : 'Lihat password'}
                >
                  <i className={`fa-solid ${showPasswords.confirm ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                </button>
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <button type="submit" className="btn-primary">
                Perbarui Password
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
