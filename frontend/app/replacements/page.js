"use client";

import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { fetchAPI } from '../../lib/api';
import { formatNumber, parseNumber } from '../../lib/utils';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import InfoTooltip from '../../components/InfoTooltip';

export default function Replacements() {
  const { user, loading: authLoading } = useAuth();
  const [replacements, setReplacements] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [spareparts, setSpareparts] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    vehicle_id: '',
    sparepart_id: '',
    km_installed: '',
    date_installed: new Date().toISOString().split('T')[0],
    cost: '',
    workshop_name: '',
    notes: ''
  });

  const [editFormData, setEditFormData] = useState({
    id: '',
    km_installed: '',
    date_installed: '',
    cost: '',
    workshop_name: '',
    notes: ''
  });

  useEffect(() => {
    if (authLoading || !user) return;
    loadData();
  }, [authLoading, user]);

  const loadData = async () => {
    try {
      const [repsData, vehData, spareData] = await Promise.all([
        fetchAPI('/replacements'),
        fetchAPI('/vehicles'),
        fetchAPI('/spareparts')
      ]);
      setReplacements(repsData);
      setVehicles(vehData);
      setSpareparts(spareData);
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
      await fetchAPI('/replacements', {
        method: 'POST',
        body: JSON.stringify({
          vehicle_id: formData.vehicle_id,
          sparepart_id: formData.sparepart_id,
          km_installed: parseInt(formData.km_installed) || 0,
          date_installed: formData.date_installed,
          cost: parseInt(formData.cost) || 0,
          workshop_name: formData.workshop_name,
          notes: formData.notes
        })
      });
      Swal.close();
      setIsFormOpen(false);
      setFormData({
        vehicle_id: '',
        sparepart_id: '',
        km_installed: '',
        date_installed: new Date().toISOString().split('T')[0],
        cost: '',
        workshop_name: '',
        notes: ''
      });
      loadData();
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    Swal.fire({ title: 'Menyimpan...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
      await fetchAPI(`/replacements/${editFormData.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          km_installed: parseInt(editFormData.km_installed) || 0,
          date_installed: editFormData.date_installed,
          cost: parseInt(editFormData.cost) || 0,
          workshop_name: editFormData.workshop_name,
          notes: editFormData.notes
        })
      });
      Swal.close();
      setIsEditModalOpen(false);
      loadData();
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Apakah Anda yakin?',
      text: "Anda akan menghapus riwayat ini!",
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
        await fetchAPI(`/replacements/${id}`, {
          method: 'DELETE'
        });
        Swal.close();
        loadData();
      } catch (err) {
        Swal.fire('Error', err.message, 'error');
      }
    }
  };

  const openEditModal = (rep) => {
    setEditFormData({
      id: rep.id,
      km_installed: rep.km_installed,
      date_installed: new Date(rep.date_installed).toISOString().split('T')[0],
      cost: rep.cost || '',
      workshop_name: rep.workshop_name || '',
      notes: rep.notes || ''
    });
    setIsEditModalOpen(true);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const filteredReplacements = replacements.filter(rep => {
    const searchLower = searchTerm.toLowerCase();
    const vehName = `${rep.vehicle?.nopol} ${rep.vehicle?.brand} ${rep.vehicle?.model}`.toLowerCase();
    const spName = rep.sparepart?.name?.toLowerCase() || '';
    const workshopText = rep.workshop_name?.toLowerCase() || '';
    const notesText = rep.notes?.toLowerCase() || '';
    return vehName.includes(searchLower) || spName.includes(searchLower) || workshopText.includes(searchLower) || notesText.includes(searchLower);
  });

  if (authLoading || dataLoading) return <DashboardLayout>Loading...</DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Riwayat Pergantian</h2>
          <p className="text-slate-500">Catat setiap kali Anda mengganti sparepart kendaraan</p>
        </div>
        <button onClick={() => setIsFormOpen(true)} className="btn-primary whitespace-nowrap">
          + Catat Pergantian
        </button>
      </div>

      {isFormOpen && (
        <div className="card mb-8 border-t-4 border-t-blue-600">
          <h3 className="text-lg font-bold mb-4">Form Input Pergantian Sparepart</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Pilih Kendaraan</label>
              <select 
                value={formData.vehicle_id} 
                onChange={(e) => setFormData({...formData, vehicle_id: e.target.value, sparepart_id: ''})} 
                className="input-field" 
                required
              >
                <option value="">-- Pilih Kendaraan --</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>{v.nopol} - {v.brand} {v.model}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Pilih Sparepart</label>
              <select 
                value={formData.sparepart_id} 
                onChange={(e) => setFormData({...formData, sparepart_id: e.target.value})} 
                className="input-field disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed disabled:border-slate-200" 
                required
                disabled={!formData.vehicle_id}
              >
                <option value="">
                  {formData.vehicle_id ? "-- Pilih Sparepart --" : "-- Pilih Kendaraan Dulu --"}
                </option>
                {formData.vehicle_id && vehicles
                  .find(v => v.id === formData.vehicle_id)?.sparepart_settings
                  ?.map(setting => {
                    const sp = spareparts.find(s => s.id === setting.sparepart_id);
                    if (!sp) return null;
                    return (
                      <option key={sp.id} value={sp.id}>
                        {sp.name} (Ganti tiap {formatNumber(setting.replacement_km)} KM)
                      </option>
                    );
                  })}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                KM Saat Dipasang
                <InfoTooltip text="Angka yang tertera di Odometer kendaraan Anda saat baru saja mengganti sparepart ini." />
              </label>
              <input 
                type="text" 
                value={formatNumber(formData.km_installed)} 
                onChange={(e) => setFormData({...formData, km_installed: parseNumber(e.target.value)})} 
                className="input-field" 
                required 
                placeholder="Contoh: 15.200" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tanggal Dipasang</label>
              <input 
                type="date" 
                value={formData.date_installed} 
                onChange={(e) => setFormData({...formData, date_installed: e.target.value})} 
                className="input-field" 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Biaya (Rp) (Opsional)</label>
              <input 
                type="text" 
                value={formatNumber(formData.cost)} 
                onChange={(e) => setFormData({...formData, cost: parseNumber(e.target.value)})} 
                className="input-field" 
                placeholder="Contoh: 150.000" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Nama Bengkel (Opsional)</label>
              <input 
                type="text" 
                value={formData.workshop_name} 
                onChange={(e) => setFormData({...formData, workshop_name: e.target.value})} 
                className="input-field" 
                placeholder="Contoh: Bengkel AHASS / Mandiri" 
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Catatan (Opsional)</label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                className="input-field"
                placeholder="Contoh: Merk oli, nama bengkel, atau catatan lainnya..."
              />
            </div>
            <div className="md:col-span-2 flex justify-end gap-2 mt-4">
              <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Batal</button>
              <button type="submit" className="btn-primary">Simpan</button>
            </div>
          </form>
        </div>
      )}

      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold mb-4">Edit Riwayat</h3>
            <form onSubmit={handleEditSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">
                  KM Saat Dipasang
                  <InfoTooltip text="Angka yang tertera di Odometer kendaraan Anda saat baru saja mengganti sparepart ini." />
                </label>
                <input 
                  type="text" 
                  value={formatNumber(editFormData.km_installed)} 
                  onChange={(e) => setEditFormData({...editFormData, km_installed: parseNumber(e.target.value)})} 
                  className="input-field" 
                  required 
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Tanggal Dipasang</label>
                <input 
                  type="date" 
                  value={editFormData.date_installed} 
                  onChange={(e) => setEditFormData({...editFormData, date_installed: e.target.value})} 
                  className="input-field" 
                  required 
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Biaya (Rp) (Opsional)</label>
                <input 
                  type="text" 
                  value={formatNumber(editFormData.cost)} 
                  onChange={(e) => setEditFormData({...editFormData, cost: parseNumber(e.target.value)})} 
                  className="input-field" 
                  placeholder="Contoh: 150.000" 
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Nama Bengkel (Opsional)</label>
                <input 
                  type="text" 
                  value={editFormData.workshop_name} 
                  onChange={(e) => setEditFormData({...editFormData, workshop_name: e.target.value})} 
                  className="input-field" 
                  placeholder="Contoh: Bengkel AHASS / Mandiri" 
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Catatan (Opsional)</label>
                <textarea
                  rows={2}
                  value={editFormData.notes}
                  onChange={(e) => setEditFormData({...editFormData, notes: e.target.value})}
                  className="input-field"
                  placeholder="Contoh: Merk oli, nama bengkel, atau catatan lainnya..."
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

      <div className="mb-6">
        <div className="relative max-w-md">
          <i className="fa-solid fa-search text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
          <input 
            type="text" 
            placeholder="Cari riwayat ganti (Nopol, Kendaraan, Sparepart, Bengkel, Catatan)..." 
            className="input-field pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Desktop View */}
      <div className="hidden md:block bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-3 px-4 font-bold text-slate-700">Tanggal</th>
                <th className="py-3 px-4 font-bold text-slate-700">Kendaraan</th>
                <th className="py-3 px-4 font-bold text-slate-700">Sparepart</th>
                <th className="py-3 px-4 font-bold text-slate-700 text-right">KM Terpasang</th>
                <th className="py-3 px-4 font-bold text-slate-700">Bengkel</th>
                <th className="py-3 px-4 font-bold text-slate-700 text-right">Biaya</th>
                <th className="py-3 px-4 font-bold text-slate-700">Catatan</th>
                <th className="py-3 px-4 font-bold text-slate-700 text-center w-24 whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredReplacements.map((rep) => (
                <tr key={rep.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-3 px-4 text-slate-600 text-sm">{formatDate(rep.date_installed)}</td>
                  <td className="py-3 px-4 font-medium text-slate-800">{rep.vehicle?.nopol}</td>
                  <td className="py-3 px-4 text-slate-700">{rep.sparepart?.name}</td>
                  <td className="py-3 px-4 text-slate-600 text-right font-medium">{formatNumber(rep.km_installed)}</td>
                  <td className="py-3 px-4 text-slate-600 text-sm">{rep.workshop_name || '-'}</td>
                  <td className="py-3 px-4 text-slate-700 text-right font-medium whitespace-nowrap">
                    {rep.cost ? `Rp ${formatNumber(rep.cost)}` : '-'}
                  </td>
                  <td className="py-3 px-4 text-slate-600 text-sm max-w-xs break-words">{rep.notes || '-'}</td>
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <button 
                      onClick={() => openEditModal(rep)}
                      className="text-amber-500 hover:text-amber-700 mr-3" title="Edit"
                    >
                      <i className="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button 
                      onClick={() => handleDelete(rep.id)}
                      className="text-red-500 hover:text-red-700" title="Hapus"
                    >
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
              {filteredReplacements.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-500">
                    Belum ada riwayat pergantian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile View */}
      <div className="md:hidden space-y-4">
        {filteredReplacements.map((rep) => (
          <div key={rep.id} className="card space-y-3">
            <div className="flex justify-between items-start gap-2">
              <div>
                <h4 className="font-bold text-slate-800">{rep.vehicle?.nopol}</h4>
                <p className="text-xs text-slate-500">
                  {rep.vehicle?.brand} {rep.vehicle?.model}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                {rep.sparepart?.name}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-xs text-slate-400 block">Tanggal</span>
                <span className="text-slate-700">{formatDate(rep.date_installed)}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Biaya</span>
                <span className="font-bold text-slate-800">
                  {rep.cost ? `Rp ${formatNumber(rep.cost)}` : '-'}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">KM Terpasang</span>
                <span className="text-slate-700">{formatNumber(rep.km_installed)} KM</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Bengkel</span>
                <span className="text-slate-700">{rep.workshop_name || '-'}</span>
              </div>
            </div>
            {rep.notes && <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded">{rep.notes}</p>}
            <div className="flex justify-end gap-4 pt-2 border-t border-slate-100">
              <button onClick={() => openEditModal(rep)} className="text-amber-500 hover:text-amber-700" title="Edit">
                <i className="fa-solid fa-pen-to-square"></i>
              </button>
              <button onClick={() => handleDelete(rep.id)} className="text-red-500 hover:text-red-700" title="Hapus">
                <i className="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>
        ))}
        {filteredReplacements.length === 0 && (
          <div className="card text-center py-8 text-slate-500">Belum ada riwayat pergantian.</div>
        )}
      </div>
    </DashboardLayout>
  );
}
