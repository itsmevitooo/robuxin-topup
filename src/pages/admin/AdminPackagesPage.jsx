import { useState } from 'react';
import { Plus, Trash2, Tag, Save } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatIDR } from '../../data/mockData';

export default function AdminPackagesPage() {
  const {
    packages,
    addPackage,
    updatePackage,
    deletePackage,
    vouchers,
    addVoucher,
    toggleVoucher,
    deleteVoucher,
    adminSettings,
    updateAdminSettings,
    deliveryMethods,
    updateDeliveryMethod,
    adminUser,
  } = useStore();
  const isOwner = adminUser?.role === 'Owner';

  const [newPkg, setNewPkg] = useState({
    amount: '',
    price: '',
    costPrice: '',
    discountPercent: 0,
  });

  const [newVoucher, setNewVoucher] = useState({ code: '', discount: '', minPurchase: '' });
  const [stockForm, setStockForm] = useState({
    robuxRate: adminSettings.robuxRate || 135,
    stockAvailable: adminSettings.stockAvailable,
    dailyQueueCapacity: adminSettings.dailyQueueCapacity,
    defaultGatewayFee: adminSettings.defaultGatewayFee,
  });
  const [savedMsg, setSavedMsg] = useState('');

  const handleAddPkg = (e) => {
    e.preventDefault();
    if (!newPkg.amount || !newPkg.price) return;
    addPackage({
      amount: Number(newPkg.amount),
      price: Number(newPkg.price),
      costPrice: Number(newPkg.costPrice || Math.round(Number(newPkg.price) * 0.82)),
      discountPercent: Number(newPkg.discountPercent || 0),
    });
    setNewPkg({ amount: '', price: '', costPrice: '', discountPercent: 0 });
  };

  const handleAddVoucher = async (e) => {
    e.preventDefault();
    if (!newVoucher.code || !newVoucher.discount) return;
    await addVoucher(newVoucher.code, newVoucher.discount, newVoucher.minPurchase || 0);
    setNewVoucher({ code: '', discount: '', minPurchase: '' });
  };

  const handleSaveStock = (e) => {
    e.preventDefault();
    updateAdminSettings({
      ...(isOwner ? { robuxRate: Number(stockForm.robuxRate) } : {}),
      stockAvailable: Number(stockForm.stockAvailable),
      dailyQueueCapacity: Number(stockForm.dailyQueueCapacity),
      defaultGatewayFee: Number(stockForm.defaultGatewayFee),
    });
    setSavedMsg('Pengaturan rate, stok & kapasitas berhasil disimpan.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <div className="row g-4">
      {/* Left: Packages CRUD */}
      <div className="col-lg-8">
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white py-3">
            <h6 className="mb-0 fw-bold">Daftar Paket Robux</h6>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Nominal</th>
                  <th>Harga Jual</th>
                  <th>Harga Modal</th>
                  <th>Diskon (%)</th>
                  <th>Status</th>
                  <th className="text-end">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {packages.map((pkg) => (
                  <tr key={pkg.id}>
                    <td className="fw-bold">{pkg.amount.toLocaleString('id-ID')} R$</td>
                    <td>{formatIDR(pkg.price)}</td>
                    <td className="text-muted">
                      {isOwner ? formatIDR(pkg.costPrice) : 'Terkunci'}
                    </td>
                    <td>{pkg.discountPercent}%</td>
                    <td>
                      <button
                        type="button"
                        disabled={!isOwner}
                        onClick={() => updatePackage(pkg.id, { active: !pkg.active })}
                        className={`badge border-0 ${
                          pkg.active
                            ? 'bg-success-subtle text-success'
                            : 'bg-secondary-subtle text-secondary'
                        }`}
                        style={{ cursor: isOwner ? 'pointer' : 'not-allowed' }}
                      >
                        {pkg.active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="text-end">
                      {isOwner ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => deletePackage(pkg.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : (
                        <span className="badge bg-light text-muted">Owner</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Package Form */}
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white py-3">
            <h6 className="mb-0 fw-bold">Tambah Paket Robux Baru</h6>
          </div>
          <div className="card-body">
            <form onSubmit={handleAddPkg} className="row g-3">
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Nominal (R$)</label>
                <input
                  type="number"
                  className="form-control form-control-sm"
                  placeholder="1500"
                  value={newPkg.amount}
                  onChange={(e) => setNewPkg({ ...newPkg, amount: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Harga Jual (Rp)</label>
                <input
                  type="number"
                  className="form-control form-control-sm"
                  placeholder="195000"
                  value={newPkg.price}
                  onChange={(e) => setNewPkg({ ...newPkg, price: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Harga Modal (Rp)</label>
                <input
                  type="number"
                  className="form-control form-control-sm"
                  placeholder="160000"
                  value={newPkg.costPrice}
                  onChange={(e) => setNewPkg({ ...newPkg, costPrice: e.target.value })}
                />
              </div>
              <div className="col-md-3 d-flex align-items-end">
                <button type="submit" className="btn btn-primary btn-sm w-100">
                  <Plus size={15} /> Tambah Paket
                </button>
              </div>
            </form>
          </div>
        </div>
        {/* Separate Rate Settings: Via Gamepass vs Via Gift */}
        <div className="card border-0 shadow-sm mt-4">
          <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h6 className="mb-0 fw-bold">Pengaturan Rate &amp; Metode Pengiriman (Gamepass vs Gift)</h6>
            <span className="badge bg-primary-subtle text-primary">Real-Time ke Pembeli</span>
          </div>
          <div className="card-body">
            <div className="row g-3">
              {deliveryMethods.map((dm) => (
                <div className="col-md-6" key={dm.id}>
                  <div className="p-3 border rounded-3 bg-light h-100">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <strong className="text-dark">{dm.name}</strong>
                      <div className="form-check form-switch mb-0">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={dm.active}
                          onChange={() => updateDeliveryMethod(dm.id, { active: !dm.active })}
                        />
                      </div>
                    </div>

                    <div className="mb-2">
                      <label className="form-label small fw-semibold mb-1">
                        Rate per 1 Robux (Rp)
                      </label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={dm.ratePerRobux}
                        onChange={(e) =>
                          updateDeliveryMethod(dm.id, {
                            ratePerRobux: Number(e.target.value || 0),
                          })
                        }
                      />
                    </div>

                    <div className="small text-muted mb-2">{dm.eta}</div>

                    <div className="bg-white p-2 rounded-2 border small">
                      <div className="fw-semibold text-primary mb-1">Simulasi Harga:</div>
                      <div className="d-flex justify-content-between">
                        <span>100 R$</span>
                        <strong>{formatIDR(100 * dm.ratePerRobux)}</strong>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span>500 R$</span>
                        <strong>{formatIDR(500 * dm.ratePerRobux)}</strong>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span>1.000 R$</span>
                        <strong>{formatIDR(1000 * dm.ratePerRobux)}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Stock, Queue & Vouchers */}
      <div className="col-lg-4">
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white py-3">
            <h6 className="mb-0 fw-bold">Stok &amp; Kapasitas Antrean</h6>
          </div>
          <div className="card-body">
            <form onSubmit={handleSaveStock}>
              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label className="form-label small fw-semibold mb-0">
                    Rate x 1 Robux (Rp)
                  </label>
                  {!isOwner && (
                    <span className="badge bg-light text-muted">Khusus Owner</span>
                  )}
                </div>
                <input
                  type="number"
                  className="form-control form-control-sm"
                  value={stockForm.robuxRate}
                  disabled={!isOwner}
                  onChange={(e) =>
                    setStockForm({ ...stockForm, robuxRate: e.target.value })
                  }
                />
                <small className="text-muted">
                  Digunakan untuk perhitungan nominal kustom di halaman pembeli.
                </small>
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Stok Robux Tersedia</label>
                <input
                  type="number"
                  className="form-control form-control-sm"
                  value={stockForm.stockAvailable}
                  onChange={(e) =>
                    setStockForm({ ...stockForm, stockAvailable: e.target.value })
                  }
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Kapasitas Antrean Harian</label>
                <input
                  type="number"
                  className="form-control form-control-sm"
                  value={stockForm.dailyQueueCapacity}
                  onChange={(e) =>
                    setStockForm({ ...stockForm, dailyQueueCapacity: e.target.value })
                  }
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Biaya Gateway Default (Rp)</label>
                <input
                  type="number"
                  className="form-control form-control-sm"
                  value={stockForm.defaultGatewayFee}
                  onChange={(e) =>
                    setStockForm({ ...stockForm, defaultGatewayFee: e.target.value })
                  }
                />
              </div>
              {savedMsg && <div className="alert alert-success py-2 small">{savedMsg}</div>}
              <button type="submit" className="btn btn-primary btn-sm w-100">
                <Save size={14} /> Simpan Pengaturan
              </button>
            </form>
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white py-3">
            <h6 className="mb-0 fw-bold d-flex align-items-center gap-2">
              <Tag size={16} className="text-primary" /> Kode Voucher
            </h6>
          </div>
          <div className="card-body">
            <div className="d-flex flex-column gap-2 mb-3">
              {vouchers.map((v) => (
                <div
                  key={v.id}
                  className="d-flex justify-content-between align-items-center p-2 bg-light rounded-2"
                >
                  <div>
                    <div className="fw-bold small">{v.code}</div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      Potongan {formatIDR(v.discount)}
                      {Number(v.minPurchase || 0) > 0
                        ? ` • Min. ${formatIDR(v.minPurchase)}`
                        : ''}
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleVoucher(v.id)}
                      className={`badge border-0 ${
                        v.active ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'
                      }`}
                      style={{ cursor: 'pointer' }}
                    >
                      {v.active ? 'Aktif' : 'Off'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-link text-danger p-0"
                      onClick={() => deleteVoucher(v.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddVoucher} className="d-flex flex-column gap-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Kode (cth: DISKON20)"
                value={newVoucher.code}
                onChange={(e) => setNewVoucher({ ...newVoucher, code: e.target.value })}
              />
              <input
                type="number"
                className="form-control form-control-sm"
                placeholder="Potongan Rp"
                value={newVoucher.discount}
                onChange={(e) => setNewVoucher({ ...newVoucher, discount: e.target.value })}
              />
              <input
                type="number"
                className="form-control form-control-sm"
                placeholder="Minimum Pembelian Rp (opsional)"
                value={newVoucher.minPurchase}
                onChange={(e) => setNewVoucher({ ...newVoucher, minPurchase: e.target.value })}
              />
              <button type="submit" className="btn btn-outline-primary btn-sm">
                <Plus size={14} /> Tambah Voucher
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
