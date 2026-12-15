"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../../components/DashboardLayout';
import { fetchAPI } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function UsersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user) return;

    if (!user.is_admin) {
      router.replace('/dashboard');
      return;
    }

    const loadUsers = async () => {
      try {
        const data = await fetchAPI('/auth/users');
        setUsers(data);
      } catch (err) {
        console.error(err);
      } finally {
        setDataLoading(false);
      }
    };

    loadUsers();
  }, [authLoading, user, router]);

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
                <th className="py-3 px-4 font-bold text-slate-700">Tanggal & Jam Registrasi</th>
                <th className="py-3 px-4 font-bold text-slate-700">Reminder Email</th>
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
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-500">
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
            <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 flex justify-between items-center">
              <span>Registrasi: {formatRegistrationDateTime(u.createdAt)}</span>
              <span
                className={`px-2 py-0.5 rounded-full font-semibold ${
                  u.email_reminder_enabled !== false
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {u.email_reminder_enabled !== false ? 'Email Aktif' : 'Email Nonaktif'}
              </span>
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
