// db.js - Backend API Wrapper with Robust Fallbacks and Global Sync

const API_BASE = '/api';

const FALLBACKS = {
    config: {
        hero_welcome_title: "Laundry Sepatu & Helm Premium di Malang",
        hero_welcome_subtitle: "Kembalikan kilau sepatu kesayanganmu dengan teknologi deep clean terbaru kami.",
        hero_font_color: "#ffffff",
        whatsapp_admin_number: "6285965957290",
        instagram_url: "https://instagram.com/sparklingcleaners_mlg",
        business_address: "Jl. Bingkil No. 37, RT 005 RW 004, Kelurahan Ciptomulyo, Kecamatan Sukun, Kota Malang, Jawa Timur 65148",
        gmaps_iframe_url: "https://maps.google.com/maps?q=Jl.%20Bingkil%20No.%2037,%20Ciptomulyo,%20Kec.%20Sukun,%20Kota%20Malang,%20Jawa%20Timur%2065148&t=&z=16&ie=UTF8&iwloc=&output=embed",
        workshop_dropoff_allowed: "false",

        // Delivery & Ongkir
        delivery_info_title: "Informasi Antar Jemput",
        delivery_info_subtitle: "Kami menyediakan layanan pickup & delivery untuk kenyamanan Anda.",
        ongkir_card_title: "Ketentuan Ongkir",
        ongkir_card_badge: "100% FREE ONGKIR",
        ongkir_point_1: "Area Jangkauan: Seluruh Area Malang Raya (Kota & Kabupaten)",
        ongkir_point_2: "Biaya Pengiriman: Rp 0 (Gratis Antar - Jemput)",
        ongkir_point_3: "Pusat Workshop: Jl. Bingkil No. 37, Ciptomulyo, Sukun, Malang",
        pickup_card_title: "Jadwal Pickup",
        pickup_work_days: "Senin - Jumat:",
        pickup_session_1: "Sesi 1: 07.00 - 09.00",
        pickup_session_2: "Sesi 2: 11.00 - 13.00",
        pickup_session_3: "Sesi 3: 17.00 - 19.00",
        pickup_holiday_text: "Sabtu - Minggu: LIBUR",

        // Lacak Pesanan
        lacak_title: "Lacak Pesanan Anda",
        lacak_subtitle: "Masukkan Kode Order atau Nomor WhatsApp Anda untuk melihat status pengerjaan secara real-time.",

        // Repaint Shoes
        repaint_section_title: "Pilihan Warna - Repaint Shoes Service",
        repaint_section_subtitle: "Pilih katalog warna premium untuk pengerjaan repaint sepatu canvas, leather, dan suede.",

        // Footer Bio
        footer_brand_bio: "Merawat dengan hati, membersihkan dengan presisi. Solusi utama untuk kebersihan barang mewah maupun keseharian Anda."
    },
    inventory: [
        { id: 'INV-001', name: 'Sabun Upper Cleaner', category: 'Soap', unit: 'Liter', price: 50000, stock: 5, min_stock: 2 }
    ]
};

const DB = {
    async call(endpoint, method = 'GET', data = null) {
        const token = localStorage.getItem('token');
        const options = {
            method,
            headers: { 
                'Content-Type': 'application/json'
            },
            mode: 'cors',
            cache: 'no-store'
        };
        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }
        if (data) options.body = JSON.stringify(data);
        
        try {
            const resp = await fetch(`${API_BASE}${endpoint}`, options);
            
            // Check for 401 Unauthorized / Token Expired
            if (resp.status === 401) {
                // Do not intercept if it's the login endpoint to allow normal error reporting
                if (!endpoint.includes('/login')) {
                    console.warn('Session expired or unauthorized. Redirecting to login...');
                    localStorage.clear();
                    window.location.href = '/login.html';
                    return null;
                }
            }
            
            const result = await resp.json();
            if (!resp.ok) {
                if (method === 'GET') return null;
                return { success: false, error: result.error || 'Terjadi kesalahan pada server.', code: result.code };
            }
            return result;
        } catch (err) {
            console.warn(`Koneksi Gagal (${endpoint}):`, err);
            return null;
        }
    },

    async getRingkasan() {
        return (await this.call('/ringkasan')) || {
            total_pesanan: 0,
            pesanan_selesai: 0,
            rasio_penyelesaian: 0,
            pendapatan_bersih: 0,
            breakdown_kategori: { Sepatu: 0, Helm: 0, Tas: 0 },
            breakdown_delivery: { antar_jemput: 0, drop_off: 0 },
            stok_rata_persen: 0
        };
    },

    // [SERVICES CRUD] - Mapped to /api/layanan
    async getServices() {
        const res = await this.call('/layanan');
        if (Array.isArray(res) && res.length > 0) return res;
        return [
            { id: '1', name: 'Deep Clean Reguler', category: 'Sepatu', treatment: 'reguler', price: 35000, estimation: '2-3 Hari', description: 'Pembersihan menyeluruh seluruh bagian sepatu.', image: '/uploads/img-1779756619728-544.jpg', id_kategori: 1 },
            { id: '2', name: 'Premium Unyellowing', category: 'Sepatu', treatment: 'special', price: 60000, estimation: '3-4 Hari', description: 'Menghilangkan noda kuning/oksidasi pada midsole.', image: '/uploads/img-1779756647247-396.jpg', id_kategori: 1 },
            { id: '3', name: 'Cuci Helm Full Face', category: 'Helm', treatment: 'reguler', price: 25000, estimation: '1-2 Hari', description: 'Cuci bersih helm, wangi, dan anti bakteri.', image: '/uploads/img-1779756657928-728.jpg', id_kategori: 2 },
            { id: '4', name: 'Cuci Tas', category: 'Tas', treatment: 'reguler', price: 40000, estimation: '3-4 Hari', description: 'Perawatan khusus untuk tas kesayangan Anda.', image: '/uploads/img-1779756711442-170.jpg', id_kategori: 3 }
        ];
    },
    async addService(service) {
        return await this.call('/layanan', 'POST', {
            id: service.id,
            name: service.name,
            category: service.category,
            treatment: service.treatment,
            price: service.price,
            estimation: service.estimation,
            description: service.description,
            image: service.image,
            additional_images: service.additional_images,
            id_kategori: service.id_kategori
        });
    },
    async updateService(id, service) {
        return await this.call(`/layanan/${id}`, 'PUT', {
            name: service.name,
            category: service.category,
            treatment: service.treatment,
            price: service.price,
            estimation: service.estimation,
            description: service.description,
            image: service.image,
            additional_images: service.additional_images,
            id_kategori: service.id_kategori
        });
    },
    async deleteService(id) {
        return await this.call(`/layanan/${id}`, 'DELETE');
    },

    // Kategori Layanan
    async getKategoriLayanan() {
      const res = await this.call('/kategori-layanan');
      if (Array.isArray(res) && res.length > 0) return res;
      return [
          { id: 1, nama_kategori: 'Sepatu', foto_kategori: '/uploads/img-1779756619728-544.jpg', urutan: 0, aktif: 1 },
          { id: 2, nama_kategori: 'Helm', foto_kategori: '/uploads/img-1790755015342-315.jpg', urutan: 1, aktif: 1 },
          { id: 3, nama_kategori: 'Tas', foto_kategori: '/uploads/img-1790755029310-135.png', urutan: 2, aktif: 1 }
      ];
    },
    async getAllKategoriLayanan() {
      const res = await this.call('/kategori-layanan/all');
      if (Array.isArray(res) && res.length > 0) return res;
      return await this.getKategoriLayanan();
    },
    async addKategori(data) {
      return await this.call('/kategori-layanan', 'POST', data);
    },
    async updateKategori(id, data) {
      return await this.call(`/kategori-layanan/${id}`, 'PUT', data);
    },
    async deleteKategori(id) {
      return await this.call(`/kategori-layanan/${id}`, 'DELETE');
    },
    async getLayananByKategori(idKategori) {
      const all = await this.getServices();
      return all.filter(s => s.id_kategori == idKategori);
    },

    // Additional Service
    async getAdditionalService() {
      return (await this.call('/additional-service')) || [];
    },
    async getAdditionalByLayanan(idLayanan) {
      return (await this.call(`/additional-service/layanan/${idLayanan}`)) || [];
    },
    async addAdditionalService(data) {
      return await this.call('/additional-service', 'POST', data);
    },
    async updateAdditionalService(id, data) {
      return await this.call(`/additional-service/${id}`, 'PUT', data);
    },
    async deleteAdditionalService(id) {
      return await this.call(`/additional-service/${id}`, 'DELETE');
    },
    async setLayananAdditional(idLayanan, additionalIds) {
      return await this.call(`/layanan/${idLayanan}/additional`, 'POST', { additional_ids: additionalIds });
    },

    async getRiwayatCustomer(q) {
      return (await this.call(`/riwayat-customer?q=${encodeURIComponent(q)}`)) || {
        customer: null, total_transaksi: 0, total_omset: 0, pesanan: []
      };
    },

    // [GALERI CRUD] - Mapped to /api/galeri
    async getGaleri() {
        const res = await this.call('/galeri');
        if (Array.isArray(res) && res.length > 0) return res;
        return [
            { id: 1, path_gambar: '/uploads/img-1779756899249-714.png', link_instagram: '' },
            { id: 2, path_gambar: '/uploads/img-1779756910437-132.png', link_instagram: '' },
            { id: 3, path_gambar: '/uploads/img-1779756929591-207.png', link_instagram: '' },
            { id: 4, path_gambar: '/uploads/img-1779756943294-886.png', link_instagram: '' },
            { id: 5, path_gambar: '/uploads/img-1779756955067-234.png', link_instagram: '' },
            { id: 6, path_gambar: '/uploads/img-1779756965816-334.png', link_instagram: '' }
        ];
    },
    async addGaleri(item) {
        return await this.call('/galeri', 'POST', item);
    },
    async updateGaleri(id, item) {
        return await this.call(`/galeri/${id}`, 'PUT', item);
    },
    async deleteGaleri(id) {
        return await this.call(`/galeri/${id}`, 'DELETE');
    },

    // [ABOUT CRUD] - Mapped to /api/about
    async getAbout() {
        const res = await this.call('/about');
        if (Array.isArray(res) && res.length > 0) return res;
        return [
            { key_posisi: 'title', konten: 'Tentang Sparkling Cleaners' },
            { key_posisi: 'subtitle', konten: 'Layanan cuci sepatu, tas, dan helm premium terbaik di Malang.' },
            { key_posisi: 'motto', konten: 'Your Items, Our Priority' },
            { key_posisi: 'mission', konten: '1. Memberikan kualitas cucian terbaik.\n2. Menggunakan produk premium yang aman.\n3. Pelayanan pelanggan yang responsif.' },
            { key_posisi: 'semantics', konten: 'Sparkling berarti berkilau, melambangkan dedikasi kami.' },
            { key_posisi: 'vision', konten: 'Menjadi pilihan utama masyarakat untuk perawatan barang fashion kesayangan.' }
        ];
    },
    async updateAbout(id, item) {
        return await this.call(`/about/${id}`, 'PUT', item);
    },

    // [SYSTEM CONFIG - Mapped to /api/konfigurasi-sistem]
    async getSystemConfig() {
        try {
            const serverConfig = await this.call('/konfigurasi-sistem');
            if (serverConfig && typeof serverConfig === 'object' && Object.keys(serverConfig).length > 0) {
                return { ...FALLBACKS.config, ...serverConfig };
            }
        } catch (err) {
            console.warn('[DB] Gagal memuat konfigurasi dari database, menggunakan fallback lokal:', err);
        }
        return FALLBACKS.config;
    },
    async updateSystemConfig(key_name, value_text) {
        return await this.call('/konfigurasi-sistem', 'PUT', { key_name, value_text });
    },
    async updateSystemConfigs(payload) {
        return await this.call('/konfigurasi-sistem', 'PUT', payload);
    },

    // Backward compat layer for legacy config calls
    async getConfig() {
        return (await this.call('/config')) || FALLBACKS.config;
    },
    async getPricing() {
        const cfg = await this.getConfig();
        return cfg.pricing || { express: { "8 Jam": 20000, "18 Jam": 15000, "24 Jam": 10000 } };
    },
    async getWhatsAppNumber() {
        const cfg = await this.getSystemConfig();
        return cfg.whatsapp_admin_number || FALLBACKS.config.whatsapp_admin_number;
    },

    // [ORDERS] - Mapped to /api/pesanan
    async getOrders() {
        return (await this.call('/pesanan')) || [];
    },
    async addOrder(order) {
        return await this.call('/pesanan', 'POST', order);
    },
    async updateOrderStatus(id, status) {
        return await this.call(`/pesanan/${id}/status_proses`, 'PUT', { status });
    },
    async updateOrderPaymentStatus(id, lunas) {
        return await this.call(`/pesanan/${id}/status_pembayaran`, 'PUT', { lunas });
    },

    // [INVENTORY] - Mapped to /api/inventory (stored in tabel stok_bahan)
    async getInventory() {
        return (await this.call('/inventory')) || FALLBACKS.inventory;
    },
    async addInventory(item) {
        return await this.call('/inventory', 'POST', item);
    },
    async updateInventoryDetails(id, item) {
        return await this.call(`/inventory/${id}/details`, 'PUT', item);
    },
    async updateInventory(id, amount, action) {
        return await this.call(`/inventory/${id}`, 'PUT', { amount, action });
    },
    async deleteInventory(id) {
        return await this.call(`/inventory/${id}`, 'DELETE');
    },

    // [FINANCE] - Mapped to /api/finance
    async getFinance() {
        return (await this.call('/finance')) || [];
    },

    // [RESTOCK] - Mapped to /api/restock (stored in tabel riwayat_restok)
    async getRestockRequests() {
        return (await this.call('/restock')) || [];
    },
    async addRestockRequest(itemId, qty, notes, role) {
        return await this.call('/restock', 'POST', { itemId, qty, notes, role });
    },
    async updateRestockStatus(id, status) {
        return await this.call(`/restock/${id}`, 'PUT', { status });
    },

    // [TESTIMONIALS] - Mapped to /api/testimoni
    async getTestimonials() {
        const res = await this.call('/testimoni');
        if (Array.isArray(res) && res.length > 0) return res;
        return [
            { id: 1, name: 'Budi S.', rating: 5, content: 'Sepatu saya yang kuning jadi bersih lagi seperti baru. Mantap!', status: 'Approved', image: '/uploads/img-1779757721781-341.jpg' },
            { id: 2, name: 'Citra K.', rating: 5, content: 'Pelayanannya cepat dan helm saya jadi sangat wangi.', status: 'Approved', image: '' },
            { id: 3, name: 'Andi P.', rating: 4, content: 'Tas kanvas saya bersih kembali tanpa luntur. Thanks Sparkling!', status: 'Approved', image: '' }
        ];
    },
    async addTestimonial(testimonial) {
        return await this.call('/testimoni', 'POST', testimonial);
    },
    async updateTestimonialStatus(id, status) {
        return await this.call(`/testimoni/${id}`, 'PUT', { status });
    },
    async deleteTestimonial(id) {
        return await this.call(`/testimoni/${id}`, 'DELETE');
    },

    // [REPAINT COLORS] - Mapped to /api/warna-repaint
    async getColors() {
        return (await this.call('/warna-repaint')) || [];
    },
    async addColor(colorData) {
        return await this.call('/warna-repaint', 'POST', colorData);
    },
    async deleteColor(id) {
        return await this.call(`/warna-repaint/${id}`, 'DELETE');
    },

    // [USERS] - Mapped to /api/users
    async getUsers() {
        return (await this.call('/users')) || [];
    },
    async updateUser(id, userData) {
        return await this.call(`/users/${id}`, 'PUT', userData);
    },



    // UI Helpers
    formatCurrency: (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num),
    formatDate: (isoString) => {
        if(!isoString) return '-';
        const d = new Date(isoString);
        return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    },
    sanitize: (str) => {
        if (typeof str !== 'string') return str;
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    },
    generateOrderCode: () => {
        const date = new Date();
        const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
        return `SPK-${dateStr}-${Math.floor(Math.random() * 900) + 100}`;
    },

    // Global Metadata Synchronizer
    async renderFooterMeta() {
        const cfg = await this.getSystemConfig();
        if (!cfg) return;

        const whatsappNumber = cfg.whatsapp_admin_number || '6285965957290';
        const instagramUrl = cfg.instagram_url || 'https://instagram.com/sparklingcleaners_mlg';
        const businessAddress = cfg.business_address || 'Jl. Jamuran Rt.06 Rw. 02 Dusun Jamoran, Desa Sukodadi, Kecamatan Wagir, Kabupaten Malang, Jawa Timur, Indonesia.';
        const gmapsIframeUrl = cfg.gmaps_iframe_url || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15802.215570059379!2d112.5855026601438!3d-8.044810756779491!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e7882afb4455555%3A0xe6bf4dc34ac8c406!2sWagir%2C%20Malang%20Regency%2C%20East%20Java!5e0!3m2!1sen!2sid!4v1700000000000!5m2!1sen!2sid';

        // 0. Footer Brand Bio
        const bioEl = document.getElementById('footerBrandBio');
        if (bioEl && cfg.footer_brand_bio) {
            bioEl.innerText = cfg.footer_brand_bio;
        }

        // 1. WhatsApp link
        const waLink = document.getElementById('footerWaLink');
        if (waLink) {
            waLink.href = `https://wa.me/${whatsappNumber}`;
        }

        // 2. Instagram link
        const igLink = document.getElementById('footerIgLink');
        if (igLink) {
            igLink.href = instagramUrl;
            const handle = instagramUrl.split('/').filter(Boolean).pop() || 'sparklingcleaners_mlg';
            igLink.innerHTML = `<i class="fa-brands fa-instagram" style="margin-right:6px;"></i> @${handle}`;
        }

        // 3. Business Address
        const addressEl = document.getElementById('footerAddress');
        if (addressEl) {
            addressEl.innerHTML = `<strong style="color: var(--accent-yellow);">Lokasi Workshop:</strong><br>${businessAddress}`;
        }

        // 4. Google Maps Iframe
        let cleanMapsUrl = gmapsIframeUrl;
        if (cleanMapsUrl && cleanMapsUrl.includes('<iframe')) {
            const match = cleanMapsUrl.match(/src=["']([^"']+)["']/i);
            if (match) cleanMapsUrl = match[1];
        }
        const iframeEl = document.getElementById('footerMapsIframe');
        if (iframeEl && cleanMapsUrl) {
            iframeEl.src = cleanMapsUrl;
        }

        // Google Maps Link (Buka via Google Maps button)
        const mapsLink = document.getElementById('footerMapsLink');
        if (mapsLink) {
            if (businessAddress) {
                mapsLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(businessAddress)}`;
            } else if (cleanMapsUrl) {
                mapsLink.href = cleanMapsUrl;
            }
        }

        // 5. Generate Instagram QR Code using QRCode library
        const qrContainer = document.getElementById('ig-qr-code');
        if (qrContainer && typeof QRCode !== 'undefined') {
            qrContainer.innerHTML = '';
            new QRCode(qrContainer, {
                text: instagramUrl,
                width: 128,
                height: 128,
                colorDark : "#000000",
                colorLight : "#ffffff",
                correctLevel : QRCode.CorrectLevel.H
            });
        }
    }
};

window.DB = DB;

// --- GLOBAL FETCH INTERCEPTOR FOR DIRECT AJAX CALLS ---
// Overrides the standard window.fetch to automatically inject the Bearer token,
// strip any legacy 'X-User-Role' headers, and handle 401 Session Expiration globally.
(function() {
    const originalFetch = window.fetch;
    window.fetch = async function(resource, init) {
        let url = typeof resource === 'string' ? resource : (resource && resource.url);
        
        if (url && (url.startsWith('/api/') || url.includes('/api/'))) {
            init = init || {};
            init.headers = init.headers || {};
            
            // Clean up legacy X-User-Role header to prevent spoofing warnings
            if (init.headers instanceof Headers) {
                init.headers.delete('x-user-role');
            } else if (Array.isArray(init.headers)) {
                init.headers = init.headers.filter(([k]) => k.toLowerCase() !== 'x-user-role');
            } else {
                delete init.headers['X-User-Role'];
                delete init.headers['x-user-role'];
            }
            
            // Inject new crypto Token
            const token = localStorage.getItem('token');
            if (token) {
                if (init.headers instanceof Headers) {
                    if (!init.headers.has('Authorization')) {
                        init.headers.set('Authorization', `Bearer ${token}`);
                    }
                } else if (Array.isArray(init.headers)) {
                    if (!init.headers.some(([k]) => k.toLowerCase() === 'authorization')) {
                        init.headers.push(['Authorization', `Bearer ${token}`]);
                    }
                } else {
                    let hasAuth = false;
                    for (const key of Object.keys(init.headers)) {
                        if (key.toLowerCase() === 'authorization') {
                            hasAuth = true;
                            break;
                        }
                    }
                    if (!hasAuth) {
                        init.headers['Authorization'] = `Bearer ${token}`;
                    }
                }
            }
        }
        
        try {
            const response = await originalFetch(resource, init);
            if (response.status === 401 && url && (url.startsWith('/api/') || url.includes('/api/'))) {
                // Ignore login endpoint 401 to let the login page show standard auth failed error
                if (!url.endsWith('/api/login')) {
                    console.warn('[AUTH] Unauthorized access. Clearing local storage and redirecting to login...');
                    localStorage.clear();
                    window.location.href = '/login.html';
                }
            }
            return response;
        } catch (err) {
            throw err;
        }
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    DB.renderFooterMeta();
});
