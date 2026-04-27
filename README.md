# 🐛 Buggy API — Software Testing Simulation

Sebuah backend REST API sederhana yang **sengaja mengandung bug dan anomali logika** untuk keperluan simulasi pengujian perangkat lunak (Software Testing).

---

## 🚀 Cara Menjalankan Server

### Prasyarat
- **Node.js** versi 16 atau lebih baru → [Download](https://nodejs.org)
- **npm** (sudah termasuk saat instalasi Node.js)

### Langkah-langkah

```bash
# 1. Masuk ke direktori project
cd "testing web"

# 2. Install semua dependensi
npm install

# 3. Jalankan server (mode production)
npm start

# 3b. Atau jalankan dengan auto-reload (mode development)
npm run dev
```

Server akan berjalan di: **`http://localhost:3000`**

---

## 📡 Daftar Endpoint

| Method | Path | Deskripsi |
|--------|------|-----------|
| `GET` | `/` | Info API |
| `POST` | `/api/register` | Registrasi user baru |
| `POST` | `/api/login` | Login user |
| `GET` | `/api/sensor` | Ambil data sensor IoT |

---

## 🔍 Detail Endpoint & Bug yang Disengaja

---

### 1. `POST /api/register` — Bug: Lack of Validation

**Fungsi:** Mendaftarkan user baru ke "database" in-memory.

**Request Body (JSON):**
```json
{
  "username": "budi",
  "email": "budi@example.com",
  "password": "rahasia123"
}
```

**Expected Response (201 Created):**
```json
{
  "message": "Registrasi berhasil.",
  "user": {
    "id": 1,
    "username": "budi",
    "email": "budi@example.com"
  }
}
```

**🐛 Bug yang Disengaja:**
- ❌ **Tidak ada validasi input** — field kosong, `null`, atau tidak dikirim sama sekali tetap menghasilkan `201 Created`.
- ❌ **Password disimpan plain-text** — tidak di-hash sama sekali.
- ❌ **Tidak ada pengecekan duplikat** — username/email yang sama bisa didaftarkan berkali-kali.

**Contoh Payload Buggy:**
```json
{}
```
```json
{ "username": "", "email": null }
```
Keduanya tetap menghasilkan `201 Created`. ✅ (seolah berhasil)

---

### 2. `POST /api/login` — Bug: Logic Error

**Fungsi:** Login dengan username dan password.

> ⚠️ **Daftarkan user terlebih dahulu via `/api/register` sebelum login.**

**Request Body (JSON):**
```json
{
  "username": "budi",
  "password": "rahasia123"
}
```

**🐛 Bug yang Disengaja:**

| Skenario | Status Code | Response |
|----------|-------------|----------|
| Username tidak ada | `200 OK` ❌ | Error (seharusnya `404`/`401`) |
| Password **SALAH** | `200 OK` ❌ | Error (seharusnya `401 Unauthorized`) |
| Password **BENAR** (50% kemungkinan) | `200 OK` ✅ | Login sukses + token |
| Password **BENAR** (50% kemungkinan) | `500 Internal Server Error` ❌ | Login gagal (random!) |

**Contoh Response Sukses (50% peluang):**
```json
{
  "message": "Login berhasil.",
  "success": true,
  "token": "secret-token-12345"
}
```

**Contoh Response Gagal Random (50% peluang meski password benar):**
```json
{
  "message": "Login gagal. Terjadi kesalahan internal. Coba lagi nanti.",
  "success": false
}
```

---

### 3. `GET /api/sensor` — Bug: Broken Authentication

**Fungsi:** Mengambil data metrik sensor IoT secara real-time (data dummy yang di-generate random).

**Header yang *seharusnya* diperlukan:**
```
Authorization: Bearer secret-token-12345
```

**🐛 Bug yang Disengaja — Broken Authentication:**

Logika pengecekan token **terbalik** sehingga:

| Kondisi Request | Hasil | Seharusnya |
|-----------------|-------|------------|
| Tanpa header `Authorization` | `200 OK` + data ❌ | `401 Unauthorized` |
| Dengan token **valid** | `200 OK` + data ✅ | `200 OK` + data |
| Dengan token **tidak valid** | `401 Unauthorized` ✅ | `401 Unauthorized` |

**Contoh Response (200 OK — bahkan tanpa token):**
```json
{
  "message": "Data sensor berhasil diambil.",
  "data": {
    "timestamp": "2024-01-15T08:30:00.000Z",
    "device_id": "sensor-node-042",
    "location": "Ruang Server Lantai 3",
    "metrics": {
      "temperature_celsius": 27.43,
      "humidity_percent": 65.12,
      "co2_ppm": 812.55,
      "pressure_hpa": 1015.34,
      "power_usage_watts": 198.72
    },
    "status": "ONLINE"
  }
}
```

---

## 🧪 Cara Menguji dengan cURL

```bash
# Register user
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"username":"budi","email":"budi@test.com","password":"pass123"}'

# Register dengan payload kosong (harusnya gagal, tapi 201!)
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{}'

# Login (jalankan beberapa kali — hasilnya random!)
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"budi","password":"pass123"}'

# Akses sensor TANPA token (harusnya ditolak, tapi 200!)
curl -X GET http://localhost:3000/api/sensor

# Akses sensor DENGAN token valid
curl -X GET http://localhost:3000/api/sensor \
  -H "Authorization: Bearer secret-token-12345"

# Akses sensor dengan token SALAH (ini yang benar-benar ditolak)
curl -X GET http://localhost:3000/api/sensor \
  -H "Authorization: Bearer token-salah"
```

---

## 📋 Ringkasan Bug untuk Laporan Pengujian

| No | Endpoint | Jenis Bug | Severity |
|----|----------|-----------|----------|
| 1 | `POST /api/register` | Lack of Input Validation | 🔴 High |
| 2 | `POST /api/register` | Password disimpan plain-text | 🔴 High |
| 3 | `POST /api/login` | Wrong HTTP Status Code (200 untuk error) | 🟡 Medium |
| 4 | `POST /api/login` | Random 500 Error meski kredensial benar | 🔴 High |
| 5 | `GET /api/sensor` | Broken Authentication (bypass tanpa token) | 🔴 Critical |

---

> ⚠️ **PERINGATAN:** API ini **sengaja tidak aman** dan **hanya untuk keperluan testing**. Jangan pernah deploy ke production.
