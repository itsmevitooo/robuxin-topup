import { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import {
  INITIAL_ORDERS,
  INITIAL_SAVED_USERNAMES,
  ROBUX_PACKAGES,
  DELIVERY_METHODS,
  PAYMENT_METHODS,
  STORE_STATS,
} from '../data/mockData';
import { ADMIN_ACCOUNTS, normalizePhone } from '../utils/authHelpers';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const INITIAL_REVIEWS = [
  {
    id: 1,
    invoice_code: 'INV-20261207-001',
    rating: 5,
    comment:
      'Tampilan webnya bersih banget dan gampang dipahami. Baru pertama kali beli via Gamepass, panduannya jelas jadi langsung berhasil!',
    masked_name: 'ra***d',
    robux_amount: 1000,
    method_name: 'Via Gamepass',
    moderation_status: 'published',
    created_at: '2026-12-07T09:00:00+07:00',
  },
  {
    id: 2,
    invoice_code: 'INV-20261207-002',
    rating: 5,
    comment:
      'Prosesnya cepat banget, kurang dari 10 menit Robux sudah diproses. CS juga ramah pas ditanya soal status pesanan.',
    masked_name: 'na***t',
    robux_amount: 500,
    method_name: 'Via Username (Group Payout)',
    moderation_status: 'published',
    created_at: '2026-12-07T10:00:00+07:00',
  },
];

const StoreContext = createContext(null);

const INITIAL_PACKAGES = ROBUX_PACKAGES.map((p) => ({
  ...p,
  costPrice: Math.round(p.price * 0.82),
  discountPercent: 0,
  active: true,
}));

const INITIAL_VOUCHERS = [
  { id: 'v1', code: 'RBXBARU', discount: 5000, active: true, usageCount: 42 },
  { id: 'v2', code: 'HEMAT10', discount: 10000, active: true, usageCount: 19 },
];

const INITIAL_DELIVERY_METHODS = [
  {
    id: 'gamepass',
    name: 'Via Gamepass',
    ratePerRobux: 135,
    eta: '5–7 Hari Pending Roblox',
    taxNote: 'Pajak Roblox 30% (atur harga sesuai panduan)',
    shortDesc:
      'Buat Gamepass di game/place Anda, lalu kirimkan tautannya. Aman tanpa perlu login akun.',
    requiresGamepass: true,
    active: true,
  },
  {
    id: 'gift',
    name: 'Via Gift',
    ratePerRobux: 145,
    eta: 'Instan (5–15 Menit)',
    taxNote: 'Tanpa potongan pajak (0%)',
    shortDesc:
      'Pengiriman langsung via Gift item/gamepass instan tanpa masa pending.',
    requiresGamepass: false,
    active: true,
  },
];

const INITIAL_ADMIN_SETTINGS = {
  robuxRate: 135,
  stockAvailable: STORE_STATS.stockAvailable,
  dailyQueueCapacity: 50,
  defaultGatewayFee: 1000,
  invoiceTimeoutMinutes: 60,
  paymentChannels: PAYMENT_METHODS.map((pm) => ({
    ...pm,
    type: pm.id === 'qris' ? 'qr' : pm.id.startsWith('va_') ? 'bank' : 'ewallet',
    accountNumber:
      pm.id === 'va_bca'
        ? '1234567890'
        : pm.id === 'va_mandiri'
        ? '0987654321098'
        : pm.id === 'ewallet_dana'
        ? '081234567890'
        : '',
    accountHolder: pm.id === 'qris' ? 'Robuxin Official' : 'PT Robuxin Indonesia',
    feeType: 'fixed',
    feeValue: pm.fee,
    qrImageUrl: '',
    instruction:
      pm.id === 'qris'
        ? 'Scan kode QR menggunakan aplikasi E-Wallet atau M-Banking Anda, lalu klik Saya Sudah Bayar.'
        : pm.id.startsWith('va_')
        ? 'Transfer ke Nomor Rekening di atas sesuai nominal, lalu klik Saya Sudah Bayar.'
        : 'Kirim ke nomor E-Wallet di atas, lalu klik Saya Sudah Bayar.',
    active: true,
  })),
  notifications: {
    whatsappEnabled: true,
    emailEnabled: true,
    waTemplate:
      'Halo {username}, pesanan {invoice} sebesar {robux} Robux telah berstatus: {status}.',
    emailTemplate: 'Terima kasih telah berbelanja di Robuxin. Invoice {invoice} Anda kini {status}.',
  },
  security: {
    twoFactorEnabled: true,
    sessionTimeoutMinutes: 30,
  },
  supportContact: {
    whatsapp: '+62 812-3456-7890',
    email: 'support@robuxin.id',
    hours: '08.00 – 23.00 WIB',
  },
  adminRoles: [],
  activityLogs: [],
};

export function StoreProvider({ children }) {
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('Robuxin_orders');
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [savedUsernames, setSavedUsernames] = useState(() => {
    try {
      const saved = localStorage.getItem('Robuxin_usernames');
      return saved ? JSON.parse(saved) : INITIAL_SAVED_USERNAMES;
    } catch {
      return INITIAL_SAVED_USERNAMES;
    }
  });

  const [packages, setPackages] = useState(() => {
    try {
      const saved = localStorage.getItem('Robuxin_packages');
      return saved ? JSON.parse(saved) : INITIAL_PACKAGES;
    } catch {
      return INITIAL_PACKAGES;
    }
  });
  const [vouchers, setVouchers] = useState(INITIAL_VOUCHERS);
  const [deliveryMethods, setDeliveryMethods] = useState(() => {
    try {
      const saved = localStorage.getItem('robuxin_delivery_methods');
      return saved ? JSON.parse(saved) : INITIAL_DELIVERY_METHODS;
    } catch {
      return INITIAL_DELIVERY_METHODS;
    }
  });

  useEffect(() => {
    localStorage.setItem('robuxin_delivery_methods', JSON.stringify(deliveryMethods));
  }, [deliveryMethods]);
  const [adminSettings, setAdminSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('Robuxin_admin_settings');
      return saved ? JSON.parse(saved) : INITIAL_ADMIN_SETTINGS;
    } catch {
      return INITIAL_ADMIN_SETTINGS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('Robuxin_admin_settings', JSON.stringify(adminSettings));
    } catch {
      // Ignore quota errors for large DataURLs
    }
  }, [adminSettings]);
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = localStorage.getItem('Robuxin_reviews');
      return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
    } catch {
      return INITIAL_REVIEWS;
    }
  });

  useEffect(() => {
    localStorage.setItem('Robuxin_packages', JSON.stringify(packages));
  }, [packages]);

  useEffect(() => {
    localStorage.setItem('Robuxin_reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    // Hydrate live data from MySQL backend on mount
    fetch(`${API_URL}/api/packages`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.packages) {
          setPackages(
            data.packages.map((p) => ({
              id: p.id,
              amount: Number(p.amount),
              price: Number(p.price),
              costPrice: Number(p.cost_price || 0),
              discountPercent: Number(p.discount_percent || 0),
              active: Boolean(p.active),
            }))
          );
        }
      })
      .catch(() => {});

    fetch(`${API_URL}/api/delivery-methods`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.deliveryMethods) {
          setDeliveryMethods(
            data.deliveryMethods.map((m) => ({
              id: m.id,
              name: m.name,
              ratePerRobux: Number(m.rate_per_robux),
              eta: m.eta,
              taxNote: m.tax_note,
              shortDesc: m.short_desc,
              requiresGamepass: m.id === 'gamepass',
              active: Boolean(m.active),
            }))
          );
        }
      })
      .catch(() => {});

    fetch(`${API_URL}/api/payment-methods`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.paymentMethods) {
          setAdminSettings((prev) => ({
            ...prev,
            paymentChannels: data.paymentMethods.map((pm) => ({
              id: pm.id,
              code: pm.code,
              name: pm.name,
              type: pm.type,
              accountNumber: pm.account_number || '',
              accountHolder: pm.account_holder || '',
              feeType: pm.fee_type || 'fixed',
              feeValue: Number(pm.fee_value || 0),
              fee: Number(pm.fee_value || 0),
              qrImageUrl: pm.qr_image_url
                ? pm.qr_image_url.startsWith('http')
                  ? pm.qr_image_url
                  : `${API_URL}${pm.qr_image_url}`
                : '',
              instruction: pm.instruction || '',
              active: Boolean(pm.active),
            })),
          }));
        }
      })
      .catch(() => {});

    fetch(`${API_URL}/api/reviews/public`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.reviews) {
          setReviews(
            data.reviews.map((r) => ({ ...r, moderation_status: 'published' }))
          );
        }
      })
      .catch(() => {});

    fetch(`${API_URL}/api/settings/contact`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.supportContact) {
          setAdminSettings((prev) => ({
            ...prev,
            supportContact: data.supportContact,
          }));
        }
      })
      .catch(() => {});

    const socket = io(API_URL, { autoConnect: true, reconnectionAttempts: 2 });
    socket.on('reviews:updated', (payload) => {
      if (payload?.reviews) {
        setReviews((prev) => {
          const hiddenOrFlagged = prev.filter((r) => r.moderation_status !== 'published');
          const pubIds = new Set(payload.reviews.map((r) => r.invoice_code));
          const merged = [
            ...payload.reviews.map((r) => ({ ...r, moderation_status: 'published' })),
            ...hiddenOrFlagged.filter((r) => !pubIds.has(r.invoice_code)),
          ];
          return merged;
        });
      }
    });
    socket.on('orders:updated', (payload) => {
      if (payload?.invoice_code && payload?.status) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === payload.invoice_code ? { ...o, status: payload.status } : o
          )
        );
      }
    });
    socket.on('orders:deleted', (payload) => {
      if (payload?.invoice_code) {
        setOrders((prev) => prev.filter((o) => o.id !== payload.invoice_code));
      }
    });
    socket.on('packages:updated', (payload) => {
      if (payload?.packages) {
        setPackages(
          payload.packages.map((p) => ({
            id: p.id,
            amount: Number(p.amount),
            price: Number(p.price),
            costPrice: Number(p.cost_price || 0),
            discountPercent: Number(p.discount_percent || 0),
            active: Boolean(p.active),
          }))
        );
      }
    });
    socket.on('deliveryMethods:updated', (payload) => {
      if (payload?.deliveryMethods) {
        setDeliveryMethods(
          payload.deliveryMethods.map((m) => ({
            id: m.id,
            name: m.name,
            ratePerRobux: Number(m.rate_per_robux),
            eta: m.eta,
            taxNote: m.tax_note,
            shortDesc: m.short_desc,
            requiresGamepass: m.id === 'gamepass',
            active: Boolean(m.active),
          }))
        );
      }
    });
    const syncAllData = async () => {
    try {
      const [pkgRes, dmRes, pmRes, revRes, contactRes] = await Promise.all([
        fetch(`${API_URL}/api/packages`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${API_URL}/api/delivery-methods`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${API_URL}/api/payment-methods`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${API_URL}/api/reviews/public`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${API_URL}/api/settings/contact`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);

      if (pkgRes?.packages) {
        setPackages(
          pkgRes.packages.map((p) => ({
            id: p.id,
            amount: Number(p.amount),
            price: Number(p.price),
            costPrice: Number(p.cost_price || 0),
            discountPercent: Number(p.discount_percent || 0),
            active: Boolean(p.active),
          }))
        );
      }
      if (dmRes?.deliveryMethods) {
        setDeliveryMethods(
          dmRes.deliveryMethods.map((m) => ({
            id: m.id,
            name: m.name,
            ratePerRobux: Number(m.rate_per_robux),
            eta: m.eta,
            taxNote: m.tax_note,
            shortDesc: m.short_desc,
            requiresGamepass: m.id === 'gamepass',
            active: Boolean(m.active),
          }))
        );
      }
      if (pmRes?.paymentMethods) {
        setAdminSettings((prev) => ({
          ...prev,
          paymentChannels: pmRes.paymentMethods.map((pm) => ({
            id: pm.id,
            code: pm.code,
            name: pm.name,
            type: pm.type,
            accountNumber: pm.account_number || '',
            accountHolder: pm.account_holder || '',
            feeType: pm.fee_type || 'fixed',
            feeValue: Number(pm.fee_value || 0),
            fee: Number(pm.fee_value || 0),
            qrImageUrl: pm.qr_image_url
              ? pm.qr_image_url.startsWith('http')
                ? pm.qr_image_url
                : `${API_URL}${pm.qr_image_url}`
              : '',
            instruction: pm.instruction || '',
            active: Boolean(pm.active),
          })),
        }));
      }
      if (revRes?.reviews && !adminUser) {
        setReviews(revRes.reviews.map((r) => ({ ...r, moderation_status: 'published' })));
      }
      if (contactRes?.supportContact) {
        setAdminSettings((prev) => ({ ...prev, supportContact: contactRes.supportContact }));
      }

      if (adminUser) {
        const headers = { 'x-admin-role': adminUser.role };
        const [ordRes, admRevRes, vouRes] = await Promise.all([
          fetch(`${API_URL}/api/admin/orders`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch(`${API_URL}/api/admin/reviews`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch(`${API_URL}/api/admin/vouchers`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        ]);
        if (ordRes?.orders) {
          setOrders(
            ordRes.orders.map((o) => ({
              id: o.invoice_code,
              createdAt: o.created_at,
              username: o.roblox_username,
              contact: o.whatsapp_number,
              methodName: o.method_name,
              robuxAmount: Number(o.robux_amount),
              total: Number(o.total_idr),
              subtotal: Number(o.total_idr),
              gatewayFee: 0,
              discount: 0,
              status: o.status,
              paymentMethod: o.method_name,
            }))
          );
        }
        if (admRevRes?.reviews) {
          setReviews(admRevRes.reviews);
        }
        if (vouRes?.vouchers) {
          setVouchers(
            vouRes.vouchers.map((v) => ({
              id: v.id,
              code: v.code,
              discount: Number(v.discount_value),
              minPurchase: Number(v.min_purchase || 0),
              active: Boolean(v.active),
              usageCount: Number(v.used_count || 0),
            }))
          );
        }
      }
    } catch {
      // Ignore network errors
    }
  };

    return () => socket.disconnect();
  }, []);

  const [adminUser, setAdminUser] = useState(() => {
    try {
      localStorage.removeItem('Robuxin_admin_user');
      const saved = sessionStorage.getItem('Robuxin_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!adminUser) return;
    syncAllData();
    const interval = setInterval(syncAllData, 8000);
    const onFocus = () => syncAllData();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [adminUser]);

  const [buyerPhone, setBuyerPhone] = useState(() => {
    try {
      return localStorage.getItem('Robuxin_buyer_phone') || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    if (adminUser) {
      sessionStorage.setItem('Robuxin_admin_user', JSON.stringify(adminUser));
      if (adminUser.role === 'Owner') {
        fetch(`${API_URL}/api/admin/users`, {
          headers: { 'x-admin-role': 'Owner' },
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data?.users) {
              setAdminSettings((prev) => ({
                ...prev,
                adminRoles: data.users.map((u) => ({
                  id: u.id,
                  name: u.full_name,
                  username: u.username,
                  email: `${u.username}@robuxin.id`,
                  role: u.role,
                  active: Boolean(u.active),
                })),
              }));
            }
          })
          .catch(() => {});
      }
    } else {
      sessionStorage.removeItem('Robuxin_admin_user');
    }
  }, [adminUser]);

  useEffect(() => {
    if (buyerPhone) {
      localStorage.setItem('Robuxin_buyer_phone', buyerPhone);
    } else {
      localStorage.removeItem('Robuxin_buyer_phone');
    }
  }, [buyerPhone]);

  const loginAdmin = async (username, password) => {
    const cleanUser = username.trim();
    try {
      const res = await fetch(`${API_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUser, password }),
      });
      if (res.ok) {
        const data = await res.json();
        setAdminUser(data.user);
        return { ok: true, user: data.user };
      }
      if (res.status === 401 || res.status === 400) {
        const errData = await res.json().catch(() => ({}));
        return { ok: false, message: errData.message || 'Username atau password salah.' };
      }
    } catch {
      // Fallback local if backend offline
    }

    const list = adminSettings.adminRoles || [];
    const found =
      list.find((a) => a.active && a.username === cleanUser && a.password === password) ||
      ADMIN_ACCOUNTS.find((a) => a.username === cleanUser && a.password === password);
    if (!found) return { ok: false, message: 'Username atau password salah.' };
    const userObj = { username: found.username, name: found.name, role: found.role };
    setAdminUser(userObj);
    return { ok: true, user: userObj };
  };

  const addAdminRole = async ({ name, username, password, role }) => {
    const validRole = role === 'Owner' ? 'Owner' : 'Admin';
    const cleanUsername = (username || '').trim();
    if (!cleanUsername) return;

    let newId = `a-${Date.now()}`;
    try {
      const res = await fetch(`${API_URL}/api/admin/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-role': adminUser?.role || 'Owner',
        },
        body: JSON.stringify({
          username: cleanUsername,
          password,
          full_name: name.trim(),
          role: validRole,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.id) newId = data.id;
      }
    } catch {
      // Fallback local
    }

    setAdminSettings((prev) => ({
      ...prev,
      adminRoles: [
        ...(prev.adminRoles || []),
        {
          id: newId,
          name: name.trim(),
          username: cleanUsername,
          password,
          email: `${cleanUsername}@robuxin.id`,
          role: validRole,
          active: true,
        },
      ],
    }));
  };

  const deleteAdminRole = (id) => {
    setAdminSettings((prev) => ({
      ...prev,
      adminRoles: (prev.adminRoles || []).filter((a) => a.id !== id),
    }));
    fetch(`${API_URL}/api/admin/users/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-role': adminUser?.role || 'Owner' },
    }).catch(() => {});
  };

  const logoutAdmin = () => setAdminUser(null);

  const loginBuyer = (rawPhone) => {
    const normalized = normalizePhone(rawPhone);
    setBuyerPhone(normalized);
    return normalized;
  };

  const logoutBuyer = () => setBuyerPhone('');

  const submitReview = async ({ invoiceCode, rating, comment, maskedName }) => {
    const cleanInv = invoiceCode.trim().toUpperCase();
    const order = orders.find((o) => o.id.toUpperCase() === cleanInv);
    if (!order) {
      return { ok: false, message: 'Kode invoice tidak ditemukan dalam data pesanan.' };
    }
    if (reviews.some((r) => r.invoice_code.toUpperCase() === cleanInv)) {
      return { ok: false, message: 'Invoice ini sudah pernah memberikan ulasan.' };
    }

    const rawUser = order.username || 'user';
    const autoMasked =
      maskedName?.trim() ||
      (rawUser.length > 3 ? `${rawUser.slice(0, 2)}***${rawUser.slice(-1)}` : `${rawUser[0]}***`);

    // Try backend API first; fallback to local state if offline
    try {
      const res = await fetch(`${API_URL}/api/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoice_code: cleanInv,
          rating: Number(rating),
          comment: comment.trim(),
          masked_name: autoMasked,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (res.status === 404 || res.status === 409 || res.status === 400) {
          return { ok: false, message: data.message || 'Gagal mengirim ulasan.' };
        }
      }
    } catch {
      // Backend offline — proceed with local state fallback
    }

    const newReview = {
      id: Date.now(),
      invoice_code: cleanInv,
      rating: Number(rating),
      comment: comment.trim(),
      masked_name: autoMasked,
      robux_amount: order.robuxAmount,
      method_name: order.methodName,
      moderation_status: 'published',
      created_at: new Date().toISOString(),
    };
    setReviews((prev) => [newReview, ...prev]);
    return { ok: true, message: 'Terima kasih! Ulasan Anda berhasil dikirim.' };
  };

  const moderateReview = async (id, moderation_status) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, moderation_status } : r))
    );
    try {
      await fetch(`${API_URL}/api/admin/reviews/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-role': adminUser?.role || 'Admin',
        },
        body: JSON.stringify({ moderation_status }),
      });
    } catch {
      // Fallback local
    }
  };

  const deleteReview = async (id) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    try {
      await fetch(`${API_URL}/api/admin/reviews/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-role': adminUser?.role || 'Admin' },
      });
    } catch {
      // Fallback local
    }
  };

  const [draftOrder, setDraftOrder] = useState({
    robuxAmount: ROBUX_PACKAGES[2].amount,
    subtotal: ROBUX_PACKAGES[2].price,
    methodId: DELIVERY_METHODS[0].id,
  });

  useEffect(() => {
    localStorage.setItem('Robuxin_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('Robuxin_usernames', JSON.stringify(savedUsernames));
  }, [savedUsernames]);

  const createOrder = async (payload) => {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const seq = String(orders.length + 1).padStart(3, '0');
    const newId = `INV-${dateStr}-${seq}`;
    const expiresAt = new Date(
      now.getTime() + adminSettings.invoiceTimeoutMinutes * 60 * 1000
    ).toISOString();

    const selectedChannel = adminSettings.paymentChannels.find(
      (c) => c.id === payload.paymentMethodId || c.name === payload.paymentMethod
    );

    try {
      const res = await fetch(`${API_URL}/api/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoice_code: newId,
          roblox_username: payload.username,
          whatsapp_number: payload.contact,
          method_name: payload.methodName,
          robux_amount: payload.robuxAmount,
          subtotal: payload.subtotal,
          payment_method_id: payload.paymentMethodId || selectedChannel?.id || 'qris',
          voucher_code: payload.voucherCode || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, message: data.message || 'Gagal membuat pesanan ke server.' };
      }

      const newOrder = {
        id: data.invoice_code || newId,
        createdAt: now.toISOString(),
        expiresAt,
        status: 'waiting_payment',
        adminNote: '',
        proofUrl: '',
        refundReason: '',
        buyerConfirmedAt: null,
        accountNumber: data.account_number ?? selectedChannel?.accountNumber ?? '',
        accountHolder: data.account_holder ?? selectedChannel?.accountHolder ?? '',
        paymentType: selectedChannel?.type || 'qr',
        qrImageUrl: data.qr_image_url
          ? data.qr_image_url.startsWith('http')
            ? data.qr_image_url
            : `${API_URL}${data.qr_image_url}`
          : selectedChannel?.qrImageUrl || '',
        paymentInstruction: data.instruction || selectedChannel?.instruction || '',
        ...payload,
        gatewayFee: data.admin_fee ?? payload.gatewayFee,
        total: data.total_idr ?? payload.total,
      };

      setOrders((prev) => [newOrder, ...prev]);
      return { ok: true, order: newOrder };
    } catch {
      return {
        ok: false,
        message: 'Tidak dapat terhubung ke server backend. Pastikan server Node.js berjalan.',
      };
    }
  };

  const getOrderById = (id) => {
    if (!id) return null;
    return orders.find((o) => o.id.toLowerCase() === id.trim().toLowerCase()) || null;
  };

  const advanceOrderStatus = (invoiceId) => {
    const flow = ['waiting_payment', 'payment_received', 'processing', 'completed'];
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== invoiceId) return order;
        const idx = flow.indexOf(order.status);
        const nextStatus = idx >= 0 && idx < flow.length - 1 ? flow[idx + 1] : order.status;
        return { ...order, status: nextStatus };
      })
    );
  };

  const confirmBuyerPayment = async (invoiceId) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === invoiceId && o.status === 'waiting_payment'
          ? {
              ...o,
              status: 'waiting_verification',
              buyerConfirmedAt: new Date().toISOString(),
            }
          : o
      )
    );
    try {
      await fetch(`${API_URL}/api/orders/${invoiceId}/confirm-payment`, {
        method: 'POST',
      });
    } catch {
      // Fallback local
    }
  };

  const updateOrderAdmin = (invoiceId, updates) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === invoiceId ? { ...order, ...updates } : order))
    );
    if (updates.status) {
      fetch(`${API_URL}/api/admin/orders/${invoiceId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-role': adminUser?.role || 'Admin',
        },
        body: JSON.stringify({ status: updates.status }),
      }).catch(() => {});
    }
    setAdminSettings((prev) => ({
      ...prev,
      activityLogs: [
        {
          id: `l-${Date.now()}`,
          time: new Date().toISOString().slice(0, 16).replace('T', ' '),
          actor: 'Admin',
          action: `Update pesanan ${invoiceId} (${updates.status || 'detail'})`,
        },
        ...prev.activityLogs,
      ],
    }));
  };

  const addPackage = (pkg) => {
    setPackages((prev) => [
      ...prev,
      {
        id: `rbx-${Date.now()}`,
        popular: false,
        tag: null,
        active: true,
        ...pkg,
      },
    ]);
    fetch(`${API_URL}/api/admin/packages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-role': adminUser?.role || 'Owner',
      },
      body: JSON.stringify({
        amount: pkg.amount,
        price: pkg.price,
        cost_price: pkg.costPrice,
        discount_percent: pkg.discountPercent || 0,
      }),
    }).catch(() => {});
  };

  const updatePackage = (id, updates) => {
    setPackages((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    fetch(`${API_URL}/api/admin/packages/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-role': adminUser?.role || 'Owner',
      },
      body: JSON.stringify({
        account_number: updates.accountNumber,
        account_holder: updates.accountHolder,
        active: updates.active,
        price: updates.price,
        cost_price: updates.costPrice,
        discount_percent: updates.discountPercent,
      }),
    }).catch(() => {});
  };

  const deletePackage = (id) => {
    setPackages((prev) => prev.filter((p) => p.id !== id));
    fetch(`${API_URL}/api/admin/packages/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-role': adminUser?.role || 'Owner' },
    }).catch(() => {});
  };

  const addVoucher = async (code, discount, minPurchase = 0) => {
    const cleanCode = code.trim().toUpperCase();
    try {
      const res = await fetch(`${API_URL}/api/admin/vouchers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-role': adminUser?.role || 'Owner',
        },
        body: JSON.stringify({
          code: cleanCode,
          discount_type: 'fixed',
          discount_value: Number(discount),
          min_purchase: Number(minPurchase || 0),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setVouchers((prev) => [
          {
            id: data.id || `v-${Date.now()}`,
            code: cleanCode,
            discount: Number(discount),
            minPurchase: Number(minPurchase || 0),
            active: true,
            usageCount: 0,
          },
          ...prev,
        ]);
        return { ok: true };
      }
      if (res.status === 409 || res.status === 400) {
        return { ok: false, message: data.message };
      }
    } catch {
      // Fallback local
    }
    setVouchers((prev) => [
      ...prev,
      {
        id: `v-${Date.now()}`,
        code: cleanCode,
        discount: Number(discount),
        minPurchase: Number(minPurchase || 0),
        active: true,
        usageCount: 0,
      },
    ]);
    return { ok: true };
  };

  const toggleVoucher = (id) => {
    const target = vouchers.find((v) => v.id === id);
    const nextActive = target ? !target.active : true;
    setVouchers((prev) => prev.map((v) => (v.id === id ? { ...v, active: nextActive } : v)));
    fetch(`${API_URL}/api/admin/vouchers/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-role': adminUser?.role || 'Owner',
      },
      body: JSON.stringify({ active: nextActive }),
    }).catch(() => {});
  };

  const deleteVoucher = (id) => {
    setVouchers((prev) => prev.filter((v) => v.id !== id));
    fetch(`${API_URL}/api/admin/vouchers/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-role': adminUser?.role || 'Owner' },
    }).catch(() => {});
  };

  const validateVoucher = async (code, subtotal) => {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return { ok: false, message: 'Masukkan kode voucher.' };
    try {
      const res = await fetch(`${API_URL}/api/vouchers/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: cleanCode, subtotal: Number(subtotal) }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.valid) {
        return { ok: true, code: data.code, discount: data.discount_amount };
      }
      return { ok: false, message: data.message || 'Kode voucher tidak valid.' };
    } catch {
      const localV = vouchers.find((v) => v.code === cleanCode && v.active);
      if (!localV) return { ok: false, message: 'Kode voucher tidak ditemukan atau nonaktif.' };
      return { ok: true, code: localV.code, discount: Math.min(localV.discount, subtotal) };
    }
  };

  const updateAdminSettings = (partial) => {
    setAdminSettings((prev) => ({ ...prev, ...partial }));
    if (partial.supportContact) {
      fetch(`${API_URL}/api/admin/settings/contact`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-role': adminUser?.role || 'Owner',
        },
        body: JSON.stringify(partial.supportContact),
      }).catch(() => {});
    }
  };

  const updateDeliveryMethod = (id, updates) => {
    setDeliveryMethods((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updates } : m))
    );
    fetch(`${API_URL}/api/admin/delivery-methods/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-role': adminUser?.role || 'Owner',
      },
      body: JSON.stringify({
        rate_per_robux: updates.ratePerRobux,
        account_number: updates.accountNumber,
        account_holder: updates.accountHolder,
        active: updates.active,
        eta: updates.eta,
        short_desc: updates.shortDesc,
      }),
    }).catch(() => {});
  };

  const calculatePaymentFee = (subtotal, channel) => {
    if (!channel) return 0;
    if (channel.feeType === 'percent') {
      return Math.round((Number(subtotal) * Number(channel.feeValue || 0)) / 100);
    }
    return Number(channel.feeValue ?? channel.fee ?? 0);
  };

  const updatePaymentChannel = (id, updates) => {
    setAdminSettings((prev) => ({
      ...prev,
      paymentChannels: prev.paymentChannels.map((ch) =>
        ch.id === id ? { ...ch, ...updates } : ch
      ),
    }));
    fetch(`${API_URL}/api/admin/payment-methods/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-role': adminUser?.role || 'Owner',
      },
      body: JSON.stringify({
        account_number: updates.accountNumber,
        account_holder: updates.accountHolder,
        active: updates.active,
        fee_type: updates.feeType,
        fee_value: updates.feeValue,
        instruction: updates.instruction,
      }),
    }).catch(() => {});
  };

  const uploadPaymentQr = async (id, file) => {
    if (!file) return { ok: false, message: 'Pilih file gambar QR terlebih dahulu.' };

    // 1. Try uploading to Node.js + MySQL backend
    try {
      const formData = new FormData();
      formData.append('qr_image', file);
      const res = await fetch(`${API_URL}/api/admin/payment-methods/${id}/qr`, {
        method: 'POST',
        headers: { 'x-admin-role': adminUser?.role || 'Owner' },
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        const fullUrl = `${API_URL}${data.qr_image_url}`;
        updatePaymentChannel(id, { qrImageUrl: fullUrl });
        return { ok: true, message: 'Gambar QR berhasil diunggah ke database!' };
      }
    } catch {
      // Backend offline — fallback to local DataURL
    }

    // 2. Fallback: save as DataURL in local state
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        updatePaymentChannel(id, { qrImageUrl: reader.result });
        resolve({ ok: true, message: 'Gambar QR disimpan (mode lokal).' });
      };
      reader.readAsDataURL(file);
    });
  };

  const addSavedUsername = (username, note = 'Akun Roblox') => {
    const clean = username.trim();
    if (!clean) return;
    if (savedUsernames.some((u) => u.username.toLowerCase() === clean.toLowerCase())) return;
    setSavedUsernames((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, username: clean, note: note.trim() || 'Akun Roblox' },
    ]);
  };

  const removeSavedUsername = (id) => {
    setSavedUsernames((prev) => prev.filter((u) => u.id !== id));
  };

  const syncAllData = async () => {
    try {
      const [pkgRes, dmRes, pmRes, revRes, contactRes] = await Promise.all([
        fetch(`${API_URL}/api/packages`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${API_URL}/api/delivery-methods`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${API_URL}/api/payment-methods`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${API_URL}/api/reviews/public`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${API_URL}/api/settings/contact`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);

      if (pkgRes?.packages) {
        setPackages(
          pkgRes.packages.map((p) => ({
            id: p.id,
            amount: Number(p.amount),
            price: Number(p.price),
            costPrice: Number(p.cost_price || 0),
            discountPercent: Number(p.discount_percent || 0),
            active: Boolean(p.active),
          }))
        );
      }
      if (dmRes?.deliveryMethods) {
        setDeliveryMethods(
          dmRes.deliveryMethods.map((m) => ({
            id: m.id,
            name: m.name,
            ratePerRobux: Number(m.rate_per_robux),
            eta: m.eta,
            taxNote: m.tax_note,
            shortDesc: m.short_desc,
            requiresGamepass: m.id === 'gamepass',
            active: Boolean(m.active),
          }))
        );
      }
      if (pmRes?.paymentMethods) {
        setAdminSettings((prev) => ({
          ...prev,
          paymentChannels: pmRes.paymentMethods.map((pm) => ({
            id: pm.id,
            code: pm.code,
            name: pm.name,
            type: pm.type,
            accountNumber: pm.account_number || '',
            accountHolder: pm.account_holder || '',
            feeType: pm.fee_type || 'fixed',
            feeValue: Number(pm.fee_value || 0),
            fee: Number(pm.fee_value || 0),
            qrImageUrl: pm.qr_image_url
              ? pm.qr_image_url.startsWith('http')
                ? pm.qr_image_url
                : `${API_URL}${pm.qr_image_url}`
              : '',
            instruction: pm.instruction || '',
            active: Boolean(pm.active),
          })),
        }));
      }
      if (revRes?.reviews && !adminUser) {
        setReviews(revRes.reviews.map((r) => ({ ...r, moderation_status: 'published' })));
      }
      if (contactRes?.supportContact) {
        setAdminSettings((prev) => ({ ...prev, supportContact: contactRes.supportContact }));
      }

      if (adminUser) {
        const headers = { 'x-admin-role': adminUser.role };
        const [ordRes, admRevRes, vouRes] = await Promise.all([
          fetch(`${API_URL}/api/admin/orders`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch(`${API_URL}/api/admin/reviews`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch(`${API_URL}/api/admin/vouchers`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        ]);
        if (ordRes?.orders) {
          setOrders(
            ordRes.orders.map((o) => ({
              id: o.invoice_code,
              createdAt: o.created_at,
              username: o.roblox_username,
              contact: o.whatsapp_number,
              methodName: o.method_name,
              robuxAmount: Number(o.robux_amount),
              total: Number(o.total_idr),
              subtotal: Number(o.total_idr),
              gatewayFee: 0,
              discount: 0,
              status: o.status,
              paymentMethod: o.method_name,
            }))
          );
        }
        if (admRevRes?.reviews) {
          setReviews(admRevRes.reviews);
        }
        if (vouRes?.vouchers) {
          setVouchers(
            vouRes.vouchers.map((v) => ({
              id: v.id,
              code: v.code,
              discount: Number(v.discount_value),
              minPurchase: Number(v.min_purchase || 0),
              active: Boolean(v.active),
              usageCount: Number(v.used_count || 0),
            }))
          );
        }
      }
    } catch {
      // Ignore network errors
    }
  };

  useEffect(() => {
    if (!adminUser) return;
    syncAllData();
    const interval = setInterval(syncAllData, 8000);
    const onFocus = () => syncAllData();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [adminUser]);

  return (
    <StoreContext.Provider
      value={{
        orders,
        savedUsernames,
        packages,
        vouchers,
        adminSettings,
        draftOrder,
        setDraftOrder,
        createOrder,
        getOrderById,
        advanceOrderStatus,
        confirmBuyerPayment,
        updateOrderAdmin,
        addPackage,
        updatePackage,
        deletePackage,
        addVoucher,
        toggleVoucher,
        deleteVoucher,
        validateVoucher,
        updateAdminSettings,
        deliveryMethods,
        updateDeliveryMethod,
        calculatePaymentFee,
        updatePaymentChannel,
        uploadPaymentQr,
        addSavedUsername,
        removeSavedUsername,
        adminUser,
        loginAdmin,
        logoutAdmin,
        addAdminRole,
        deleteAdminRole,
        buyerPhone,
        loginBuyer,
        logoutBuyer,
        reviews,
        submitReview,
        moderateReview,
        deleteReview,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
