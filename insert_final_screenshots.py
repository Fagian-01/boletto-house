#!/usr/bin/env python3
"""
Insert screenshot ke laporan final
"""

from docx import Document
from docx.shared import Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
import os

doc_path = '/home/sylphiette/Projects/boletto-house/LAPORAN_BOLETTO_HOUSE_FINAL.docx'
screenshot_dir = '/home/sylphiette/Projects/boletto-house/screenshots-laporan-final'

doc = Document(doc_path)

print("=" * 70)
print("MEMASUKKAN SCREENSHOT KE LAPORAN")
print("=" * 70)

# Mapping screenshot ke bagian laporan
screenshot_mapping = [
    ('Landing Page', '01-register-page.png'),
    ('Login', '02-login-with-google.png'),
    ('Pilih Event', '03-events-list-customer.png'),
    ('Pilih Kursi', '05-seat-map-selection.png'),
    ('Checkout', '07-orders-customer.png'),
    ('Pembayaran', '08-order-detail-payment.png'),
    ('E-Ticket', '09-tickets-list.png'),
    ('Gate Scanner', '14-gate-scanner.png'),
    ('Google Auth', '02-login-with-google.png'),
    ('Google Maps', '06-google-maps-location.png'),
    ('Midtrans', '08-order-detail-payment.png'),
    ('Gemini API', '12-organizer-event-edit.png'),
]

def insert_image_after(para, image_path, width=5.5):
    """Insert image after paragraph"""
    parent = para._element.getparent()
    from lxml import etree
    new_para_element = etree.Element('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p')
    parent.insert(parent.index(para._element) + 1, new_para_element)
    
    from docx.text.paragraph import Paragraph
    new_para = Paragraph(new_para_element, para._parent)
    
    run = new_para.add_run()
    run.add_picture(image_path, width=Inches(width))
    new_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    return new_para

inserted = []

for keyword, screenshot_name in screenshot_mapping:
    screenshot_path = os.path.join(screenshot_dir, screenshot_name)
    
    if not os.path.exists(screenshot_path):
        print(f"✗ Not found: {screenshot_name}")
        continue
    
    # Find paragraph
    for i, para in enumerate(doc.paragraphs):
        text = para.text.strip()
        if keyword.lower() in text.lower() and len(text) < 150:
            if screenshot_name not in inserted:
                try:
                    insert_image_after(para, screenshot_path, width=5.5)
                    print(f"✓ {keyword:20s} → {screenshot_name}")
                    inserted.append(screenshot_name)
                    break
                except Exception as e:
                    print(f"✗ Error: {e}")

# Tambah screenshot dashboard
additional = [
    ('Dashboard', 'admin', '16-admin-dashboard.png'),
    ('Dashboard', 'organizer', '10-organizer-dashboard.png'),
    ('Role', 'User', '17-admin-users.png'),
    ('Fitur Lainnya', '', '15-checkin-history.png'),
]

for kw1, kw2, ss in additional:
    ss_path = os.path.join(screenshot_dir, ss)
    if os.path.exists(ss_path) and ss not in inserted:
        for i, para in enumerate(doc.paragraphs):
            text = para.text.strip().lower()
            if kw1.lower() in text and (not kw2 or kw2.lower() in text):
                if len(text) < 150:
                    try:
                        insert_image_after(para, ss_path, width=5.5)
                        print(f"✓ {kw1} {kw2:15s} → {ss}")
                        inserted.append(ss)
                        break
                    except:
                        pass

print(f"\n✓ Total screenshot: {len(inserted)}")

doc.save(doc_path)
print(f"\n✓✓✓ LAPORAN FINAL LENGKAP!\n✓✓✓ File: {doc_path}")
