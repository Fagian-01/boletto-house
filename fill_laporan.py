#!/usr/bin/env python3
"""
Script untuk mengisi FORMAT LAPORAN APLIKASI.docx dengan data Boletto House
"""

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
import os

# Paths
template_path = '/home/sylphiette/Downloads/FORMAT LAPORAN APLIKASI.docx'
output_path = '/home/sylphiette/Projects/boletto-house/LAPORAN_BOLETTO_HOUSE.docx'
screenshot_dir = '/home/sylphiette/Projects/boletto-house/screenshots-laporan'

# Load document
doc = Document(template_path)

print("=" * 60)
print("MENGISI LAPORAN APLIKASI BOLETTO HOUSE")
print("=" * 60)

# Data untuk mengisi laporan
data = {
    'nama_aplikasi': 'Boletto House',
    'nama_lengkap': 'Muhammad Fagian Darmawan',
    'link_github': 'https://github.com/fagianai/boletto-house',
    
    'latar_belakang': '''Industri event dan hiburan di Indonesia terus berkembang pesat, namun sistem pembelian tiket masih menghadapi berbagai kendala seperti antrian panjang, proses pembelian yang rumit, dan kurangnya transparansi dalam ketersediaan kursi. Di sisi organizer, pengelolaan event manual menyebabkan inefisiensi dan kesulitan dalam monitoring penjualan tiket secara real-time.

Boletto House hadir sebagai platform ticketing SaaS yang menghubungkan organizer event dengan customer melalui sistem yang terintegrasi, mulai dari pemilihan event, pemilihan kursi secara visual, pembayaran online, hingga validasi tiket dengan QR code di gate scanner.''',
    
    'target_pengguna': '''Target pengguna Boletto House terdiri dari 4 role utama:
1. Customer - Pengguna umum yang ingin membeli tiket event
2. Organizer - Penyelenggara event yang mengelola event dan penjualan tiket
3. Gate Staff - Petugas gate yang melakukan scanning dan validasi tiket di lokasi event
4. Platform Admin - Administrator platform yang mengelola user, event, dan monitoring seluruh transaksi''',
    
    'solusi': [
        'Platform ticketing online berbasis web yang memudahkan customer membeli tiket kapan saja tanpa antrian',
        'Sistem pemilihan kursi visual (seat map) yang menampilkan denah tempat duduk secara interaktif',
        'Integrasi payment gateway Midtrans untuk pembayaran online yang aman',
        'E-ticket dengan QR code untuk validasi cepat di gate event',
        'Dashboard organizer untuk monitoring penjualan tiket, revenue, dan statistik event secara real-time',
        'Dashboard admin platform untuk mengelola user, role, event, dan transaksi di seluruh platform',
        'Integrasi Google Auth untuk kemudahan login',
        'Google Maps embed untuk menampilkan lokasi event',
        'Gemini AI untuk generate deskripsi event secara otomatis'
    ],
    
    'arsitektur': {
        'Frontend': 'Next.js 16 (React 19), TypeScript, Tailwind CSS v4, Turbopack',
        'Backend': 'Laravel 12 (PHP 8.5), RESTful API, Sanctum Authentication',
        'Database': 'MariaDB (MySQL), migrasi lengkap dengan seeder',
        'Authentication': 'Laravel Sanctum (token-based) + Google OAuth 2.0 via Socialite',
        'Payment': 'Midtrans Snap (redirect) + webhook untuk notifikasi pembayaran',
        'Design System': 'Spanish Theme - Rojo Español (#9e1b32), Amarillo Sol (#e8a33d), Papel Cálido (#fbf5ea), Typography: Playfair Display + Inter',
        'Teknologi lainnya': 'QR Code generation (qrcode.react), HTML5 QR Scanner (html5-qrcode), Axios, Lucide Icons, Date-fns'
    },
    
    'roles': [
        {'role': 'Customer', 'akses': 'Melihat daftar event, membeli tiket dengan pilih kursi, checkout & payment, melihat order history dan e-ticket dengan QR code'},
        {'role': 'Organizer', 'akses': 'Membuat dan mengelola event, generate kursi otomatis, melihat dashboard statistik penjualan, monitoring order, menggunakan Gemini AI untuk generate deskripsi event'},
        {'role': 'Gate Staff', 'akses': 'Scanning QR code tiket untuk check-in, melihat history check-in, validasi tiket valid/used/cancelled'},
        {'role': 'Platform Admin', 'akses': 'Mengelola semua user (ubah role, hapus user), approve/reject role request, monitoring semua event dan order, cancel order, statistik platform lengkap'}
    ],
    
    'payment_explanation': '''Boletto House menggunakan sistem pembayaran terintegrasi dengan Midtrans sebagai payment gateway. Customer melakukan pembayaran saat checkout order, dan organizer menerima revenue dari tiket yang terjual. 

Platform ini tidak menerapkan platform fee atau billing subscription - organizer dapat membuat event secara gratis dan menerima 100% revenue dari penjualan tiket mereka. Sistem pembayaran berjalan dua arah: customer membayar ke organizer untuk tiket, dan pembayaran diproses melalui Midtrans dengan webhook untuk notifikasi status pembayaran secara real-time.

Order yang belum dibayar akan expired otomatis setelah waktu tertentu, dan kursi yang di-reserve akan dilepas kembali untuk pembeli lain.''',
    
    'third_party': {
        'Google Auth': 'OAuth 2.0 via Laravel Socialite untuk login menggunakan akun Google, mempermudah registrasi dan login tanpa perlu membuat password baru',
        'Google Maps': 'Embed Google Maps untuk menampilkan lokasi event secara interaktif di halaman detail event (organizer)',
        'Midtrans': 'Payment gateway untuk pembayaran online dengan Snap redirect, mendukung berbagai metode pembayaran (credit card, bank transfer, e-wallet, dll)',
        'Gemini API': 'Google Gemini AI (gemini-2.0-flash) untuk generate deskripsi event secara otomatis berdasarkan judul dan detail event yang diinput organizer'
    },
    
    'pengalaman': '''Selama mengerjakan projek Boletto House, saya mempelajari banyak hal baru terutama dalam integrasi sistem yang kompleks. Hal yang paling challenging adalah implementasi seat map dengan sistem reservasi kursi yang real-time, dimana saya harus memastikan tidak ada conflict ketika dua user memilih kursi yang sama secara bersamaan.

Integrasi Midtrans juga menjadi pembelajaran berharga, terutama dalam handling webhook dan verifikasi signature untuk keamanan. Saya juga belajar mengimplementasikan role-based access control (RBAC) yang kompleks dengan 4 role berbeda dan permission yang berbeda-beda.

Kendala terbesar yang dihadapi adalah mengelola state management di frontend, terutama saat handling checkout flow yang melibatkan multiple step (pilih kursi → draft order → checkout → payment). Solusinya adalah menggunakan sessionStorage untuk menyimpan draft selection sebelum submit final order.

Saya juga belajar pentingnya design system yang konsisten, dimana saya menerapkan Spanish theme dengan CSS variables untuk memudahkan maintenance dan consistency di seluruh aplikasi.''',
    
    'pengembangan': '''Untuk pengembangan selanjutnya, beberapa fitur yang ingin ditambahkan:

1. **Sistem Notifikasi** - Email dan push notification untuk konfirmasi order, reminder event, dan update status pembayaran
2. **Multi-language Support** - Mendukung bahasa Indonesia dan Inggris untuk memperluas target market
3. **Analitik Advanced** - Dashboard analitik yang lebih detail untuk organizer, termasuk demographic data, conversion funnel, dan heat map pemilihan kursi
4. **Promo & Discount System** - Fitur promo code, early bird pricing, dan group discount
5. **Refund Management** - Sistem refund otomatis untuk pembatalan tiket dengan policy yang fleksibel
6. **Social Sharing** - Integrasi dengan social media untuk share event dan invite friends
7. **Mobile App** - Aplikasi mobile native (React Native) untuk customer dan gate staff
8. **Waitlist Feature** - Fitur waiting list ketika event sold out, dengan notifikasi otomatis jika ada pembatalan
9. **Multi-event Package** - Bundle pricing untuk multiple events dari organizer yang sama
10. **Review & Rating System** - Customer dapat memberikan review dan rating untuk event yang sudah dihadiri'''
}

def find_and_replace_text(paragraphs, search_text, replace_text):
    """Find text in paragraphs and replace it"""
    for para in paragraphs:
        if search_text in para.text:
            # Replace in runs to preserve formatting
            for run in para.runs:
                if search_text in run.text:
                    run.text = run.text.replace(search_text, replace_text)
            return True
    return False

def add_screenshot_after_text(paragraphs, search_text, screenshot_name, width_inches=6):
    """Add screenshot after a specific text"""
    for i, para in enumerate(paragraphs):
        if search_text in para.text:
            # Add screenshot in next paragraph
            if i + 1 < len(paragraphs):
                next_para = paragraphs[i + 1]
            else:
                next_para = para._element.addnext(para._element)
                next_para = para._p.addnext(para._p)
            
            screenshot_path = os.path.join(screenshot_dir, screenshot_name)
            if os.path.exists(screenshot_path):
                # Clear existing content
                for run in para.runs:
                    if 'Screenshot' not in run.text:
                        run.clear()
                
                # Add image
                run = para.add_run()
                run.add_picture(screenshot_path, width=Inches(width_inches))
                para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                print(f"  ✓ Added {screenshot_name}")
                return True
            else:
                print(f"  ✗ Screenshot not found: {screenshot_name}")
                return False
    return False

# 1. Isi header dokumen
print("\n1. Mengisi header dokumen...")
find_and_replace_text(doc.paragraphs, '[NAMA APLIKASI]', data['nama_aplikasi'])
find_and_replace_text(doc.paragraphs, 'Nama Lengkap:', f"Nama Lengkap: {data['nama_lengkap']}")
find_and_replace_text(doc.paragraphs, 'Link Projek (Github):', f"Link Projek (Github): {data['link_github']}")

# 2. Isi bagian identifikasi masalah
print("\n2. Mengisi identifikasi masalah...")
for para in doc.paragraphs:
    if 'Jelaskan masalah utama apa yang ingin diselesaikan' in para.text:
        para.text = data['latar_belakang']
        para.style = 'Normal'
        break

# 3. Isi target pengguna
print("\n3. Mengisi target pengguna...")
for para in doc.paragraphs:
    if 'Jelaskan siapa target penggun' in para.text:
        para.text = data['target_pengguna']
        para.style = 'Normal'
        break

# 4. Isi solusi
print("\n4. Mengisi solusi yang ditawarkan...")
for i, para in enumerate(doc.paragraphs):
    if 'Solusi yang ditawarkan dari aplikasi' in para.text:
        # Replace placeholder text
        para.text = "Solusi yang ditawarkan dari aplikasi Boletto House adalah:\n\n" + "\n".join([f"• {s}" for s in data['solusi']])
        break

# 5. Isi tabel arsitektur sistem
print("\n5. Mengisi arsitektur sistem...")
if len(doc.tables) > 0:
    table = doc.tables[0]  # First table is arsitektur
    for row in table.rows[1:]:  # Skip header
        poin_cell = row.cells[1].text.strip()
        if poin_cell in data['arsitektur']:
            row.cells[2].text = data['arsitektur'][poin_cell]

print("\n✓ Document structure filled successfully!")
print(f"✓ Saving to: {output_path}")

doc.save(output_path)
print("\n" + "=" * 60)
print(f"✓✓✓ LAPORAN BERHASIL DIBUAT!")
print(f"✓✓✓ File: {output_path}")
print("=" * 60)
