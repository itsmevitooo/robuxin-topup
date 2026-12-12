import { useState } from 'react';
import { CreditCard, Bell, Shield, Users, BarChart3, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatIDR } from '../../data/mockData';

export default function AdminSettingsPage() {
  const {
    adminSettings,
    updateAdminSettings,
    updatePaymentChannel,
    uploadPaymentQr,
    addAdminRole,
    deleteAdminRole,
    orders,
    adminUser,
  } = useStore();
  const [roleTab, setRoleTab] = useState('all');
  const [timeoutMin, setTimeoutMin] = useState(adminSettings.invoiceTimeoutMinutes);
  const [savedNotice, setSavedNotice] = useState('');
  const [pendingQrFiles, setPendingQrFiles] = useState({});
  const [qrStatus, setQrStatus] = useState('');
  const [pmSaveStatus, setPmSaveStatus] = useState('');

  const handleSavePaymentMethods = async () => {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:4000';
    try {
      await Promise.all(
        adminSettings.paymentChannels.map((ch) =>
          fetch(`${apiBase}/api/admin/payment-methods/${ch.id}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-role': adminUser?.role || 'Owner',
            },
            body: JSON.stringify({
              active: ch.active,
              fee_type: ch.feeType || 'fixed',
              fee_value: ch.feeValue ?? ch.fee ?? 0,
              instruction: ch.instruction || '',
              account_number: ch.accountNumber || '',
              account_holder: ch.accountHolder || '',
            }),
          })
        )
      );
      setPmSaveStatus('Pengaturan metode pembayaran berhasil disimpan ke database.');
    } catch {
      setPmSaveStatus('Tersimpan di state lokal (server backend tidak terjangkau).');
    }
    setTimeout(() => setPmSaveStatus(''), 3000);
  };
  const [newRoleForm, setNewRoleForm] = useState({
    name: '',
    username: '',
    password: '',
    role: 'Admin',
  });

  const handleAddRole = (e) => {
    e.preventDefault();
    if (!newRoleForm.name.trim() || !newRoleForm.password.trim()) return;
    addAdminRole(newRoleForm);
    setNewRoleForm({ name: '', username: '', password: '', role: 'Admin' });
  };

  if (adminUser?.role !== 'Owner') {
    return (
      <div className="card border-0 shadow-sm">
        <div className="card-body p-5 text-center">
          <Shield size={40} className="text-primary mb-3" />
          <h5 className="fw-bold mb-2">Akses Terbatas (Khusus Owner)</h5>
          <p className="text-muted mb-0" style={{ maxWidth: 460, margin: '0 auto' }}>
            Pengaturan metode pembayaran, notifikasi WhatsApp/Email, manajemen role admin, dan
            laporan keuangan penuh hanya dapat diakses oleh role <strong>Owner</strong>.
          </p>
        </div>
      </div>
    );
  }

  const completedRevenue = orders
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => sum + o.total, 0);

  const handleQrUpload = async (channelId) => {
    const file = pendingQrFiles[channelId];
    const res = await uploadPaymentQr(channelId, file);
    setQrStatus(res.message);
    setTimeout(() => setQrStatus(''), 3000);
  };

  const handleSaveTimeout = (e) => {
    e.preventDefault();
    updateAdminSettings({ invoiceTimeoutMinutes: Number(timeoutMin) });
    setSavedNotice('Batas waktu invoice diperbarui.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  return (
    <div className="row g-4">
      {/* Payment & Timeout */}
      <div className="col-lg-6">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-header bg-white py-3 d-flex align-items-center gap-2">
            <CreditCard size={18} className="text-primary" />
            <h6 className="mb-0 fw-bold">Metode Pembayaran &amp; Invoice</h6>
          </div>
          <div className="card-body">
            <div className="d-flex flex-column gap-3 mb-4">
              {adminSettings.paymentChannels.map((ch) => (
                <div key={ch.id} className="p-3 border rounded-3 bg-light">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="fw-bold small">{ch.name}</div>
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={ch.active}
                        onChange={() => updatePaymentChannel(ch.id, { active: !ch.active })}
                      />
                    </div>
                  </div>

                  <div className="row g-2 mb-2">
                    <div className="col-6">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="No. Rekening / E-Wallet"
                        value={ch.accountNumber || ''}
                        onChange={(e) =>
                          updatePaymentChannel(ch.id, { accountNumber: e.target.value })
                        }
                      />
                    </div>
                    <div className="col-6">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Atas Nama Penerima"
                        value={ch.accountHolder || ''}
                        onChange={(e) =>
                          updatePaymentChannel(ch.id, { accountHolder: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="row g-2 mb-2">
                    <div className="col-5">
                      <select
                        className="form-select form-select-sm"
                        value={ch.feeType || 'fixed'}
                        onChange={(e) =>
                          updatePaymentChannel(ch.id, { feeType: e.target.value })
                        }
                      >
                        <option value="fixed">Biaya Tetap (Rp)</option>
                        <option value="percent">Persentase (%)</option>
                      </select>
                    </div>
                    <div className="col-7">
                      <input
                        type="number"
                        step="0.1"
                        className="form-control form-control-sm"
                        value={ch.feeValue ?? ch.fee}
                        onChange={(e) =>
                          updatePaymentChannel(ch.id, { feeValue: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    className="form-control form-control-sm mb-2"
                    placeholder="Instruksi pembayaran..."
                    value={ch.instruction || ''}
                    onChange={(e) =>
                      updatePaymentChannel(ch.id, { instruction: e.target.value })
                    }
                  />

                  {ch.type === 'qr' && (
                    <div>
                      <div className="d-flex align-items-center gap-2">
                        <input
                          type="file"
                          accept="image/*"
                          className="form-control form-control-sm"
                          onChange={(e) =>
                            setPendingQrFiles((prev) => ({
                              ...prev,
                              [ch.id]: e.target.files?.[0] || null,
                            }))
                          }
                        />
                        <button
                          type="button"
                          className="btn btn-primary btn-sm text-nowrap"
                          onClick={() => handleQrUpload(ch.id)}
                          disabled={!pendingQrFiles[ch.id]}
                        >
                          Upload QR
                        </button>
                        {ch.qrImageUrl && (
                          <img
                            src={ch.qrImageUrl}
                            alt="QR Preview"
                            style={{ width: 38, height: 38, objectFit: 'cover', borderRadius: 6 }}
                          />
                        )}
                      </div>
                      {qrStatus && <div className="text-success small mt-1">{qrStatus}</div>}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSavePaymentMethods}
              >
                Simpan Metode Pembayaran
              </button>
              {pmSaveStatus && <span className="text-success small">{pmSaveStatus}</span>}
            </div>

            <form onSubmit={handleSaveTimeout} className="d-flex gap-2 align-items-end">
              <div className="flex-grow-1">
                <label className="form-label small fw-semibold">Batas Waktu Invoice (Menit)</label>
                <input
                  type="number"
                  className="form-control form-control-sm"
                  value={timeoutMin}
                  onChange={(e) => setTimeoutMin(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Simpan
              </button>
            </form>
            {savedNotice && <div className="text-success small mt-2">{savedNotice}</div>}
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="col-lg-6">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-header bg-white py-3 d-flex align-items-center gap-2">
            <Bell size={18} className="text-primary" />
            <h6 className="mb-0 fw-bold">Notifikasi Otomatis (WhatsApp &amp; Email)</h6>
          </div>
          <div className="card-body">
            <div className="form-check form-switch mb-2">
              <input
                className="form-check-input"
                type="checkbox"
                checked={adminSettings.notifications.whatsappEnabled}
                onChange={(e) =>
                  updateAdminSettings({
                    notifications: {
                      ...adminSettings.notifications,
                      whatsappEnabled: e.target.checked,
                    },
                  })
                }
              />
              <label className="form-check-label small fw-semibold">
                Aktifkan Notifikasi WhatsApp
              </label>
            </div>
            <div className="form-check form-switch mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                checked={adminSettings.notifications.emailEnabled}
                onChange={(e) =>
                  updateAdminSettings({
                    notifications: {
                      ...adminSettings.notifications,
                      emailEnabled: e.target.checked,
                    },
                  })
                }
              />
              <label className="form-check-label small fw-semibold">
                Aktifkan Notifikasi Email
              </label>
            </div>

            <label className="form-label small fw-semibold">Template Pesan WhatsApp</label>
            <textarea
              rows={3}
              className="form-control form-control-sm"
              value={adminSettings.notifications.waTemplate}
              onChange={(e) =>
                updateAdminSettings({
                  notifications: {
                    ...adminSettings.notifications,
                    waTemplate: e.target.value,
                  },
                })
              }
            />
          </div>
        </div>
      </div>

      {/* Admin Roles & Security */}
      <div className="col-lg-6">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-header bg-white py-3 d-flex align-items-center gap-2">
            <Users size={18} className="text-primary" />
            <h6 className="mb-0 fw-bold">Manajemen Role Admin</h6>
          </div>
          <div className="card-body">
            <div className="btn-group btn-group-sm mb-3">
              {['all', 'Owner', 'Admin'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`btn ${roleTab === tab ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setRoleTab(tab)}
                >
                  {tab === 'all' ? 'Semua' : tab}
                </button>
              ))}
            </div>

            <table className="table table-sm align-middle mb-3">
              <thead className="table-light">
                <tr>
                  <th>Nama &amp; Username</th>
                  <th>Role</th>
                  <th className="text-end">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {adminSettings.adminRoles
                  .filter((a) => roleTab === 'all' || a.role === roleTab)
                  .map((a) => (
                    <tr key={a.id}>
                      <td>
                        <div className="fw-semibold small">{a.name}</div>
                        <small className="text-muted">@{a.username || a.email}</small>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            a.role === 'Owner'
                              ? 'bg-primary text-white'
                              : 'bg-primary-subtle text-primary'
                          }`}
                        >
                          {a.role}
                        </span>
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => deleteAdminRole(a.id)}
                          disabled={a.username === adminUser?.username}
                          title="Hapus user"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>

            <form onSubmit={handleAddRole} className="row g-2 mb-3">
              <div className="col-md-3">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Nama"
                  value={newRoleForm.name}
                  onChange={(e) => setNewRoleForm({ ...newRoleForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-3">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Username"
                  value={newRoleForm.username}
                  onChange={(e) => setNewRoleForm({ ...newRoleForm, username: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-2">
                <input
                  type="password"
                  className="form-control form-control-sm"
                  placeholder="Password"
                  value={newRoleForm.password}
                  onChange={(e) => setNewRoleForm({ ...newRoleForm, password: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-2">
                <select
                  className="form-select form-select-sm"
                  value={newRoleForm.role}
                  onChange={(e) => setNewRoleForm({ ...newRoleForm, role: e.target.value })}
                >
                  <option value="Admin">Admin</option>
                  <option value="Owner">Owner</option>
                </select>
              </div>
              <div className="col-md-2">
                <button type="submit" className="btn btn-primary btn-sm w-100">
                  Tambah
                </button>
              </div>
            </form>

            <div className="p-3 bg-light rounded-2 d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-2">
                <Shield size={18} className="text-primary" />
                <div>
                  <div className="fw-semibold small">Autentikasi 2 Faktor (2FA)</div>
                  <small className="text-muted">Wajib untuk seluruh akun admin</small>
                </div>
              </div>
              <div className="form-check form-switch mb-0">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={adminSettings.security.twoFactorEnabled}
                  onChange={(e) =>
                    updateAdminSettings({
                      security: {
                        ...adminSettings.security,
                        twoFactorEnabled: e.target.checked,
                      },
                    })
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Support Contact Settings */}
      <div className="col-lg-12">
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white py-3">
            <h6 className="mb-0 fw-bold">Pengaturan Kontak &amp; Jam Operasional (Halaman Bantuan)</h6>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Nomor WhatsApp CS</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={adminSettings.supportContact?.whatsapp || ''}
                  onChange={(e) =>
                    updateAdminSettings({
                      supportContact: {
                        ...adminSettings.supportContact,
                        whatsapp: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Email Dukungan</label>
                <input
                  type="email"
                  className="form-control form-control-sm"
                  value={adminSettings.supportContact?.email || ''}
                  onChange={(e) =>
                    updateAdminSettings({
                      supportContact: {
                        ...adminSettings.supportContact,
                        email: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Jam Operasional</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={adminSettings.supportContact?.hours || ''}
                  onChange={(e) =>
                    updateAdminSettings({
                      supportContact: {
                        ...adminSettings.supportContact,
                        hours: e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Summary & Activity Log */}
      <div className="col-lg-6">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-header bg-white py-3 d-flex align-items-center gap-2">
            <BarChart3 size={18} className="text-primary" />
            <h6 className="mb-0 fw-bold">Laporan Keuangan &amp; Log Aktivitas</h6>
          </div>
          <div className="card-body">
            <div className="row g-2 mb-3">
              <div className="col-6">
                <div className="p-3 bg-primary-subtle rounded-3">
                  <small className="text-primary fw-semibold">Pendapatan Selesai</small>
                  <div className="fw-bold fs-5 text-dark">{formatIDR(completedRevenue)}</div>
                </div>
              </div>
              <div className="col-6">
                <div className="p-3 bg-light rounded-3">
                  <small className="text-muted fw-semibold">Estimasi Profit Bersih</small>
                  <div className="fw-bold fs-5 text-success">
                    {formatIDR(Math.round(completedRevenue * 0.18))}
                  </div>
                </div>
              </div>
            </div>

            <h6 className="small fw-bold text-muted mb-2">Log Aktivitas Terbaru</h6>
            <div className="d-flex flex-column gap-2" style={{ maxHeight: 160, overflowY: 'auto' }}>
              {adminSettings.activityLogs.map((log) => (
                <div key={log.id} className="small border-bottom pb-1">
                  <span className="text-muted me-2">{log.time}</span>
                  <strong>{log.actor}:</strong> {log.action}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
