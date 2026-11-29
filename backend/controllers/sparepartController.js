const { Sparepart, Replacement, User } = require('../models');
const { sendEmail } = require('../utils/mailer');

const escapeHtml = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

exports.getAllSpareparts = async (req, res) => {
  try {
    const spareparts = await Sparepart.findAll({ order: [['name', 'ASC']] });
    res.json(spareparts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createSparepart = async (req, res) => {
  try {
    const { name, type, default_interval_km } = req.body;
    const parsedDefaultInterval =
      default_interval_km !== undefined && default_interval_km !== '' && default_interval_km !== null
        ? parseInt(default_interval_km, 10)
        : null;

    const sparepart = await Sparepart.create({
      name,
      type: type || 'All',
      default_interval_km: parsedDefaultInterval !== null && !isNaN(parsedDefaultInterval) ? parsedDefaultInterval : null
    });
    res.status(201).json(sparepart);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateSparepart = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, default_interval_km } = req.body;
    
    const sparepart = await Sparepart.findByPk(id);
    if (!sparepart) {
      return res.status(404).json({ error: 'Sparepart not found' });
    }

    sparepart.name = name;
    if (type) sparepart.type = type;
    if (default_interval_km !== undefined) {
      const parsedDefaultInterval =
        default_interval_km !== '' && default_interval_km !== null
          ? parseInt(default_interval_km, 10)
          : null;
      sparepart.default_interval_km =
        parsedDefaultInterval !== null && !isNaN(parsedDefaultInterval) ? parsedDefaultInterval : null;
    }
    await sparepart.save();
    
    res.json(sparepart);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteSparepart = async (req, res) => {
  try {
    const { id } = req.params;
    
    const sparepart = await Sparepart.findByPk(id);
    if (!sparepart) {
      return res.status(404).json({ error: 'Sparepart not found' });
    }

    const replacementCount = await Replacement.count({ where: { sparepart_id: id } });
    if (replacementCount > 0) {
      return res.status(400).json({ error: 'Tidak dapat menghapus sparepart karena terdapat riwayat pergantian terkait.' });
    }

    await sparepart.destroy();
    res.json({ message: 'Sparepart deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.requestSparepart = async (req, res) => {
  try {
    const { name, type, notes } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Nama sparepart wajib diisi' });
    }

    const requester = await User.findByPk(req.user.id, {
      attributes: ['id', 'name', 'email']
    });
    if (!requester) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }

    const admin = await User.findOne({
      where: { is_admin: true },
      attributes: ['id', 'name', 'email']
    });
    if (!admin || !admin.email) {
      return res.status(404).json({ error: 'User admin belum tersedia untuk menerima request.' });
    }

    const partName = name.trim();
    const partType = type || 'All';
    const typeLabel =
      partType === 'Motor' ? 'Khusus Motor' : partType === 'Mobil' ? 'Khusus Mobil' : 'Semua Tipe (Motor & Mobil)';

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b;">
        <h2 style="color: #1e40af; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">
          Request Tambahan Sparepart
        </h2>
        <p>Halo <strong>${escapeHtml(admin.name)}</strong>,</p>
        <p>Ada pengajuan penambahan master sparepart baru dari pengguna aplikasi <strong>Vehicle Part</strong>:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; background: #f8fafc; border-radius: 8px;">
          <tr>
            <td style="padding: 10px 14px; font-weight: bold; width: 160px; border-bottom: 1px solid #e2e8f0;">Nama Sparepart</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0;">${escapeHtml(partName)}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; font-weight: bold; border-bottom: 1px solid #e2e8f0;">Tipe Kendaraan</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0;">${escapeHtml(typeLabel)}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; font-weight: bold; border-bottom: 1px solid #e2e8f0;">Diajukan Oleh</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0;">${escapeHtml(requester.name)} (${escapeHtml(requester.email)})</td>
          </tr>
          ${notes && notes.trim() ? `
          <tr>
            <td style="padding: 10px 14px; font-weight: bold;">Catatan</td>
            <td style="padding: 10px 14px;">${escapeHtml(notes.trim())}</td>
          </tr>
          ` : ''}
        </table>
        <p style="font-size: 13px; color: #64748b;">
          Silakan login ke aplikasi Vehicle Part sebagai Admin untuk menambahkan sparepart ini jika disetujui.
        </p>
      </div>
    `;

    await sendEmail(
      admin.email,
      `[Vehicle Part] Request Tambahan Sparepart: ${partName}`,
      htmlContent
    );

    res.json({ message: 'Request sparepart berhasil dikirim ke email admin.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
