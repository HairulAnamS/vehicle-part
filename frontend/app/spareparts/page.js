"use client";

import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { fetchAPI } from '../../lib/api';
import { formatNumber, parseNumber } from '../../lib/utils';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';

export default function Spareparts() {
  const { user, loading: authLoading } = useAuth();
  const [spareparts, setSpareparts] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', type: 'All', default_interval_km: '' });
  const [isRequestFormOpen, setIsRequestFormOpen] = useState(false);
  const [requestFormData, setRequestFormData] = useState({ name: '', type: 'All', notes: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({ id: '', name: '', type: 'All', default_interval_km: '' });

  useEffect(() => {
    if (authLoading || !user) return;
    loadSpareparts();
  }, [authLoading, user]);

  const loadSpareparts = async () => {
    try {
      const data = await fetchAPI('/spareparts');
      setSpareparts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    Swal.fire({ title: 'Menyimpan...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
      await fetchAPI('/spareparts', {
        method: 'POST',
        body: JSON.stringify({
          name: formData.name,
          type: formData.type,
          default_interval_km: formData.default_interval_km !== '' ? parseInt(formData.default_interval_km, 10) : null
        })
      });
      Swal.close();
      setIsFormOpen(false);
      setFormData({ name: '', type: 'All', default_interval_km: '' });
      loadSpareparts();
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    Swal.fire({ title: 'Mengirim request...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
      await fetchAPI('/spareparts/request', {
        method: 'POST',
        body: JSON.stringify({
          name: requestFormData.name,
          type: requestFormData.type,
          notes: requestFormData.notes
        })
      });
      setIsRequestFormOpen(false);
      setRequestFormData({ name: '', type: 'All', notes: '' });
      Swal.fire('Berhasil', 'Request sparepart berhasil dikirim ke email admin.', 'success');
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    Swal.fire({ title: 'Menyimpan...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
      await fetchAPI(`/spareparts/${editFormData.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: editFormData.name,
          type: editFormData.type,
          default_interval_km: editFormData.default_interval_km !== '' ? parseInt(editFormData.default_interval_km, 10) : null
        })
      });
      Swal.close();
      setIsEditModalOpen(false);
      loadSpareparts();
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Apakah Anda yakin?',
      text: "Anda akan menghapus sparepart ini!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Ya, hapus!',
      cancelButtonText: 'Batal'
    });

    if (result.isConfirmed) {
      Swal.fire({ title: 'Menghapus...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      try {
        await fetchAPI(`/spareparts/${id}`, {
          method: 'DELETE'
        });
        Swal.close();
        loadSpareparts();
      } catch (err) {
        if (err.message.includes('riwayat')) {
          Swal.fire('Peringatan', err.message, 'warning');
        } else {
          Swal.fire('Error', err.message, 'error');
        }
      }
    }
  };

  const openEditModal = (sp) => {
    setEditFormData({
      id: sp.id,
      name: sp.name,
      type: sp.type || 'All',
      default_interval_km: sp.default_interval_km !== null && sp.default_interval_km !== undefined ? String(sp.default_interval_km) : ''
    });
    setIsEditModalOpen(true);
  };

  const filteredSpareparts = spareparts.filter((sp) => {
    const matchesSearch = sp.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !filterType || sp.type === filterType;
    return matchesSearch && matchesType;
  });

  if (authLoading || dataLoading) return <DashboardLayout>Loading...</DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Master Sparepart</h2>
          <p className="text-slate-500">Daftar jenis sparepart yang tersedia</p>
        </div>
        {user?.is_admin ? (
          <button onClick={() => setIsFormOpen(true)} className="btn-primary whitespace-nowrap">
            + Tambah Sparepart
          </button>
        ) : (
          <button onClick={() => setIsRequestFormOpen(true)} className="btn-primary whitespace-nowrap">
            <i className="fa-solid fa-paper-plane mr-2"></i>
            Request Sparepart
          </button>
        )}
      </div>

      {isRequestFormOpen && !user?.is_admin && (
        <div className="card mb-8 border-t-4 border-t-blue-600">
          <h3 className="text-lg font-bold mb-1">Request Tambahan Sparepart ke Admin</h3>
          <p className="text-sm text-slate-500 mb-4">
            Pengajuan akan dikirim ke email admin untuk ditambahkan ke daftar master sparepart.
          </p>
          <form onSubmit={handleRequestSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nama Sparepart</label>
              <input
                type="text"
                value={requestFormData.name}
                onChange={(e) => setRequestFormData({ ...requestFormData, name: e.target.value })}
                className="input-field"
                required
                placeholder="Contoh: Kampas Rem Belakang"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tipe Kendaraan</label>
              <select
                value={requestFormData.type}
                onChange={(e) => setRequestFormData({ ...requestFormData, type: e.target.value })}
                className="input-field"
                required
              >
                <option value="All">Semua Tipe (Motor & Mobil)</option>
                <option value="Motor">Khusus Motor</option>
                <option value="Mobil">Khusus Mobil</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Catatan Tambahan (Opsional)</label>
              <textarea
                rows="2"
                value={requestFormData.notes}
                onChange={(e) => setRequestFormData({ ...requestFormData, notes: e.target.value })}
                className="input-field"
                placeholder="Contoh: Mohon ditambahkan untuk perawatan motor matic"
              />
            </div>
            <div className="md:col-span-2 flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setIsRequestFormOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button type="submit" className="btn-primary">
                Kirim Request
              </button>
            </div>
          </form>
        </div>
      )}

      {isFormOpen && (
        <div className="card mb-8 border-t-4 border-t-blue-600">
          <h3 className="text-lg font-bold mb-4">Tambah Master Sparepart</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nama Sparepart</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="input-field" required placeholder="Contoh: Oli Mesin" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tipe Kendaraan</label>
              <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="input-field" required>
                <option value="All">Semua Tipe (Motor & Mobil)</option>
                <option value="Motor">Khusus Motor</option>
                <option value="Mobil">Khusus Mobil</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Default Interval KM (Opsional)</label>
              <input
                type="text"
                inputMode="numeric"
                value={formatNumber(formData.default_interval_km)}
                onChange={(e) => setFormData({...formData, default_interval_km: parseNumber(e.target.value)})}
                className="input-field"
                placeholder="Contoh: 2.000"
              />
            </div>
            <div className="md:col-span-3 flex justify-end gap-2 mt-4">
              <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Batal</button>
              <button type="submit" className="btn-primary">Simpan</button>
            </div>
          </form>
        </div>
      )}

      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold mb-4">Edit Master Sparepart</h3>
            <form onSubmit={handleEditSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Nama Sparepart</label>
                <input type="text" value={editFormData.name} onChange={(e) => setEditFormData({...editFormData, name: e.target.value})} className="input-field" required />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Tipe Kendaraan</label>
                <select value={editFormData.type} onChange={(e) => setEditFormData({...editFormData, type: e.target.value})} className="input-field" required>
                  <option value="All">Semua Tipe (Motor & Mobil)</option>
                  <option value="Motor">Khusus Motor</option>
                  <option value="Mobil">Khusus Mobil</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Default Interval KM (Opsional)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumber(editFormData.default_interval_km)}
                  onChange={(e) => setEditFormData({...editFormData, default_interval_km: parseNumber(e.target.value)})}
                  className="input-field"
                  placeholder="Contoh: 2.000"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Batal</button>
                <button type="submit" className="btn-primary bg-amber-500 hover:bg-amber-600">Update</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="relative">
          <i className="fa-solid fa-search text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
          <input 
            type="text" 
            placeholder="Cari nama sparepart..." 
            className="input-field pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="input-field"
        >
          <option value="">Semua Tipe Kendaraan</option>
          <option value="Motor">Khusus Motor</option>
          <option value="Mobil">Khusus Mobil</option>
        </select>
      </div>

      {/* Desktop View */}
      <div className="hidden md:block bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-3 px-4 font-bold text-slate-700">Nama Sparepart</th>
                <th className="py-3 px-4 font-bold text-slate-700">Tipe Kendaraan</th>
                <th className="py-3 px-4 font-bold text-slate-700">Default Interval</th>
                {user?.is_admin && <th className="py-3 px-4 font-bold text-slate-700 text-center w-24 whitespace-nowrap">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {filteredSpareparts.map((sp) => (
                <tr key={sp.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-3 px-4 text-slate-800 font-medium">{sp.name}</td>
                  <td className="py-3 px-4 text-slate-600">
                    <span className={`text-xs font-bold px-2 py-1 rounded-full uppercase ${sp.type === 'Motor' ? 'bg-blue-100 text-blue-800' : sp.type === 'Mobil' ? 'bg-indigo-100 text-indigo-800' : 'bg-green-100 text-green-800'}`}>
                      {sp.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-600">
                    {sp.default_interval_km ? `${formatNumber(sp.default_interval_km)} KM` : '-'}
                  </td>
                  {user?.is_admin && (
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <button onClick={() => openEditModal(sp)} className="text-amber-500 hover:text-amber-700 mr-3" title="Edit">
                        <i className="fa-solid fa-pen-to-square"></i>
                      </button>
                      <button onClick={() => handleDelete(sp.id)} className="text-red-500 hover:text-red-700" title="Hapus">
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {filteredSpareparts.length === 0 && (
                <tr>
                  <td colSpan={user?.is_admin ? 4 : 3} className="py-8 text-center text-slate-500">
                    Belum ada data sparepart.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile View */}
      <div className="md:hidden space-y-3">
        {filteredSpareparts.map((sp) => (
          <div key={sp.id} className="card space-y-2.5">
            <div className="flex justify-between items-start gap-2">
              <h3 className="font-bold text-slate-800">{sp.name}</h3>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase flex-shrink-0 ${
                sp.type === 'Motor' ? 'bg-blue-100 text-blue-800' : sp.type === 'Mobil' ? 'bg-indigo-100 text-indigo-800' : 'bg-green-100 text-green-800'
              }`}>
                {sp.type}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm text-slate-600 pt-1">
              <span>
                Default Interval:{' '}
                <strong className="text-slate-800">
                  {sp.default_interval_km ? `${formatNumber(sp.default_interval_km)} KM` : '-'}
                </strong>
              </span>
              {user?.is_admin && (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => openEditModal(sp)}
                    className="px-3 py-2 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors"
                    title="Edit"
                    aria-label="Edit"
                  >
                    <i className="fa-solid fa-pen-to-square"></i>
                  </button>
                  <button
                    onClick={() => handleDelete(sp.id)}
                    className="px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                    title="Hapus"
                    aria-label="Hapus"
                  >
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {filteredSpareparts.length === 0 && (
          <div className="card text-center py-8 text-slate-500">
            Belum ada data sparepart.
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
