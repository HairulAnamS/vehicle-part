"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../../components/DashboardLayout';
import { fetchAPI } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Swal from 'sweetalert2';

export default function UsersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const loadUsers = useCallback(async () => {
    try {
      const data = await fetchAPI('/auth/users');
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) return;

    if (!user.is_admin) {
      router.replace('/dashboard');
      return;
    }

    loadUsers();
  }, [authLoading, user, router, loadUsers]);

  const handleDeleteUser = async (targetUser) => {
    const result = await Swal.fire({
      title: 'Hapus Pengguna?',
      text: `User "${targetUser.name}" (${targetUser.email}) beserta seluruh data kendaraan dan riwayatnya akan dihapus permanen!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Ya, hapus!',
      cancelButtonText: 'Batal',
    });

    if (result.isConfirmed) {
      Swal.fire({ title: 'Menghapus...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      try {
        await fetchAPI(`/auth/users/${targetUser.id}`, { method: 'DELETE' });
        Swal.fire('Berhasil', 'Pengguna berhasil dihapus.', 'success');
        loadUsers();
      } catch (err) {
        Swal.fire('Error', err.message, 'error');
      }
    }
  };

  const formatRegistrationDateTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const filteredUsers = users.filter((u) => {
    const q = searchTerm.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  });

  if (authLoading || dataLoading || !user?.is_admin) {
    return <DashboardLayout>Loading...</DashboardLayout>;
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Daftar Pengguna</h2>
          <p className="text-slate-500">Daftar seluruh pengguna terdaftar beserta waktu registrasi</p>
        </div>
        <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-semibold border border-blue-100">
          Total Pengguna: {users.length}
        </div>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <i className="fa-solid fa-search text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
          <input
            type="text"
            placeholder="Cari nama atau email pengguna..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Desktop View */}
      <div className="hidden md:block bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-3 px-4 font-bold text-slate-700 w-14">No</th>
                <th className="py-3 px-4 font-bold text-slate-700">Nama</th>
                <th className="py-3 px-4 font-bold text-slate-700">Email</th>
                <th className="py-3 px-4 font-bold text-slate-700">Role</th>
                <th className="py-3 px-4 font-bold text-slate-700">Tanggal &amp; Jam Registrasi</th>
                <th className="py-3 px-4 font-bold text-slate-700">Reminder Email</th>
                <th className="py-3 px-4 font-bold text-slate-700 text-center w-24 whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u, idx) => (
                <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-3 px-4 text-sm text-slate-500">{idx + 1}</td>
                  <td className="py-3 px-4 font-medium text-slate-800">{u.name}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{u.email}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        u.is_admin
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {u.is_admin ? 'Admin' : 'User'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-600 whitespace-nowrap">
                    {formatRegistrationDateTime(u.createdAt)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        u.email_reminder_enabled !== false
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {u.email_reminder_enabled !== false ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    {!u.is_admin && u.id !== user.id ? (
                      <button
                        onClick={() => handleDeleteUser(u)}
                        className="text-red-500 hover:text-red-700"
                        title="Hapus User"
                        aria-label={`Hapus ${u.name}`}
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    ) : (
                      <span className="text-xs text-slate-300">-</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-500">
                    Tidak ada pengguna yang sesuai dengan pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile View */}
      <div className="md:hidden space-y-4">
        {filteredUsers.map((u) => (
          <div key={u.id} className="card space-y-2">
            <div className="flex justify-between items-start gap-2">
              <div>
                <h3 className="font-bold text-slate-800">{u.name}</h3>
                <p className="text-sm text-slate-600">{u.email}</p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                  u.is_admin
                    ? 'bg-purple-100 text-purple-700'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {u.is_admin ? 'Admin' : 'User'}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 flex justify-between items-center gap-2">
              <div className="space-y-1">
                <span className="block">Registrasi: {formatRegistrationDateTime(u.createdAt)}</span>
                <span
                  className={`inline-block px-2 py-0.5 rounded-full font-semibold ${
                    u.email_reminder_enabled !== false
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {u.email_reminder_enabled !== false ? 'Email Aktif' : 'Email Nonaktif'}
                </span>
              </div>
              {!u.is_admin && u.id !== user.id && (
                <button
                  onClick={() => handleDeleteUser(u)}
                  className="px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors flex-shrink-0"
                  title="Hapus User"
                  aria-label={`Hapus ${u.name}`}
                >
                  <i className="fa-solid fa-trash"></i>
                </button>
              )}
            </div>
          </div>
        ))}
        {filteredUsers.length === 0 && (
          <div className="card text-center py-8 text-slate-500">
            Tidak ada pengguna yang sesuai dengan pencarian.
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
