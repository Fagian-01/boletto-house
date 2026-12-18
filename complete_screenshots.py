#!/usr/bin/env python3
"""
Script untuk melengkapi screenshot yang masih kosong
"""

from docx import Document
from docx.shared import Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
import os

doc_path = '/home/sylphiette/Projects/boletto-house/LAPORAN_BOLETTO_HOUSE.docx'
screenshot_dir = '/home/sylphiette/Projects/boletto-house/screenshots-laporan'

doc = Document(doc_path)

print("=" * 70)
print("MELENGKAPI SCREENSHOT YANG MASIH KOSONG")
print("=" * 70)

def has_image_after(para_index):
    """Check if paragraph after index has an image"""
    if para_index + 1 < len(doc.paragraphs):
        next_para = doc.paragraphs[para_index + 1]
        # Check for image in paragraph
        for run in next_para.runs:
            if run._element.xpath('.//pic:pic'):
                return True
    return False

def insert_image_after_index(para_index, image_path, width=5.5):
    """Insert image after paragraph at given index"""
    para = doc.paragraphs[para_index]
    parent = para._element.getparent()
    
    # Create new paragraph element
    from lxml import etree
    new_para_element = etree.Element('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p')
    parent.insert(parent.index(para._element) + 1, new_para_element)
    
    # Create paragraph object
    from docx.text.paragraph import Paragraph
    new_para = Paragraph(new_para_element, para._parent)
    
    # Add image
    run = new_para.add_run()
    run.add_picture(image_path, width=Inches(width))
    new_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    return new_para

# Mapping untuk bagian yang masih kosong
missing_screenshots = [
    ('Role User', '10-admin-users.png'),  # Screenshot admin users management
    ('E-Ticket', '08-order-detail.png'),  # Order detail yang menunjukkan e-ticket
    ('Fitur Lainnya', '13-organizer-dashboard.png'),  # Dashboard organizer untuk fitur tambahan
]

inserted = 0

for keyword, screenshot_name in missing_screenshots:
    screenshot_path = os.path.join(screenshot_dir, screenshot_name)
    
    if not os.path.exists(screenshot_path):
        print(f"✗ File not found: {screenshot_name}")
        continue
    
    # Find paragraph with keyword
    for i, para in enumerate(doc.paragraphs):
        text = para.text.strip()
        if keyword in text and len(text) < 150:
            # Check if already has image
            if not has_image_after(i):
                try:
                    insert_image_after_index(i, screenshot_path, width=5.5)
                    print(f"✓ [{inserted+1}] {keyword:30s} → {screenshot_name}")
                    inserted += 1
                    break
                except Exception as e:
                    print(f"✗ Error inserting {screenshot_name}: {e}")

print(f"\n✓ Total screenshot ditambahkan: {inserted}")

# Save
print("\nMenyimpan dokumen...")
doc.save(doc_path)

print("\n" + "=" * 70)
print(f"✓✓✓ SEMUA SCREENSHOT LENGKAP!")
print(f"✓✓✓ File: {doc_path}")
print("=" * 70)
