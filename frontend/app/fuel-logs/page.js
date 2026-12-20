"use client";

import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import Pagination from '../../components/Pagination';
import { fetchAPI } from '../../lib/api';
import { formatNumber, parseNumber } from '../../lib/utils';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';

const FUEL_TYPES = ['Pertalite', 'Pertamax', 'Pertamax Turbo', 'Pertamina Dex', 'Solar', 'Lainnya'];

const getFuelBadgeClass = (fuelType) => {
  switch (fuelType) {
    case 'Pertalite':
      return 'bg-emerald-100 text-emerald-700';
    case 'Pertamax':
      return 'bg-blue-100 text-blue-700';
    case 'Pertamax Turbo':
      return 'bg-red-100 text-red-700';
    case 'Pertamina Dex':
      return 'bg-purple-100 text-purple-700';
    case 'Solar':
      return 'bg-amber-100 text-amber-800';
    default:
      return 'bg-slate-100 text-slate-700';
  }
};

export default function FuelLogsPage() {
  const { user, loading: authLoading } = useAuth();
  const [fuelLogs, setFuelLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVehicle, setFilterVehicle] = useState('');
  const [filterFuelType, setFilterFuelType] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [formData, setFormData] = useState({
    vehicle_id: '',
    fuel_type: 'Pertalite',
    liters: '',
    cost: '',
    km_at_refuel: '',
    date_refueled: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const [editFormData, setEditFormData] = useState({
    id: '',
    vehicle_id: '',
    fuel_type: 'Pertalite',
    liters: '',
    cost: '',
    km_at_refuel: '',
    date_refueled: '',
    notes: '',
  });

  useEffect(() => {
    if (authLoading || !user) return;
    loadData();
  }, [authLoading, user]);

  const loadData = async () => {
    try {
      const [logsData, vehData] = await Promise.all([
        fetchAPI('/fuel-logs'),
        fetchAPI('/vehicles'),
      ]);
      setFuelLogs(logsData);
      setVehicles(vehData);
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
      await fetchAPI('/fuel-logs', {
        method: 'POST',
        body: JSON.stringify({
          vehicle_id: formData.vehicle_id,
          fuel_type: formData.fuel_type,
          liters: formData.liters !== '' ? parseFloat(formData.liters) : null,
          cost: parseInt(formData.cost, 10) || 0,
          km_at_refuel: formData.km_at_refuel !== '' ? parseInt(formData.km_at_refuel, 10) : null,
          date_refueled: formData.date_refueled,
          notes: formData.notes,
        }),
      });
      Swal.close();
      setIsFormOpen(false);
      setFormData({
        vehicle_id: '',
        fuel_type: 'Pertalite',
        liters: '',
        cost: '',
        km_at_refuel: '',
        date_refueled: new Date().toISOString().split('T')[0],
        notes: '',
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
      await fetchAPI(`/fuel-logs/${editFormData.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          vehicle_id: editFormData.vehicle_id,
          fuel_type: editFormData.fuel_type,
          liters: editFormData.liters !== '' ? parseFloat(editFormData.liters) : null,
          cost: parseInt(editFormData.cost, 10) || 0,
          km_at_refuel: editFormData.km_at_refuel !== '' ? parseInt(editFormData.km_at_refuel, 10) : null,
          date_refueled: editFormData.date_refueled,
          notes: editFormData.notes,
        }),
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
      text: 'Anda akan menghapus catatan BBM ini!',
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
        await fetchAPI(`/fuel-logs/${id}`, { method: 'DELETE' });
        Swal.close();
        loadData();
      } catch (err) {
        Swal.fire('Error', err.message, 'error');
      }
    }
  };

  const openEditModal = (log) => {
    setEditFormData({
      id: log.id,
      vehicle_id: log.vehicle_id,
      fuel_type: log.fuel_type,
      liters: log.liters !== null && log.liters !== undefined ? String(log.liters) : '',
      cost: log.cost !== null && log.cost !== undefined ? String(log.cost) : '',
      km_at_refuel: log.km_at_refuel !== null && log.km_at_refuel !== undefined ? String(log.km_at_refuel) : '',
      date_refueled: new Date(log.date_refueled).toISOString().split('T')[0],
      notes: log.notes || '',
    });
    setIsEditModalOpen(true);
  };

  const filteredLogs = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return fuelLogs.filter((log) => {
      const matchesVehicle = !filterVehicle || log.vehicle_id === filterVehicle;
      if (!matchesVehicle) return false;
      const matchesFuel = !filterFuelType || log.fuel_type === filterFuelType;
      if (!matchesFuel) return false;
      if (!q) return true;
      return (
        log.vehicle?.nopol?.toLowerCase().includes(q) ||
        log.vehicle?.brand?.toLowerCase().includes(q) ||
        log.vehicle?.model?.toLowerCase().includes(q) ||
        log.fuel_type?.toLowerCase().includes(q) ||
        log.notes?.toLowerCase().includes(q)
      );
    });
  }, [fuelLogs, searchTerm, filterVehicle, filterFuelType]);

  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLogs.slice(start, start + pageSize);
  }, [filteredLogs, currentPage, pageSize]);

  if (authLoading || dataLoading) return <DashboardLayout>Loading...</DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Pencatatan BBM</h2>
          <p className="text-slate-500">Catat transaksi pengisian bahan bakar per kendaraan</p>
        </div>
        <button onClick={() => setIsFormOpen(true)} className="btn-primary whitespace-nowrap">
          + Catat Pengisian BBM
        </button>
      </div>

      {isFormOpen && (
        <div className="card mb-8 border-t-4 border-t-blue-600">
          <h3 className="text-lg font-bold mb-4">Catat Pengisian BBM Baru</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Kendaraan</label>
              <select
                value={formData.vehicle_id}
                onChange={(e) => setFormData({ ...formData, vehicle_id: e.target.value })}
                className="input-field"
                required
              >
                <option value="">-- Pilih Kendaraan --</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.nopol} ({v.brand} {v.model})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Jenis BBM</label>
              <select
                value={formData.fuel_type}
                onChange={(e) => setFormData({ ...formData, fuel_type: e.target.value })}
                className="input-field"
                required
              >
                {FUEL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tanggal Pengisian</label>
              <input
                type="date"
                value={formData.date_refueled}
                onChange={(e) => setFormData({ ...formData, date_refueled: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Biaya BBM (Rp)</label>
              <input
                type="text"
                value={formatNumber(formData.cost)}
                onChange={(e) => setFormData({ ...formData, cost: parseNumber(e.target.value) })}
                className="input-field"
                placeholder="Contoh: 50.000"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Jumlah Liter (Opsional)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.liters}
                onChange={(e) => setFormData({ ...formData, liters: e.target.value })}
                className="input-field"
                placeholder="Contoh: 5.5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">KM Saat Isi BBM (Opsional)</label>
              <input
                type="text"
                value={formatNumber(formData.km_at_refuel)}
                onChange={(e) => setFormData({ ...formData, km_at_refuel: parseNumber(e.target.value) })}
                className="input-field"
                placeholder="Contoh: 12.500"
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3">
              <label className="block text-sm font-medium mb-1">Catatan (Opsional)</label>
              <input
                type="text"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="input-field"
                placeholder="Contoh: SPBU Pertamina / keterangan jenis BBM lainnya"
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3 flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button type="submit" className="btn-primary">
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filters */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <i className="fa-solid fa-search text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
          <input
            type="text"
            placeholder="Cari nopol, merek, jenis BBM, atau catatan..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="input-field pl-10"
          />
        </div>
        <select
          value={filterVehicle}
          onChange={(e) => {
            setFilterVehicle(e.target.value);
            setCurrentPage(1);
          }}
          className="input-field"
        >
          <option value="">Semua Kendaraan</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.nopol} ({v.brand} {v.model})
            </option>
          ))}
        </select>
        <select
          value={filterFuelType}
          onChange={(e) => {
            setFilterFuelType(e.target.value);
            setCurrentPage(1);
          }}
          className="input-field"
        >
          <option value="">Semua Jenis BBM</option>
          {FUEL_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {/* Desktop View */}
      <div className="hidden md:block bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-3 px-4 font-bold text-slate-700">Tanggal</th>
                <th className="py-3 px-4 font-bold text-slate-700">Kendaraan</th>
                <th className="py-3 px-4 font-bold text-slate-700">Jenis BBM</th>
                <th className="py-3 px-4 font-bold text-slate-700">Liter</th>
                <th className="py-3 px-4 font-bold text-slate-700">KM</th>
                <th className="py-3 px-4 font-bold text-slate-700">Biaya</th>
                <th className="py-3 px-4 font-bold text-slate-700">Catatan</th>
                <th className="py-3 px-4 font-bold text-slate-700 text-center w-24 whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {paginatedLogs.map((log) => (
                <tr key={log.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-3 px-4 text-sm text-slate-600 whitespace-nowrap">
                    {new Date(log.date_refueled).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-800">{log.vehicle?.nopol}</div>
                    <div className="text-xs text-slate-500">
                      {log.vehicle?.brand} {log.vehicle?.model}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getFuelBadgeClass(log.fuel_type)}`}>
                      {log.fuel_type}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-700">
                    {log.liters !== null && log.liters !== undefined ? `${log.liters} L` : '-'}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-700">
                    {log.km_at_refuel !== null && log.km_at_refuel !== undefined
                      ? `${formatNumber(log.km_at_refuel)} KM`
                      : '-'}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800 whitespace-nowrap">
                    Rp {formatNumber(log.cost || 0)}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-600 max-w-xs truncate" title={log.notes || ''}>
                    {log.notes || '-'}
                  </td>
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <button
                      onClick={() => openEditModal(log)}
                      className="text-amber-500 hover:text-amber-700 mr-3"
                      title="Edit"
                    >
                      <i className="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button
                      onClick={() => handleDelete(log.id)}
                      className="text-red-500 hover:text-red-700"
                      title="Hapus"
                    >
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-500">
                    Belum ada catatan pengisian BBM.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile View */}
      <div className="md:hidden space-y-4">
        {paginatedLogs.map((log) => (
          <div key={log.id} className="card space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-bold text-slate-800">{log.vehicle?.nopol}</h4>
                <p className="text-xs text-slate-500">
                  {log.vehicle?.brand} {log.vehicle?.model}
                </p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getFuelBadgeClass(log.fuel_type)}`}>
                {log.fuel_type}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-xs text-slate-400 block">Tanggal</span>
                <span className="text-slate-700">
                  {new Date(log.date_refueled).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Biaya</span>
                <span className="font-bold text-slate-800">Rp {formatNumber(log.cost || 0)}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Liter</span>
                <span className="text-slate-700">
                  {log.liters !== null && log.liters !== undefined ? `${log.liters} L` : '-'}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">KM</span>
                <span className="text-slate-700">
                  {log.km_at_refuel !== null && log.km_at_refuel !== undefined
                    ? `${formatNumber(log.km_at_refuel)} KM`
                    : '-'}
                </span>
              </div>
            </div>
            {log.notes && <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded">{log.notes}</p>}
            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                onClick={() => openEditModal(log)}
                className="px-3 py-2 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors"
                title="Edit"
                aria-label="Edit"
              >
                <i className="fa-solid fa-pen-to-square"></i>
              </button>
              <button
                onClick={() => handleDelete(log.id)}
                className="px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                title="Hapus"
                aria-label="Hapus"
              >
                <i className="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>
        ))}
        {filteredLogs.length === 0 && (
          <div className="card text-center py-8 text-slate-500">Belum ada catatan pengisian BBM.</div>
        )}
      </div>

      <Pagination
        totalItems={filteredLogs.length}
        currentPage={currentPage}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
      />

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">Edit Catatan BBM</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Kendaraan</label>
                <select
                  value={editFormData.vehicle_id}
                  onChange={(e) => setEditFormData({ ...editFormData, vehicle_id: e.target.value })}
                  className="input-field"
                  required
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.nopol} ({v.brand} {v.model})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Jenis BBM</label>
                  <select
                    value={editFormData.fuel_type}
                    onChange={(e) => setEditFormData({ ...editFormData, fuel_type: e.target.value })}
                    className="input-field"
                    required
                  >
                    {FUEL_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={editFormData.date_refueled}
                    onChange={(e) => setEditFormData({ ...editFormData, date_refueled: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Biaya (Rp)</label>
                  <input
                    type="text"
                    value={formatNumber(editFormData.cost)}
                    onChange={(e) => setEditFormData({ ...editFormData, cost: parseNumber(e.target.value) })}
                    className="input-field"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:col-span-2">
                  <div>
                    <label className="block text-sm font-medium mb-1">Liter</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={editFormData.liters}
                      onChange={(e) => setEditFormData({ ...editFormData, liters: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">KM</label>
                    <input
                      type="text"
                      value={formatNumber(editFormData.km_at_refuel)}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, km_at_refuel: parseNumber(e.target.value) })
                      }
                      className="input-field"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Catatan</label>
                <input
                  type="text"
                  value={editFormData.notes}
                  onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
