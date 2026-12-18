#!/usr/bin/env python3
"""
Script untuk menambahkan screenshot dan melengkapi laporan
"""

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
import os

# Paths
doc_path = '/home/sylphiette/Projects/boletto-house/LAPORAN_BOLETTO_HOUSE.docx'
screenshot_dir = '/home/sylphiette/Projects/boletto-house/screenshots-laporan'

# Load document
doc = Document(doc_path)

print("=" * 60)
print("MENAMBAHKAN SCREENSHOT DAN MELENGKAPI LAPORAN")
print("=" * 60)

# Data tambahan
roles_data = [
    {'role': 'Customer', 'akses': 'Melihat daftar event, membeli tiket dengan pilih kursi, checkout & payment, melihat order history dan e-ticket dengan QR code'},
    {'role': 'Organizer', 'akses': 'Membuat dan mengelola event, generate kursi otomatis, melihat dashboard statistik penjualan, monitoring order, menggunakan Gemini AI untuk generate deskripsi event'},
    {'role': 'Gate Staff', 'akses': 'Scanning QR code tiket untuk check-in, melihat history check-in, validasi tiket valid/used/cancelled'},
    {'role': 'Platform Admin', 'akses': 'Mengelola semua user (ubah role, hapus user), approve/reject role request, monitoring semua event dan order, cancel order, statistik platform lengkap'}
]

payment_text = '''Boletto House menggunakan sistem pembayaran terintegrasi dengan Midtrans sebagai payment gateway. Customer melakukan pembayaran saat checkout order, dan organizer menerima revenue dari tiket yang terjual. 

Platform ini tidak menerapkan platform fee atau billing subscription - organizer dapat membuat event secara gratis dan menerima 100% revenue dari penjualan tiket mereka. Sistem pembayaran berjalan dua arah: customer membayar ke organizer untuk tiket, dan pembayaran diproses melalui Midtrans dengan webhook untuk notifikasi status pembayaran secara real-time.

Order yang belum dibayar akan expired otomatis setelah waktu tertentu, dan kursi yang di-reserve akan dilepas kembali untuk pembeli lain.'''

pengalaman_text = '''Selama mengerjakan projek Boletto House, saya mempelajari banyak hal baru terutama dalam integrasi sistem yang kompleks. Hal yang paling challenging adalah implementasi seat map dengan sistem reservasi kursi yang real-time, dimana saya harus memastikan tidak ada conflict ketika dua user memilih kursi yang sama secara bersamaan.

Integrasi Midtrans juga menjadi pembelajaran berharga, terutama dalam handling webhook dan verifikasi signature untuk keamanan. Saya juga belajar mengimplementasikan role-based access control (RBAC) yang kompleks dengan 4 role berbeda dan permission yang berbeda-beda.

Kendala terbesar yang dihadapi adalah mengelola state management di frontend, terutama saat handling checkout flow yang melibatkan multiple step (pilih kursi → draft order → checkout → payment). Solusinya adalah menggunakan sessionStorage untuk menyimpan draft selection sebelum submit final order.

Saya juga belajar pentingnya design system yang konsisten, dimana saya menerapkan Spanish theme dengan CSS variables untuk memudahkan maintenance dan consistency di seluruh aplikasi.'''

pengembangan_text = '''Untuk pengembangan selanjutnya, beberapa fitur yang ingin ditambahkan:

1. Sistem Notifikasi - Email dan push notification untuk konfirmasi order, reminder event, dan update status pembayaran
2. Multi-language Support - Mendukung bahasa Indonesia dan Inggris untuk memperluas target market
3. Analitik Advanced - Dashboard analitik yang lebih detail untuk organizer, termasuk demographic data, conversion funnel, dan heat map pemilihan kursi
4. Promo & Discount System - Fitur promo code, early bird pricing, dan group discount
5. Refund Management - Sistem refund otomatis untuk pembatalan tiket dengan policy yang fleksibel
6. Social Sharing - Integrasi dengan social media untuk share event dan invite friends
7. Mobile App - Aplikasi mobile native (React Native) untuk customer dan gate staff
8. Waitlist Feature - Fitur waiting list ketika event sold out, dengan notifikasi otomatis jika ada pembatalan
9. Multi-event Package - Bundle pricing untuk multiple events dari organizer yang sama
10. Review & Rating System - Customer dapat memberikan review dan rating untuk event yang sudah dihadiri'''

def insert_screenshot_after_text(paragraphs, search_keyword, screenshot_name, width=5.5):
    """Insert screenshot after paragraph containing keyword"""
    for i, para in enumerate(paragraphs):
        if search_keyword.lower() in para.text.lower() and 'Screenshot' in para.text:
            screenshot_path = os.path.join(screenshot_dir, screenshot_name)
            if os.path.exists(screenshot_path):
                # Insert new paragraph after current
                new_para = para.insert_paragraph_before()
                run = new_para.add_run()
                run.add_picture(screenshot_path, width=Inches(width))
                new_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                print(f"  ✓ Inserted {screenshot_name} after '{search_keyword}'")
                return True
            else:
                print(f"  ✗ Not found: {screenshot_name}")
    return False

def replace_text_in_para(paragraphs, search_text, replace_text):
    """Replace text in paragraph"""
    for para in paragraphs:
        if search_text in para.text:
            para.text = replace_text
            return True
    return False

# 1. Tambahkan screenshot alur aplikasi
print("\n1. Menambahkan screenshot alur aplikasi...")
screenshots_map = [
    ('Landing Page', '01-landing-page.png'),
    ('Login', '02-login-page.png'),
    ('Pilih Event', '04-events-list.png'),
    ('Pilih Kursi', '06-seat-map.png'),
    ('Checkout', '07-orders-list.png'),
    ('Pembayaran', '08-order-detail.png'),
    ('E-Ticket', '08-order-detail.png'),
    ('Gate Scanner', '17-gate-scanner.png'),
]

for keyword, screenshot in screenshots_map:
    insert_screenshot_after_text(doc.paragraphs, keyword, screenshot)

# 2. Isi tabel Role User (skip jika error)
print("\n2. Mengisi tabel Role User...")
try:
    if len(doc.tables) > 1:
        role_table = doc.tables[1]  # Second table is roles
        for idx, role_data in enumerate(roles_data, start=1):
            if idx < len(role_table.rows):
                row = role_table.rows[idx]
                if len(row.cells) >= 3:
                    row.cells[1].text = role_data['role']
                    row.cells[2].text = role_data['akses']
except Exception as e:
    print(f"  ⚠ Skipping role table: {e}")

# 3. Tambahkan screenshot third party
print("\n3. Menambahkan screenshot third party services...")
third_party_screenshots = [
    ('Google Auth', '19-google-auth-login.png'),
    ('Google Maps', '16-google-maps-embed.png'),
    ('Midtrans', '08-order-detail.png'),
    ('Gemini API', '15-organizer-event-detail.png'),
]

for keyword, screenshot in third_party_screenshots:
    insert_screenshot_after_text(doc.paragraphs, keyword, screenshot)

# 4. Isi bagian Payment
print("\n4. Mengisi penjelasan Payment...")
replace_text_in_para(doc.paragraphs, 
    'Jelaskan bagaimana organizer melakukan pembayaran', 
    payment_text)

# 5. Isi bagian Pengalaman
print("\n5. Mengisi pengalaman mengerjakan projek...")
replace_text_in_para(doc.paragraphs,
    'Jelaskan mengenai hal yang sudah dipelajari, hal baru yg ditemukan, kendala yg dihadapi',
    pengalaman_text)

# 6. Isi bagian Pengembangan Selanjutnya
print("\n6. Mengisi rencana pengembangan selanjutnya...")
replace_text_in_para(doc.paragraphs,
    'Jelaskan mengenai pengembangan selanjutnya dari aplikasi yg telah dibuat',
    pengembangan_text)

# Save
print("\n✓ Saving document...")
doc.save(doc_path)

print("\n" + "=" * 60)
print(f"✓✓✓ LAPORAN LENGKAP BERHASIL DIBUAT!")
print(f"✓✓✓ File: {doc_path}")
print("=" * 60)
