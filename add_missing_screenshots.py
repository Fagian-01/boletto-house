#!/usr/bin/env python3
"""
Script sederhana untuk menambahkan screenshot ke bagian kosong
"""

from docx import Document
from docx.shared import Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
import os

doc_path = '/home/sylphiette/Projects/boletto-house/LAPORAN_BOLETTO_HOUSE.docx'
screenshot_dir = '/home/sylphiette/Projects/boletto-house/screenshots-laporan'

doc = Document(doc_path)

print("=" * 70)
print("MENAMBAHKAN SCREENSHOT KE BAGIAN KOSONG")
print("=" * 70)

# Cari index paragraf yang perlu screenshot
target_paragraphs = []

for i, para in enumerate(doc.paragraphs):
    text = para.text.strip()
    
    # Role User
    if 'Role User' == text or 'Role' in text and 'Tugas' in text:
        target_paragraphs.append((i, 'Role User', '10-admin-users.png'))
    
    # E-Ticket
    elif 'E-Ticket' in text and 'Screenshot' in text:
        target_paragraphs.append((i, 'E-Ticket', '08-order-detail.png'))
    
    # Fitur Lainnya
    elif 'Fitur Lainnya' in text:
        target_paragraphs.append((i, 'Fitur Lainnya', '13-organizer-dashboard.png'))

print(f"\nDitemukan {len(target_paragraphs)} bagian yang perlu screenshot\n")

# Insert dari belakang ke depan agar index tidak berubah
inserted = 0
for i, label, screenshot_name in reversed(target_paragraphs):
    screenshot_path = os.path.join(screenshot_dir, screenshot_name)
    
    if not os.path.exists(screenshot_path):
        print(f"✗ File not found: {screenshot_name}")
        continue
    
    try:
        # Ambil paragraph
        para = doc.paragraphs[i]
        
        # Insert paragraph baru setelahnya
        new_para = para.insert_paragraph_before()
        
        # Move new para after current
        p_element = new_para._element
        para._element.addnext(p_element)
        
        # Add image to new paragraph
        run = new_para.add_run()
        run.add_picture(screenshot_path, width=Inches(5.5))
        new_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        
        print(f"✓ {label:30s} → {screenshot_name}")
        inserted += 1
        
    except Exception as e:
        print(f"✗ Error inserting {screenshot_name}: {e}")

print(f"\n✓ Total screenshot ditambahkan: {inserted}")

# Save
print("\nMenyimpan dokumen...")
doc.save(doc_path)

print("\n" + "=" * 70)
print(f"✓✓✓ LAPORAN LENGKAP!")
print(f"✓✓✓ File: {doc_path}")
print("=" * 70)
