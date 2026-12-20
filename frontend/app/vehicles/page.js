"use client";

import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { fetchAPI } from '../../lib/api';
import { formatNumber, parseNumber } from '../../lib/utils';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import InfoTooltip from '../../components/InfoTooltip';

export default function Vehicles() {
  const { user, loading: authLoading } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [spareparts, setSpareparts] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDealerNew, setIsDealerNew] = useState(false);
  const [dealerPurchaseDate, setDealerPurchaseDate] = useState('');
  const [formData, setFormData] = useState({
    nopol: '', type: 'Motor', brand: '', model: '', current_km: '', km_harian: '', sparepart_settings: []
  });

  // Modal for Update KM
  const [isUpdateKmOpen, setIsUpdateKmOpen] = useState(false);
  const [updateKmData, setUpdateKmData] = useState({ id: '', current_km: '' });

  // Modal for Edit Vehicle
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    id: '', nopol: '', type: 'Motor', brand: '', model: '', current_km: '', km_harian: '', sparepart_settings: [], original_sparepart_ids: []
  });

  // Modal for Interval KM Calculator
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [calcIsEdit, setCalcIsEdit] = useState(false);
  const [calcData, setCalcData] = useState({
    km_harian: '',
    periodValue: '1',
    periodUnit: 'year', // 'year' | 'month' | 'day'
    targetSparepartId: ''
  });

  useEffect(() => {
    if (authLoading || !user) return;
    loadVehicles();
  }, [authLoading, user]);

  const loadVehicles = async () => {
    try {
      const [vehiclesData, sparepartsData] = await Promise.all([
        fetchAPI('/vehicles'),
        fetchAPI('/spareparts')
      ]);
      setVehicles(vehiclesData);
      setSpareparts(sparepartsData);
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
      await fetchAPI('/vehicles', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          current_km: parseInt(formData.current_km) || 0,
          km_harian: parseInt(formData.km_harian) || 0,
          is_dealer_new: isDealerNew,
          dealer_purchase_date: isDealerNew ? dealerPurchaseDate : null,
          sparepart_settings: (formData.sparepart_settings || []).filter(
            (s) => s.replacement_km !== '' && s.replacement_km !== null && parseInt(s.replacement_km, 10) > 0
          )
        })
      });
      Swal.close();
      setIsFormOpen(false);
      setIsDealerNew(false);
      setDealerPurchaseDate('');
      setFormData({ nopol: '', type: 'Motor', brand: '', model: '', current_km: '', km_harian: '', sparepart_settings: [] });
      loadVehicles();
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    Swal.fire({ title: 'Menyimpan...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
      await fetchAPI(`/vehicles/${editFormData.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          nopol: editFormData.nopol,
          type: editFormData.type,
          brand: editFormData.brand,
          model: editFormData.model,
          current_km: parseInt(editFormData.current_km) || 0,
          km_harian: parseInt(editFormData.km_harian) || 0,
          sparepart_settings: (editFormData.sparepart_settings || []).filter(
            (s) => s.replacement_km !== '' && s.replacement_km !== null && parseInt(s.replacement_km, 10) > 0
          )
        })
      });
      Swal.close();
      setIsEditFormOpen(false);
      loadVehicles();
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handleUpdateKm = async (e) => {
    e.preventDefault();
    Swal.fire({ title: 'Menyimpan...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
      await fetchAPI(`/vehicles/${updateKmData.id}/km`, {
        method: 'PUT',
        body: JSON.stringify({ current_km: parseInt(updateKmData.current_km) })
      });
      Swal.close();
      setIsUpdateKmOpen(false);
      loadVehicles();
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Apakah Anda yakin?',
      text: "Anda akan menghapus kendaraan ini!",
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
        await fetchAPI(`/vehicles/${id}`, {
          method: 'DELETE'
        });
        Swal.close();
        loadVehicles();
      } catch (err) {
        if (err.message.includes('riwayat')) {
          Swal.fire('Peringatan', 'Kendaraan tidak dapat dihapus karena masih ada riwayat pergantian sparepart yang terkait dengan kendaraan ini.', 'warning');
        } else {
          Swal.fire('Error', err.message, 'error');
        }
      }
    }
  };

  const openUpdateKm = (vehicle) => {
    setUpdateKmData({ id: vehicle.id, current_km: vehicle.current_km });
    setIsUpdateKmOpen(true);
  };

  const openEditForm = (vehicle) => {
    setEditFormData({
      id: vehicle.id,
      nopol: vehicle.nopol,
      type: vehicle.type,
      brand: vehicle.brand,
      model: vehicle.model,
      current_km: vehicle.current_km,
      km_harian: vehicle.km_harian || 0,
      sparepart_settings: vehicle.sparepart_settings || [],
      original_sparepart_ids: (vehicle.sparepart_settings || []).map(s => s.sparepart_id)
    });
    setIsEditFormOpen(true);
  };

  const handleSettingChange = (sparepartId, field, value, isEdit = false) => {
    const targetState = isEdit ? editFormData : formData;
    const setTargetState = isEdit ? setEditFormData : setFormData;
    
    let newSettings = [...(targetState.sparepart_settings || [])];
    const index = newSettings.findIndex(s => s.sparepart_id === sparepartId);
    
    if (index >= 0) {
      newSettings[index][field] = value === '' ? '' : parseNumber(value);
    } else {
      const newSetting = { sparepart_id: sparepartId, replacement_km: '', last_km_installed: '' };
      newSetting[field] = value === '' ? '' : parseNumber(value);
      newSettings.push(newSetting);
    }
    
    setTargetState({ ...targetState, sparepart_settings: newSettings });
  };

  const getSettingValue = (sparepartId, field, isEdit = false) => {
    const targetState = isEdit ? editFormData : formData;
    const setting = (targetState.sparepart_settings || []).find(s => s.sparepart_id === sparepartId);
    return setting && setting[field] !== undefined && setting[field] !== null && setting[field] !== '' ? formatNumber(setting[field]) : '';
  };

  const promptDealerPurchaseDate = async (initialDate) => {
    const defaultDate = initialDate || new Date().toISOString().split('T')[0];
    const { isConfirmed, value } = await Swal.fire({
      title: 'Tanggal Pembelian / Pemakaian Pertama',
      html: `
        <p class="text-sm text-slate-600 mb-3">
          Tanggal ini akan digunakan sebagai tanggal awal pada riwayat ganti sparepart otomatis.
        </p>
        <input id="swal-dealer-date" type="date" value="${defaultDate}" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
      `,
      showCancelButton: true,
      confirmButtonText: 'Simpan Tanggal',
      cancelButtonText: 'Batal',
      focusConfirm: false,
      preConfirm: () => {
        const inputEl = document.getElementById('swal-dealer-date');
        if (!inputEl || !inputEl.value) {
          Swal.showValidationMessage('Tanggal pembelian/pemakaian pertama wajib diisi');
          return false;
        }
        return inputEl.value;
      }
    });

    if (isConfirmed && value) {
      return value;
    }
    return null;
  };

  const handleDealerToggle = async (checked) => {
    if (checked) {
      const chosenDate = await promptDealerPurchaseDate(dealerPurchaseDate);
      if (!chosenDate) {
        return;
      }
      setDealerPurchaseDate(chosenDate);
    } else {
      setDealerPurchaseDate('');
    }

    setIsDealerNew(checked);
    const compatibleParts = spareparts.filter((sp) => sp.type === 'All' || sp.type === formData.type);
    let newSettings = [...(formData.sparepart_settings || [])];

    compatibleParts.forEach((sp) => {
      const idx = newSettings.findIndex((s) => s.sparepart_id === sp.id);
      if (checked) {
        if (idx >= 0) {
          newSettings[idx] = { ...newSettings[idx], last_km_installed: '0' };
        } else {
          newSettings.push({ sparepart_id: sp.id, replacement_km: '', last_km_installed: '0' });
        }
      } else if (idx >= 0 && newSettings[idx].last_km_installed === '0') {
        newSettings[idx] = { ...newSettings[idx], last_km_installed: '' };
      }
    });

    setFormData({ ...formData, sparepart_settings: newSettings });
  };

  const handleChangeDealerDate = async () => {
    const chosenDate = await promptDealerPurchaseDate(dealerPurchaseDate);
    if (chosenDate) {
      setDealerPurchaseDate(chosenDate);
    }
  };

  const openCalculator = (isEdit = false) => {
    const activeKmHarian = isEdit ? editFormData.km_harian : formData.km_harian;
    setCalcIsEdit(isEdit);
    setCalcData({
      km_harian: activeKmHarian !== undefined && activeKmHarian !== null ? String(activeKmHarian) : '',
      periodValue: '1',
      periodUnit: 'year',
      targetSparepartId: ''
    });
    setIsCalcOpen(true);
  };

  const getCalculatedIntervalKm = () => {
    const dailyKm = parseInt(calcData.km_harian, 10) || 0;
    const periodVal = parseFloat(calcData.periodValue) || 0;
    const multiplier = calcData.periodUnit === 'year' ? 365 : calcData.periodUnit === 'month' ? 30 : 1;
    return Math.round(dailyKm * periodVal * multiplier);
  };

  const handleApplyCalculator = (e) => {
    e.preventDefault();
    const resultKm = getCalculatedIntervalKm();
    if (!calcData.targetSparepartId || resultKm <= 0) return;
    handleSettingChange(calcData.targetSparepartId, 'replacement_km', String(resultKm), calcIsEdit);
    setIsCalcOpen(false);
  };

  if (authLoading || dataLoading) return <DashboardLayout>Loading...</DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Daftar Kendaraan</h2>
          <p className="text-slate-500">Kelola data kendaraan Anda</p>
        </div>
        <button onClick={() => setIsFormOpen(true)} className="btn-primary whitespace-nowrap">
          + Tambah Kendaraan
        </button>
      </div>

      {isFormOpen && (
        <div className="card mb-8 border-t-4 border-t-blue-600">
          <h3 className="text-lg font-bold mb-4">Tambah Kendaraan Baru</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nomor Polisi</label>
              <input type="text" value={formData.nopol} onChange={(e) => setFormData({...formData, nopol: e.target.value})} className="input-field" required placeholder="B 1234 ABC" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tipe Kendaraan</label>
              <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="input-field" required>
                <option value="Motor">Motor</option>
                <option value="Mobil">Mobil</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Merk (Brand)</label>
              <input type="text" value={formData.brand} onChange={(e) => setFormData({...formData, brand: e.target.value})} className="input-field" required placeholder="Honda, Toyota, dsb" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Model</label>
              <input type="text" value={formData.model} onChange={(e) => setFormData({...formData, model: e.target.value})} className="input-field" required placeholder="Vario, Avanza, dsb" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">KM Saat Ini</label>
              <input type="text" inputMode="numeric" value={formatNumber(formData.current_km)} onChange={(e) => setFormData({...formData, current_km: parseNumber(e.target.value)})} className="input-field" required placeholder="Misal: 15.000" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Estimasi KM Harian
                <InfoTooltip text="Perkiraan jarak tempuh rata-rata kendaraan setiap harinya. Digunakan sistem untuk memprediksi kapan Anda harus ganti sparepart." />
              </label>
              <input type="text" inputMode="numeric" value={formatNumber(formData.km_harian)} onChange={(e) => setFormData({...formData, km_harian: parseNumber(e.target.value)})} className="input-field" required placeholder="Misal: 50" />
            </div>
            
            <div className="md:col-span-2 mt-4 pt-4 border-t border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div>
                  <h4 className="font-bold text-slate-700">Setting Interval Ganti Sparepart (Per KM)</h4>
                  <p className="text-sm text-slate-500">Kosongkan Interval KM jika tidak ingin mendapatkan reminder untuk sparepart tersebut.</p>
                </div>
                <button
                  type="button"
                  onClick={() => openCalculator(false)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap"
                >
                  <i className="fa-solid fa-calculator"></i>
                  Kalkulator Interval KM
                </button>
              </div>
              <div className="p-3 mb-4 rounded-lg border border-blue-200 bg-blue-50/60">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isDealerNew}
                    onChange={(e) => handleDealerToggle(e.target.checked)}
                    className="mt-0.5 w-4 h-4 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                  />
                  <div>
                    <span className="block text-sm font-medium text-slate-800">
                      Kendaraan baru dari dealer (isi semua KM Terakhir Ganti = 0)
                    </span>
                    <span className="block text-xs text-slate-500 mt-0.5">
                      Alat bantu agar tidak perlu mengisi 0 satu per satu. Sparepart yang Interval KM-nya dikosongkan tidak akan dibuatkan riwayat ganti.
                    </span>
                  </div>
                </label>
                {isDealerNew && dealerPurchaseDate && (
                  <div className="mt-2.5 pt-2.5 border-t border-blue-200/70 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-800">
                    <span>
                      <i className="fa-solid fa-calendar-check mr-1.5"></i>
                      Tgl pembelian/pemakaian pertama:{' '}
                      <strong>
                        {new Date(dealerPurchaseDate).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={handleChangeDealerDate}
                      className="text-blue-700 font-semibold hover:underline"
                    >
                      Ubah Tanggal
                    </button>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {spareparts.filter(sp => sp.type === 'All' || sp.type === formData.type).map(sp => (
                  <div key={sp.id} className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <label className="block font-bold text-slate-700 mb-2 line-clamp-1" title={sp.name}>{sp.name}</label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">
                          Interval KM
                          <InfoTooltip text="Batas jarak tempuh (KM) anjuran sebelum sparepart ini harus diganti lagi." />
                        </label>
                        <input 
                          type="text"
                          inputMode="numeric"
                          value={getSettingValue(sp.id, 'replacement_km', false)}
                          onChange={(e) => handleSettingChange(sp.id, 'replacement_km', e.target.value, false)}
                          className="w-full text-sm p-2 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                          placeholder={sp.default_interval_km ? `Misal: ${formatNumber(sp.default_interval_km)}` : 'Misal: 2000'}
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">
                          KM Terakhir Ganti
                          <InfoTooltip text="Angka di Odometer saat Anda terakhir kali mengganti part ini. Isi dengan 0 jika masih bawaan pabrik." />
                        </label>
                        <input 
                          type="text"
                          inputMode="numeric"
                          value={getSettingValue(sp.id, 'last_km_installed', false)}
                          onChange={(e) => handleSettingChange(sp.id, 'last_km_installed', e.target.value, false)}
                          className="w-full text-sm p-2 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                          placeholder="Misal: 15000"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-2 flex justify-end gap-2 mt-4">
              <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Batal</button>
              <button type="submit" className="btn-primary">Simpan</button>
            </div>
          </form>
        </div>
      )}

      {isEditFormOpen && (
        <div className="card mb-8 border-t-4 border-t-amber-500">
          <h3 className="text-lg font-bold mb-4">Edit Kendaraan</h3>
          <form onSubmit={handleEditSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nomor Polisi</label>
              <input type="text" value={editFormData.nopol} onChange={(e) => setEditFormData({...editFormData, nopol: e.target.value})} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tipe Kendaraan</label>
              <select value={editFormData.type} onChange={(e) => setEditFormData({...editFormData, type: e.target.value})} className="input-field" required>
                <option value="Motor">Motor</option>
                <option value="Mobil">Mobil</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Merk (Brand)</label>
              <input type="text" value={editFormData.brand} onChange={(e) => setEditFormData({...editFormData, brand: e.target.value})} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Model</label>
              <input type="text" value={editFormData.model} onChange={(e) => setEditFormData({...editFormData, model: e.target.value})} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">KM Saat Ini</label>
              <input type="text" inputMode="numeric" value={formatNumber(editFormData.current_km)} onChange={(e) => setEditFormData({...editFormData, current_km: parseNumber(e.target.value)})} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Estimasi KM Harian
                <InfoTooltip text="Perkiraan jarak tempuh rata-rata kendaraan setiap harinya. Digunakan sistem untuk memprediksi kapan Anda harus ganti sparepart." />
              </label>
              <input type="text" inputMode="numeric" value={formatNumber(editFormData.km_harian)} onChange={(e) => setEditFormData({...editFormData, km_harian: parseNumber(e.target.value)})} className="input-field" required />
            </div>

            <div className="md:col-span-2 mt-4 pt-4 border-t border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div>
                  <h4 className="font-bold text-slate-700">Setting Interval Ganti Sparepart (Per KM)</h4>
                  <p className="text-sm text-slate-500">Kosongkan jika tidak ingin mendapatkan reminder untuk sparepart tersebut.</p>
                </div>
                <button
                  type="button"
                  onClick={() => openCalculator(true)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap"
                >
                  <i className="fa-solid fa-calculator"></i>
                  Kalkulator Interval KM
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {spareparts.filter(sp => sp.type === 'All' || sp.type === editFormData.type).map(sp => {
                  const isNewSetting = !(editFormData.original_sparepart_ids || []).includes(sp.id);
                  return (
                    <div key={sp.id} className="bg-amber-50/50 p-3 rounded-lg border border-amber-100">
                      <label className="block font-bold text-slate-700 mb-2 line-clamp-1" title={sp.name}>{sp.name}</label>
                      <div className={`grid ${isNewSetting ? 'grid-cols-2 gap-2' : 'grid-cols-1'}`}>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">
                            Interval KM
                            <InfoTooltip text="Batas jarak tempuh (KM) anjuran sebelum sparepart ini harus diganti lagi." />
                          </label>
                          <input 
                            type="text"
                            inputMode="numeric"
                            value={getSettingValue(sp.id, 'replacement_km', true)}
                            onChange={(e) => handleSettingChange(sp.id, 'replacement_km', e.target.value, true)}
                            className="w-full text-sm p-2 border border-slate-300 rounded focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
                            placeholder={sp.default_interval_km ? `Misal: ${formatNumber(sp.default_interval_km)}` : 'Misal: 2000'}
                          />
                        </div>
                        {isNewSetting && (
                          <div>
                            <label className="block text-xs text-slate-500 mb-1">
                              KM Terakhir Ganti
                              <InfoTooltip text="Angka di Odometer saat Anda terakhir kali mengganti part ini. Isi dengan 0 jika masih bawaan pabrik." />
                            </label>
                            <input 
                              type="text"
                              inputMode="numeric"
                              value={getSettingValue(sp.id, 'last_km_installed', true)}
                              onChange={(e) => handleSettingChange(sp.id, 'last_km_installed', e.target.value, true)}
                              className="w-full text-sm p-2 border border-slate-300 rounded focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
                              placeholder="Misal: 15000"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-2 flex justify-end gap-2 mt-4">
              <button type="button" onClick={() => setIsEditFormOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Batal</button>
              <button type="submit" className="btn-primary bg-amber-500 hover:bg-amber-600">Update Kendaraan</button>
            </div>
          </form>
        </div>
      )}

      {isUpdateKmOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold mb-4">Update KM Terkini</h3>
            <form onSubmit={handleUpdateKm}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">KM Kendaraan</label>
                <input type="text" inputMode="numeric" value={formatNumber(updateKmData.current_km)} onChange={(e) => setUpdateKmData({...updateKmData, current_km: parseNumber(e.target.value)})} className="input-field" required />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setIsUpdateKmOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Batal</button>
                <button type="submit" className="btn-primary">Update</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isCalcOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <i className="fa-solid fa-calculator text-blue-600"></i>
                Kalkulator Interval KM
              </h3>
              <button
                type="button"
                onClick={() => setIsCalcOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <form onSubmit={handleApplyCalculator} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Estimasi KM Harian</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumber(calcData.km_harian)}
                  onChange={(e) => setCalcData({ ...calcData, km_harian: parseNumber(e.target.value) })}
                  className="input-field"
                  placeholder="Misal: 50"
                  required
                />
                {(!calcData.km_harian || parseInt(calcData.km_harian, 10) === 0) && (
                  <p className="text-xs text-amber-600 mt-1">
                    Isi Estimasi KM Harian untuk menghitung perkiraan interval.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Target Waktu</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={calcData.periodValue}
                    onChange={(e) => setCalcData({ ...calcData, periodValue: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Satuan</label>
                  <select
                    value={calcData.periodUnit}
                    onChange={(e) => setCalcData({ ...calcData, periodUnit: e.target.value })}
                    className="input-field"
                  >
                    <option value="year">Tahun (365 hari)</option>
                    <option value="month">Bulan (30 hari)</option>
                    <option value="day">Hari</option>
                  </select>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <span className="text-xs text-blue-600 font-medium block">Estimasi Interval KM</span>
                <span className="text-2xl font-bold text-blue-800">
                  {formatNumber(getCalculatedIntervalKm())} KM
                </span>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Terapkan ke Sparepart (Opsional)</label>
                <select
                  value={calcData.targetSparepartId}
                  onChange={(e) => setCalcData({ ...calcData, targetSparepartId: e.target.value })}
                  className="input-field"
                >
                  <option value="">-- Pilih Sparepart untuk langsung diisi --</option>
                  {spareparts
                    .filter((sp) => sp.type === 'All' || sp.type === (calcIsEdit ? editFormData.type : formData.type))
                    .map((sp) => (
                      <option key={sp.id} value={sp.id}>
                        {sp.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCalcOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  disabled={!calcData.targetSparepartId || getCalculatedIntervalKm() <= 0}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Terapkan ke Sparepart
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicles.map((v) => (
          <div key={v.id} className="card hover:shadow-md transition-shadow flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-full uppercase">
                  {v.type}
                </span>
                <h3 className="text-xl font-bold mt-2">{v.nopol}</h3>
              </div>
              <div className="flex gap-3 md:gap-2">
                <button
                  onClick={() => openEditForm(v)}
                  className="p-2.5 md:p-1 rounded-lg bg-amber-50 md:bg-transparent text-amber-600 md:text-amber-500 hover:bg-amber-100 md:hover:bg-transparent md:hover:text-amber-700 transition-colors"
                  title="Edit Kendaraan"
                  aria-label="Edit Kendaraan"
                >
                  <i className="fa-solid fa-pen-to-square"></i>
                </button>
                <button
                  onClick={() => handleDelete(v.id)}
                  className="p-2.5 md:p-1 rounded-lg bg-red-50 md:bg-transparent text-red-600 md:text-red-500 hover:bg-red-100 md:hover:bg-transparent md:hover:text-red-700 transition-colors"
                  title="Hapus Kendaraan"
                  aria-label="Hapus Kendaraan"
                >
                  <i className="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>
            <div className="text-slate-600 text-sm space-y-1 mb-4 flex-1">
              <p>Merk: <span className="font-medium text-slate-900">{v.brand}</span></p>
              <p>Model: <span className="font-medium text-slate-900">{v.model}</span></p>
              <p>KM Terkini: <span className="font-bold text-blue-600">{formatNumber(v.current_km)}</span></p>
              <p>KM Harian: <span className="font-medium text-slate-900">{formatNumber(v.km_harian || 0)}</span></p>
              {v.last_update_current_km && (
                <p>Update KM Terakhir: <span className="font-medium text-slate-900">{new Date(v.last_update_current_km).toLocaleDateString('id-ID')}</span></p>
              )}
            </div>
            <button onClick={() => openUpdateKm(v)} className="w-full mt-auto text-center border border-blue-600 text-blue-600 hover:bg-blue-50 py-2 rounded-lg text-sm font-medium transition-colors">
              Update KM Saja
            </button>
          </div>
        ))}
        {vehicles.length === 0 && !isFormOpen && (
          <div className="col-span-full text-center py-12 text-slate-500">
            Belum ada kendaraan. Silakan tambah kendaraan Anda.
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
