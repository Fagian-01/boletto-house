#!/usr/bin/env python3
"""
Script untuk memasukkan screenshot ke dalam laporan sesuai bagian
"""

from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
import os

# Paths
doc_path = '/home/sylphiette/Projects/boletto-house/LAPORAN_BOLETTO_HOUSE.docx'
screenshot_dir = '/home/sylphiette/Projects/boletto-house/screenshots-laporan'

# Load document
doc = Document(doc_path)

print("=" * 70)
print("MEMASUKKAN SCREENSHOT KE LAPORAN SESUAI BAGIAN")
print("=" * 70)

# Mapping bagian ke screenshot
screenshot_mapping = [
    # Alur Aplikasi
    ('Landing Page', '01-landing-page.png'),
    ('Screenshot Tampilan Landing', '01-landing-page.png'),
    
    # Login
    ('Login', '02-login-page.png'),
    
    # Role User - akan dicari setelah tabel role
    
    # Pilih Event
    ('Pilih Event', '04-events-list.png'),
    
    # Pilih Kursi
    ('Pilih Kursi', '06-seat-map.png'),
    
    # Checkout
    ('Checkout', '07-orders-list.png'),
    
    # Pembayaran
    ('Pembayaran', '08-order-detail.png'),
    
    # E-Ticket
    ('E-Ticket', '08-order-detail.png'),
    
    # Gate Scanner
    ('Gate Scanner', '17-gate-scanner.png'),
    
    # Third Party Services
    ('Google Auth', '19-google-auth-login.png'),
    ('Google Maps', '16-google-maps-embed.png'),
    ('Midtrans', '08-order-detail.png'),
    ('Gemini API', '15-organizer-event-detail.png'),
]

def insert_image_after_paragraph(para, image_path, width=5.5):
    """Insert image in a new paragraph after the given paragraph"""
    # Get the parent element
    parent = para._element.getparent()
    
    # Create new paragraph element after current
    new_para_element = parent.makeelement('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p')
    parent.insert(parent.index(para._element) + 1, new_para_element)
    
    # Create new paragraph object
    from docx.text.paragraph import Paragraph
    new_para = Paragraph(new_para_element, para._parent)
    
    # Add image
    run = new_para.add_run()
    run.add_picture(image_path, width=Inches(width))
    new_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    return new_para

inserted_count = 0
already_inserted = set()

print("\nMencari dan memasukkan screenshot...\n")

for i, para in enumerate(doc.paragraphs):
    text = para.text.strip()
    
    # Skip empty paragraphs
    if not text:
        continue
    
    # Check each mapping
    for keyword, screenshot_name in screenshot_mapping:
        # Cek apakah keyword ada di paragraph dan belum diinsert
        if keyword.lower() in text.lower() and screenshot_name not in already_inserted:
            # Cek apakah ini adalah header/judul untuk screenshot
            # (biasanya paragraf pendek yang mengandung kata kunci)
            if len(text) < 100 or 'Screenshot' in text:
                screenshot_path = os.path.join(screenshot_dir, screenshot_name)
                
                if os.path.exists(screenshot_path):
                    try:
                        # Insert image after this paragraph
                        insert_image_after_paragraph(para, screenshot_path, width=5.5)
                        print(f"✓ [{inserted_count+1}] {keyword:30s} → {screenshot_name}")
                        inserted_count += 1
                        already_inserted.add(screenshot_name)
                    except Exception as e:
                        print(f"✗ Error inserting {screenshot_name}: {e}")
                else:
                    print(f"✗ File not found: {screenshot_name}")
                
                break  # Stop checking other mappings for this paragraph

# Tambahkan screenshot admin dashboard, organizer, dan fitur lainnya
print("\nMenambahkan screenshot dashboard dan fitur tambahan...\n")

additional_screenshots = [
    ('Dashboard', 'admin', '09-admin-dashboard.png'),
    ('Dashboard', 'organizer', '13-organizer-dashboard.png'),
    ('Users', 'admin', '10-admin-users.png'),
    ('Events', 'admin', '11-admin-events.png'),
    ('Orders', 'admin', '12-admin-orders.png'),
    ('Events', 'organizer', '14-organizer-events.png'),
    ('Check-in', 'history', '18-checkin-history.png'),
]

for keyword1, keyword2, screenshot_name in additional_screenshots:
    if screenshot_name not in already_inserted:
        screenshot_path = os.path.join(screenshot_dir, screenshot_name)
        if os.path.exists(screenshot_path):
            for i, para in enumerate(doc.paragraphs):
                text = para.text.strip().lower()
                # Cari paragraf yang cocok dengan kedua keyword
                if keyword1.lower() in text and keyword2.lower() in text:
                    if len(text) < 150:
                        try:
                            insert_image_after_paragraph(para, screenshot_path, width=5.5)
                            print(f"✓ [{inserted_count+1}] {keyword1} {keyword2:20s} → {screenshot_name}")
                            inserted_count += 1
                            already_inserted.add(screenshot_name)
                            break
                        except Exception as e:
                            print(f"✗ Error: {e}")

print("\n" + "=" * 70)
print(f"✓ Total screenshot yang dimasukkan: {inserted_count}")
print("=" * 70)

# Save document
print("\nMenyimpan dokumen...")
doc.save(doc_path)

print("\n" + "=" * 70)
print(f"✓✓✓ LAPORAN LENGKAP DENGAN SCREENSHOT!")
print(f"✓✓✓ File: {doc_path}")
print("=" * 70)
