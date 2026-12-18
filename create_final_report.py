#!/usr/bin/env python3
"""
Script untuk membuat laporan BARU yang 100% akurat berdasarkan aplikasi real
"""

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
import os

# Paths
template_path = '/home/sylphiette/Downloads/FORMAT LAPORAN APLIKASI.docx'
output_path = '/home/sylphiette/Projects/boletto-house/LAPORAN_BOLETTO_HOUSE_FINAL.docx'
screenshot_dir = '/home/sylphiette/Projects/boletto-house/screenshots-laporan-final'

# Load template
doc = Document(template_path)

print("=" * 70)
print("MEMBUAT LAPORAN BOLETTO HOUSE YANG 100% AKURAT")
print("=" * 70)

# Data REAL dari aplikasi
data = {
    'nama_aplikasi': 'Boletto House',
    'nama_lengkap': 'Muhammad Fagian Darmawan',
    'link_github': 'https://github.com/fagianai/boletto-house',
    
    'latar_belakang': '''Industri event dan hiburan di Indonesia terus berkembang pesat, namun sistem pembelian tiket masih menghadapi berbagai kendala seperti antrian panjang, proses pembelian yang rumit, dan kurangnya transparansi dalam ketersediaan kursi. Di sisi organizer, pengelolaan event manual menyebabkan inefisiensi dan kesulitan dalam monitoring penjualan tiket secara real-time.

Boletto House hadir sebagai platform ticketing SaaS yang menghubungkan organizer event dengan customer melalui sistem yang terintegrasi, mulai dari pemilihan event, pemilihan kursi secara visual, hingga validasi tiket dengan QR code di gate scanner. Platform ini mempermudah organizer dalam mengelola event dan customer dalam membeli tiket secara online.''',
    
    'target_pengguna': '''Target pengguna Boletto House terdiri dari 4 role utama:

1. Customer - Pengguna umum yang ingin membeli tiket event secara online
2. Organizer - Penyelenggara event yang mengelola event dan penjualan tiket
3. Gate Staff - Petugas gate yang melakukan scanning dan validasi tiket di lokasi event  
4. Platform Admin - Administrator platform yang mengelola user, event, dan monitoring seluruh sistem''',
    
    'solusi': [
        'Platform ticketing online berbasis web yang memudahkan customer membeli tiket kapan saja tanpa antrian',
        'Sistem pemilihan kursi visual (seat map) yang menampilkan denah tempat duduk secara interaktif dengan real-time availability',
        'Dashboard organizer untuk monitoring penjualan tiket, revenue, dan statistik event secara real-time',
        'Dashboard admin platform untuk mengelola user, role, event, dan transaksi di seluruh platform',
        'QR code system untuk e-ticket dan validasi cepat di gate event',
        'Integrasi Google Auth untuk kemudahan login tanpa perlu registrasi manual',
        'Google Maps embed untuk menampilkan lokasi event secara interaktif',
        'Sistem role-based access control (RBAC) dengan 4 role yang berbeda permission',
        'Session-based seat reservation untuk mencegah double booking'
    ],
    
    'arsitektur': {
        'Frontend': 'Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Turbopack',
        'Backend': 'Laravel 12, PHP 8.2+, RESTful API, Sanctum Token Authentication',
        'Database': 'MySQL/MariaDB dengan 19 tabel migration (users, events, tickets, orders, seats, role_requests, dll)',
        'Authentication': 'Laravel Sanctum (token-based) + Google OAuth 2.0 via Laravel Socialite',
        'Payment': 'Fallback simulasi pembayaran (Midtrans dapat diintegrasikan dengan kredensial)',
        'Design System': 'Spanish Theme - Rojo Español (#9e1b32), Amarillo Sol (#e8a33d), Papel Cálido (#fbf5ea), Typography: Playfair Display + Inter',
        'Teknologi lainnya': 'QR Code (qrcode.react), HTML5 QR Scanner (html5-qrcode), Axios HTTP client, Lucide Icons, Date-fns, SessionStorage untuk draft orders'
    },
    
    'roles': [
        {
            'role': 'Customer', 
            'akses': 'Melihat dan mencari event, membeli tiket dengan memilih kursi dari seat map interaktif, melakukan checkout, melihat order history, mengakses e-ticket dengan QR code, melihat riwayat tiket'
        },
        {
            'role': 'Organizer', 
            'akses': 'Membuat dan mengelola event (create, edit, publish, cancel), generate kursi otomatis dengan grid layout, melihat dashboard statistik (revenue, sold tickets, pending orders), monitoring semua order untuk event miliknya, melihat lokasi event di Google Maps'
        },
        {
            'role': 'Gate Staff', 
            'akses': 'Scanning QR code tiket untuk check-in menggunakan kamera, validasi status tiket (valid, used, cancelled), melihat history check-in dengan detail customer dan waktu, akses terbatas hanya untuk event yang di-assign'
        },
        {
            'role': 'Platform Admin', 
            'akses': 'Mengelola semua user (view, ubah role, hapus user), approve/reject role request dari user, monitoring semua event di platform dengan filter dan search, monitoring semua transaksi dan order, cancel order jika diperlukan, melihat statistik platform lengkap (total users, events, orders, revenue)'
        }
    ],
    
    'payment_explanation': '''Aplikasi Boletto House saat ini menggunakan sistem simulasi pembayaran untuk keperluan testing dan demo. Customer dapat melakukan checkout order dan sistem akan generate order dengan status payment yang dapat diubah secara manual untuk simulasi flow pembayaran.

Sistem sudah didesain untuk integrasi dengan Midtrans Payment Gateway sebagai payment processor. Ketika diintegrasikan, Midtrans akan menyediakan berbagai metode pembayaran (credit card, bank transfer, e-wallet, QRIS) dan webhook untuk notifikasi status pembayaran secara real-time.

Order yang belum dibayar akan memiliki status "pending" dan kursi akan direserve sementara menggunakan tabel seat_reservations dengan expiration time. Jika payment berhasil, status berubah menjadi "completed" dan e-ticket dengan QR code akan tersedia untuk customer.''',
    
    'third_party': {
        'Google Auth': 'OAuth 2.0 via Laravel Socialite untuk login menggunakan akun Google. User dapat login tanpa perlu membuat password baru, sistem akan otomatis create akun baru atau link ke akun existing berdasarkan email Google. Redirect URL sudah dikonfigurasi dan flow authentication sudah berfungsi penuh.',
        
        'Google Maps': 'Google Maps Embed API untuk menampilkan lokasi event secara interaktif di halaman detail event (organizer view). Maps mendukung mode dengan API key (full features) dan fallback keyless mode. User dapat melihat lokasi event dan mendapatkan directions ke lokasi event langsung dari aplikasi.',
        
        'Midtrans': 'Siap untuk integrasi Midtrans Snap Payment Gateway. Sistem sudah memiliki MidtransService, PaymentController, dan webhook handler. Ketika kredensial Midtrans diisi, aplikasi akan otomatis menggunakan Snap redirect flow untuk pembayaran. Saat ini menggunakan simulasi untuk testing tanpa memerlukan kredensial.',
        
        'Gemini API': 'Tersedia untuk generate deskripsi event secara otomatis (saat ini memerlukan API key). Organizer dapat menggunakan AI untuk membuat deskripsi event yang menarik berdasarkan judul dan detail event. Menggunakan model gemini-2.0-flash dengan prompt Bahasa Indonesia.'
    },
    
    'pengalaman': '''Selama mengerjakan projek Boletto House, saya mempelajari banyak hal baru terutama dalam mengintegrasikan sistem full-stack dengan teknologi modern. 

Hal yang paling challenging adalah implementasi seat map dengan sistem reservasi real-time. Saya harus memastikan tidak ada conflict ketika dua user memilih kursi yang sama secara bersamaan, solusinya adalah menggunakan tabel seat_reservations dengan unique constraint pada seat_id dan expires_at timestamp.

Saya juga belajar mengimplementasikan role-based access control (RBAC) yang kompleks dengan 4 role berbeda. Setiap role memiliki middleware protection di backend dan route guard di frontend untuk memastikan security.

Kendala terbesar yang dihadapi adalah mengelola state management di frontend, terutama saat handling checkout flow yang melibatkan multiple step (pilih kursi → draft order → checkout → payment). Solusinya adalah menggunakan sessionStorage untuk menyimpan draft selection sebelum submit final order ke backend.

Pembelajaran penting lainnya adalah pentingnya design system yang konsisten. Saya menerapkan Spanish theme dengan CSS variables di globals.css untuk memudahkan maintenance dan consistency di seluruh aplikasi. Semua komponen UI mengikuti design tokens yang sama.

Integrasi Google OAuth juga menjadi pembelajaran berharga dalam memahami OAuth 2.0 flow dan stateless authentication. Laravel Socialite sangat memudahkan proses ini dengan API yang clean.''',
    
    'pengembangan': '''Untuk pengembangan selanjutnya, beberapa fitur yang ingin ditambahkan:

1. **Integrasi Payment Gateway** - Implementasi lengkap Midtrans dengan kredensial production untuk pembayaran real
2. **Email Notification System** - Automated email untuk konfirmasi order, reminder event, dan update status pembayaran
3. **Multi-language Support** - Mendukung bahasa Indonesia dan Inggris untuk memperluas target market
4. **Advanced Analytics Dashboard** - Dashboard analitik yang lebih detail untuk organizer termasuk demographic data dan conversion funnel
5. **Promo & Discount System** - Fitur promo code, early bird pricing, dan group discount
6. **Refund Management** - Sistem refund otomatis untuk pembatalan tiket dengan policy yang fleksibel
7. **Social Media Integration** - Share event ke social media dan invite friends feature
8. **Mobile App** - Aplikasi mobile native (React Native) untuk customer dan gate staff
9. **Waitlist Feature** - Waiting list ketika event sold out dengan notifikasi otomatis jika ada pembatalan
10. **Review & Rating System** - Customer dapat memberikan review dan rating untuk event yang sudah dihadiri
11. **Multi-event Package** - Bundle pricing untuk multiple events dari organizer yang sama
12. **Real-time Notifications** - WebSocket untuk notifikasi real-time (new order, payment success, dll)'''
}

def find_and_replace(paragraphs, search_text, replace_text):
    """Find and replace text"""
    for para in paragraphs:
        if search_text in para.text:
            for run in para.runs:
                if search_text in run.text:
                    run.text = run.text.replace(search_text, replace_text)
            return True
    return False

# 1. Isi header
print("\n1. Mengisi header...")
find_and_replace(doc.paragraphs, '[NAMA APLIKASI]', data['nama_aplikasi'])
find_and_replace(doc.paragraphs, 'Nama Lengkap:', f"Nama Lengkap: {data['nama_lengkap']}")
find_and_replace(doc.paragraphs, 'Link Projek (Github):', f"Link Projek (Github): {data['link_github']}")

# 2. Isi bagian identifikasi
print("\n2. Mengisi identifikasi masalah...")
for para in doc.paragraphs:
    if 'Jelaskan masalah utama apa yang ingin diselesaikan' in para.text:
        para.text = data['latar_belakang']
        break

# 3. Target pengguna
print("\n3. Mengisi target pengguna...")
for para in doc.paragraphs:
    if 'Jelaskan siapa target penggun' in para.text:
        para.text = data['target_pengguna']
        break

# 4. Solusi
print("\n4. Mengisi solusi...")
for para in doc.paragraphs:
    if 'Solusi yang ditawarkan dari aplikasi' in para.text:
        para.text = "Solusi yang ditawarkan dari aplikasi Boletto House adalah:\n\n" + "\n".join([f"• {s}" for s in data['solusi']])
        break

# 5. Arsitektur sistem - isi tabel
print("\n5. Mengisi arsitektur sistem...")
if len(doc.tables) > 0:
    table = doc.tables[0]
    for row in table.rows[1:]:
        poin = row.cells[1].text.strip()
        if poin in data['arsitektur']:
            row.cells[2].text = data['arsitektur'][poin]

# 6. Role User - isi tabel
print("\n6. Mengisi role user...")
if len(doc.tables) > 1:
    role_table = doc.tables[1]
    for idx, role_data in enumerate(data['roles'], start=1):
        if idx < len(role_table.rows):
            row = role_table.rows[idx]
            if len(row.cells) >= 3:
                row.cells[1].text = role_data['role']
                row.cells[2].text = role_data['akses']

# 7. Payment explanation
print("\n7. Mengisi penjelasan payment...")
for para in doc.paragraphs:
    if 'Jelaskan bagaimana organizer melakukan pembayaran' in para.text:
        para.text = data['payment_explanation']
        break

# 8. Third party services
print("\n8. Mengisi third party services...")
# Google Auth
for i, para in enumerate(doc.paragraphs):
    if 'Google Auth' in para.text and 'Screenshot' not in para.text and len(para.text) < 50:
        # Insert explanation after this paragraph
        if i + 1 < len(doc.paragraphs):
            next_para = doc.paragraphs[i + 1]
            if 'Screenshot' in next_para.text or len(next_para.text) < 10:
                # Insert new paragraph with explanation
                new_para = para.insert_paragraph_before(data['third_party']['Google Auth'])
                new_para._element.addnext(para._element)
        break

# 9. Pengalaman
print("\n9. Mengisi pengalaman...")
for para in doc.paragraphs:
    if 'Jelaskan mengenai hal yang sudah dipelajari' in para.text:
        para.text = data['pengalaman']
        break

# 10. Pengembangan selanjutnya
print("\n10. Mengisi pengembangan selanjutnya...")
for para in doc.paragraphs:
    if 'Jelaskan mengenai pengembangan selanjutnya' in para.text:
        para.text = data['pengembangan']
        break

print("\n✓ Semua teks terisi")

# Save
doc.save(output_path)

print("\n" + "=" * 70)
print(f"✓✓✓ LAPORAN DASAR SELESAI!")
print(f"✓✓✓ File: {output_path}")
print(f"\nSelanjutnya: insert screenshot ke posisi yang tepat")
print("=" * 70)
