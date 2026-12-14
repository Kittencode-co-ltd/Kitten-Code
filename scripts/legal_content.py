"""Text of the legal pages (privacy, terms, cookies) in Thai and English.
Used by scripts/legal.py to build the text of the privacy, terms and cookies pages (app/_site/data/legal.json).
The Thai version is the official one. Edit here, then run: python3 scripts/legal.py

Facts used (keep them true): company name/number/address/email/phone as published on the site;
no forms, no analytics or advertising cookies; browser storage keys listed in COOKIES below;
Google Fonts on every page; YouTube only when a visitor opens the video; staff sign-in uses Firebase.
"""

EFFECTIVE = {'th': '30 พฤศจิกายน 2569', 'en': '30 November 2026'}

COMPANY = {
    'th': 'บริษัท คิทเท่น โค้ด จำกัด (KITTEN CODE Co.,Ltd.) เลขทะเบียนนิติบุคคล 0655569001411 '
          'ที่อยู่ 347/11 หมู่ 3 ตำบลท่าโพธิ์ อำเภอเมืองพิษณุโลก จังหวัดพิษณุโลก 65000',
    'en': 'KITTEN CODE Co.,Ltd. (บริษัท คิทเท่น โค้ด จำกัด), juristic person registration no. 0655569001411, '
          '347/11 Moo 3, Tha Pho, Mueang Phitsanulok, Phitsanulok 65000, Thailand',
}
CONTACT = {
    'th': 'อีเมล <a href="mailto:kittencode.co.ltd@gmail.com">kittencode.co.ltd@gmail.com</a> โทร <a href="tel:+66808850555">080 885 0555</a>',
    'en': 'email <a href="mailto:kittencode.co.ltd@gmail.com">kittencode.co.ltd@gmail.com</a>, phone <a href="tel:+66808850555">+66 80 885 0555</a>',
}

# Browser storage the site uses: (name, category, purpose TH, purpose EN, how long TH, how long EN)
COOKIES = [
    ('kc-consent', 'necessary', 'จำการตั้งค่าคุกกี้ของคุณ', 'Remembers your cookie choices', 'จนกว่าจะล้างข้อมูลเบราว์เซอร์', 'Until you clear your browser data'),
    ('appLang', 'necessary', 'จำภาษาที่คุณเลือก', 'Remembers the language you chose', 'จนกว่าจะล้างข้อมูลเบราว์เซอร์', 'Until you clear your browser data'),
    ('kittencode-theme', 'necessary', 'จำโหมดสว่างหรือโหมดมืด', 'Remembers light or dark mode', 'จนกว่าจะล้างข้อมูลเบราว์เซอร์', 'Until you clear your browser data'),
    ('i18n_*', 'necessary', 'เก็บข้อความแปลไว้ชั่วคราวให้หน้าเว็บโหลดเร็วขึ้น', 'Keeps translations for a moment so pages load faster', 'จนกว่าจะปิดแท็บ', 'Until you close the tab'),
    ('kc-music, kc-music-time', 'preferences', 'จำว่าคุณเปิดเพลงไว้หรือไม่ และเล่นต่อจากจุดเดิมเมื่อเปลี่ยนหน้า', 'Remembers whether the theme song is on and resumes it on the next page', 'จนกว่าจะล้างข้อมูลเบราว์เซอร์ / จนกว่าจะปิดแท็บ', 'Until you clear your browser data / until you close the tab'),
    ('kc-bughunt-best, kc-snake-best', 'preferences', 'จำคะแนนสูงสุดของเกมจับบั๊กและเกมงู', 'Remembers your best Bug Hunt and Snake scores', 'จนกว่าจะล้างข้อมูลเบราว์เซอร์', 'Until you clear your browser data'),
    ('OpenStreetMap / Leaflet', 'media', 'เมื่อคุณเปิดแผนที่สำนักงาน ระบบโหลด Leaflet (unpkg) และภาพแผนที่ (OpenStreetMap) ซึ่งจะเห็น IP address ของคุณ ไม่ตั้งคุกกี้', 'When you open the office map, Leaflet (unpkg) and the map tiles (OpenStreetMap) load and see your IP address; no cookies are set', 'ไม่เก็บไว้ในเบราว์เซอร์', 'Nothing stored in your browser'),
    ('YouTube', 'media', 'เมื่อคุณเปิดวิดีโอแนะนำบริษัท YouTube (Google) อาจตั้งคุกกี้ของตนเอง', 'When you open our intro video, YouTube (Google) may set its own cookies', 'ตามนโยบายของ Google', 'Set by Google'),
    ('firebase:*', 'necessary', 'เฉพาะพนักงานที่เข้าสู่ระบบหลังบ้าน: รักษาสถานะการเข้าสู่ระบบ', 'Staff who sign in to the back office only: keeps them signed in', 'จนกว่าจะออกจากระบบ', 'Until they sign out'),
]

PRIVACY = {
'th': [
 ('about', 'เกี่ยวกับนโยบายนี้',
  '<p>นโยบายนี้อธิบายว่า {company} ("บริษัท" หรือ "เรา") เก็บ ใช้ และดูแลข้อมูลส่วนบุคคลของคุณอย่างไร เมื่อคุณใช้เว็บไซต์ kitten-code.com ติดต่อเรา หรือใช้บริการของเรา '
  'เราปฏิบัติตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA) และบริษัทเป็นผู้ควบคุมข้อมูลส่วนบุคคลตามนโยบายนี้</p>'
  '<p>แอป FUFU Pet Care เป็นบริการแยกต่างหาก และมีนโยบายความเป็นส่วนตัวของตนเองที่ fufupetcare.com</p>'),
 ('collect', 'ข้อมูลที่เราเก็บ',
  '<p><strong>เมื่อคุณติดต่อเรา</strong> ทางอีเมล โทรศัพท์ หรือโซเชียลมีเดีย: ชื่อ อีเมล เบอร์โทร ชื่อบริษัท รายละเอียดงาน และไฟล์ที่คุณส่งมา เว็บไซต์ของเราไม่มีแบบฟอร์มให้กรอกข้อมูล</p>'
  '<p><strong>เมื่อคุณเป็นลูกค้า</strong>: ข้อมูลสำหรับใบเสนอราคา ใบแจ้งหนี้ ใบเสร็จ และสัญญา เช่น ชื่อ ที่อยู่ เลขประจำตัวผู้เสียภาษี และหลักฐานการชำระเงิน '
  'สำหรับงานซ่อมหรือประกอบคอมพิวเตอร์และมือถือ เราอาจต้องเข้าถึงเครื่องและข้อมูลในเครื่องของคุณเท่าที่จำเป็นต่อการซ่อมเท่านั้น</p>'
  '<p><strong>เมื่อคุณใช้เว็บไซต์</strong>: ผู้ให้บริการโฮสติ้งบันทึกข้อมูลทางเทคนิค เช่น IP address ประเภทเบราว์เซอร์ หน้าที่เข้าชม และเวลา เพื่อความปลอดภัยและการทำงานของระบบ '
  'เราไม่ใช้เครื่องมือวิเคราะห์สถิติหรือคุกกี้โฆษณา รายละเอียดการเก็บข้อมูลในเบราว์เซอร์อยู่ใน<a href="/cookies">นโยบายคุกกี้</a></p>'),
 ('purpose', 'เราใช้ข้อมูลเพื่ออะไร และใช้ฐานทางกฎหมายใด',
  '<ul><li>ตอบคำถาม ประเมินงาน และทำใบเสนอราคาตามที่คุณขอ (ขั้นตอนก่อนทำสัญญา)</li>'
  '<li>ทำงานตามที่ตกลงกัน ส่งมอบงาน ดูแลหลังส่งมอบ และออกเอกสารการเงิน (การปฏิบัติตามสัญญา)</li>'
  '<li>ทำบัญชีและภาษีตามที่กฎหมายกำหนด (หน้าที่ตามกฎหมาย)</li>'
  '<li>รักษาความปลอดภัยของเว็บไซต์และระบบ และปรับปรุงบริการ (ประโยชน์โดยชอบด้วยกฎหมาย)</li>'
  '<li>ส่งข่าวสารหรือข้อเสนอ เฉพาะเมื่อคุณยินยอม และคุณถอนความยินยอมได้ทุกเมื่อ (ความยินยอม)</li></ul>'),
 ('share', 'เราเปิดเผยข้อมูลให้ใคร',
  '<p>เราไม่ขายข้อมูลส่วนบุคคล เราเปิดเผยข้อมูลเท่าที่จำเป็นให้แก่</p>'
  '<ul><li>ผู้ให้บริการที่เราใช้ทำงาน เช่น Google (อีเมล Google Fonts และ Firebase สำหรับระบบภายใน) Vercel และ GitHub (โฮสติ้งเว็บไซต์)</li>'
  '<li>ธนาคารและผู้ให้บริการชำระเงิน เช่น ธนาคารกสิกรไทย ธนาคารกรุงไทย PayPal และ Alipay เมื่อคุณชำระเงินผ่านช่องทางนั้น</li>'
  '<li>ผู้สอบบัญชี นักบัญชี หรือที่ปรึกษากฎหมายของบริษัท</li>'
  '<li>หน่วยงานรัฐเมื่อกฎหมายกำหนด</li></ul>'),
 ('transfer', 'การส่งข้อมูลไปต่างประเทศ',
  '<p>ผู้ให้บริการบางรายข้างต้นอาจเก็บข้อมูลบนเซิร์ฟเวอร์นอกประเทศไทย เราเลือกใช้ผู้ให้บริการที่มีมาตรการคุ้มครองข้อมูลที่เหมาะสมตามที่ PDPA กำหนด</p>'),
 ('retention', 'เราเก็บข้อมูลนานเท่าไร',
  '<p>เราเก็บข้อมูลเท่าที่จำเป็นตามวัตถุประสงค์ข้างต้น เอกสารบัญชีและภาษีเก็บตามระยะเวลาที่กฎหมายกำหนด (โดยทั่วไปไม่น้อยกว่า 5 ปี) '
  'เมื่อไม่จำเป็นแล้ว เราจะลบหรือทำให้ข้อมูลไม่สามารถระบุตัวคุณได้</p>'),
 ('security', 'การดูแลความปลอดภัย',
  '<ul><li>ให้สิทธิ์เข้าถึงข้อมูลเฉพาะคนที่ต้องใช้ในงานนั้น</li>'
  '<li>ไม่นำข้อมูลของคุณไปใส่ในเครื่องมือภายนอก รวมถึงเครื่องมือ AI ที่ไม่ได้รับอนุมัติ</li>'
  '<li>หากเกิดเหตุละเมิดข้อมูล เราจะจัดการทันที และแจ้งสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคลและผู้ที่ได้รับผลกระทบตามที่กฎหมายกำหนด</li></ul>'),
 ('rights', 'สิทธิของคุณ',
  '<p>ตาม PDPA คุณมีสิทธิขอเข้าถึงและขอสำเนาข้อมูล ขอให้แก้ไขข้อมูลให้ถูกต้อง ขอให้ลบหรือระงับการใช้ข้อมูล คัดค้านการใช้ข้อมูล ขอรับหรือขอให้โอนข้อมูล '
  'และถอนความยินยอมที่เคยให้ไว้ ส่งคำขอได้ทางอีเมลด้านล่าง เราจะตอบภายใน 30 วัน '
  'หากเห็นว่าเราไม่ปฏิบัติตามกฎหมาย คุณร้องเรียนต่อสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล (สคส.) ได้</p>'),
 ('minors', 'ผู้เยาว์',
  '<p>บริการของเราออกแบบสำหรับธุรกิจและผู้ใหญ่ หากคุณอายุต่ำกว่า 20 ปี โปรดให้ผู้ปกครองติดต่อเราแทน หรือได้รับความยินยอมจากผู้ปกครองก่อนส่งข้อมูลให้เรา</p>'),
 ('changes', 'การเปลี่ยนแปลงนโยบาย',
  '<p>เราอาจปรับปรุงนโยบายนี้เป็นครั้งคราว และจะแสดงวันที่มีผลบังคับใช้ไว้ด้านบนเสมอ หากเปลี่ยนแปลงในสาระสำคัญ เราจะแจ้งบนเว็บไซต์</p>'),
 ('contact', 'ติดต่อเรื่องข้อมูลส่วนบุคคล',
  '<p>{company}<br>{contact}</p>'),
],
'en': [
 ('about', 'About this policy',
  '<p>This policy explains how {company} ("we") collects, uses and looks after your personal data when you use kitten-code.com, contact us or use our services. '
  'We follow Thailand\'s Personal Data Protection Act B.E. 2562 (PDPA), and we are the data controller under this policy.</p>'
  '<p>The FUFU Pet Care app is a separate service with its own privacy policy at fufupetcare.com.</p>'),
 ('collect', 'What we collect',
  '<p><strong>When you contact us</strong> by email, phone or social media: your name, email, phone number, company, project details and any files you send. Our website has no forms.</p>'
  '<p><strong>When you become a client</strong>: details for quotations, invoices, receipts and contracts, such as name, address, tax ID and proof of payment. '
  'For PC building and computer or phone repair, we may need to access your device and the data on it, only as far as the work requires.</p>'
  '<p><strong>When you use the website</strong>: our hosting providers log technical data such as IP address, browser type, pages visited and time, for security and to keep the site running. '
  'We do not use analytics or advertising cookies. What the site stores in your browser is set out in our <a href="/cookies">Cookie Policy</a>.</p>'),
 ('purpose', 'Why we use it, and on what legal basis',
  '<ul><li>To answer your questions, assess your project and prepare a quotation you asked for (steps before a contract)</li>'
  '<li>To do the agreed work, deliver it, support you afterwards and issue financial documents (performing a contract)</li>'
  '<li>To keep accounting and tax records required by law (legal obligation)</li>'
  '<li>To keep our website and systems secure and improve our services (legitimate interests)</li>'
  '<li>To send news or offers, only if you agree, and you can withdraw at any time (consent)</li></ul>'),
 ('share', 'Who we share it with',
  '<p>We do not sell personal data. We share only what is needed with:</p>'
  '<ul><li>Service providers we work with, such as Google (email, Google Fonts and Firebase for internal systems), Vercel and GitHub (website hosting)</li>'
  '<li>Banks and payment providers, such as Kasikornbank, Krungthai Bank, PayPal and Alipay, when you pay through them</li>'
  '<li>Our auditors, accountants or legal advisers</li>'
  '<li>Public authorities when the law requires it</li></ul>'),
 ('transfer', 'Transfers outside Thailand',
  '<p>Some of the providers above may store data on servers outside Thailand. We use providers with appropriate safeguards as required by the PDPA.</p>'),
 ('retention', 'How long we keep it',
  '<p>We keep data only as long as needed for the purposes above. Accounting and tax documents are kept for the period the law requires (generally at least 5 years). '
  'When data is no longer needed, we delete it or make it anonymous.</p>'),
 ('security', 'How we keep it safe',
  '<ul><li>Only people who need your data for the work can access it</li>'
  '<li>We never put your data into outside tools, including AI tools, that are not approved</li>'
  '<li>If a data breach happens, we act on it straight away and notify the Personal Data Protection Committee and anyone affected as the law requires</li></ul>'),
 ('rights', 'Your rights',
  '<p>Under the PDPA you can ask to access and get a copy of your data, correct it, delete it or restrict its use, object to its use, receive it or have it transferred, '
  'and withdraw consent you gave. Send requests to the email below and we will reply within 30 days. '
  'If you believe we have not followed the law, you can complain to the Office of the Personal Data Protection Committee (PDPC).</p>'),
 ('minors', 'Minors',
  '<p>Our services are meant for businesses and adults. If you are under 20, please ask a parent or guardian to contact us for you, or get their consent before sending us your data.</p>'),
 ('changes', 'Changes to this policy',
  '<p>We may update this policy from time to time, and the effective date at the top will always show the current version. We will announce important changes on the website.</p>'),
 ('contact', 'Contact about personal data',
  '<p>{company}<br>{contact}</p>'),
]}

TERMS = {
'th': [
 ('about', 'เกี่ยวกับข้อกำหนดนี้',
  '<p>ข้อกำหนดนี้ใช้กับการใช้เว็บไซต์ kitten-code.com และการใช้บริการของ {company} ("บริษัท" หรือ "เรา") '
  'หากใบเสนอราคาหรือสัญญาที่ลงนามร่วมกันกำหนดไว้ต่างจากข้อกำหนดนี้ ให้ใช้ตามใบเสนอราคาหรือสัญญานั้น</p>'),
 ('website', 'การใช้เว็บไซต์',
  '<ul><li>ข้อมูลบนเว็บไซต์เป็นข้อมูลทั่วไป และอาจเปลี่ยนแปลงได้โดยไม่ต้องแจ้งล่วงหน้า</li>'
  '<li>ห้ามใช้เว็บไซต์ในทางที่ผิดกฎหมาย พยายามเจาะระบบ รบกวนการทำงาน หรือส่งโปรแกรมที่เป็นอันตราย</li>'
  '<li>ลิงก์ไปยังเว็บไซต์ภายนอกมีไว้เพื่อความสะดวก เราไม่รับผิดชอบเนื้อหาหรือนโยบายของเว็บไซต์เหล่านั้น</li></ul>'),
 ('ip_site', 'ทรัพย์สินทางปัญญาของเว็บไซต์',
  '<p>ข้อความ ภาพ โลโก้ และงานออกแบบบนเว็บไซต์เป็นของบริษัท เว้นแต่ระบุไว้เป็นอย่างอื่น ห้ามนำไปใช้เชิงพาณิชย์โดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร '
  'เครื่องหมายการค้าของบุคคลอื่นที่ปรากฏบนเว็บไซต์เป็นของเจ้าของแต่ละราย</p>'),
 ('engage', 'การว่าจ้างงาน',
  '<ul><li>เราคุยขอบเขตงานกับคุณก่อน แล้วยืนยันขอบเขต ราคา และกำหนดส่งเป็นลายลักษณ์อักษรในใบเสนอราคาหรือสัญญา</li>'
  '<li>ราคาเริ่มต้นบนเว็บไซต์เป็นราคาโดยประมาณ ราคาจริงเป็นไปตามใบเสนอราคา บริการที่แสดงว่า "สอบถามราคา" จะแจ้งราคาหลังประเมินงาน</li>'
  '<li>งานที่เพิ่มหรือเปลี่ยนนอกขอบเขตที่ตกลงไว้ เราจะแจ้งค่าใช้จ่ายให้คุณยืนยันก่อนเริ่มทำ</li></ul>'),
 ('payment', 'การชำระเงิน',
  '<p>ชำระตามจำนวน งวด และกำหนดเวลาในใบเสนอราคาหรือใบแจ้งหนี้ ผ่านช่องทางที่แสดงบนเว็บไซต์ (ธนาคารกสิกรไทย ธนาคารกรุงไทย Alipay และ PayPal) '
  'เราออกใบเสร็จให้ทุกครั้งที่ได้รับชำระ</p>'),
 ('ip_work', 'สิทธิในงานที่ส่งมอบ',
  '<p>เว้นแต่ตกลงกันไว้เป็นอย่างอื่น สิทธิในงานที่ทำให้คุณโดยเฉพาะจะโอนให้คุณเมื่อชำระเงินครบ '
  'เครื่องมือ ไลบรารี และส่วนประกอบที่บริษัทมีอยู่เดิมหรือใช้ร่วมกับงานอื่น ยังเป็นของบริษัท โดยคุณมีสิทธิใช้ในงานที่ส่งมอบ '
  'เราจะนำผลงานไปแสดงเป็นผลงานของบริษัทเมื่อได้รับอนุญาตจากคุณเท่านั้น</p>'),
 ('confidential', 'การรักษาความลับ',
  '<p>เราเก็บข้อมูลธุรกิจและข้อมูลของคุณเป็นความลับ และใช้เฉพาะเพื่อทำงานให้คุณ หากต้องการ NDA หรือข้อกำหนดด้านความปลอดภัยเฉพาะ แจ้งเราได้ตอนคุยขอบเขตงาน '
  'การดูแลข้อมูลส่วนบุคคลเป็นไปตาม<a href="/privacy">นโยบายความเป็นส่วนตัว</a></p>'),
 ('repair', 'งานซ่อมและประกอบคอมพิวเตอร์และมือถือ',
  '<ul><li>เราตรวจเช็กอาการและแจ้งราคาให้คุณยืนยันก่อนเริ่มซ่อมทุกครั้ง</li>'
  '<li>โปรดสำรองข้อมูลในเครื่องก่อนนำมาซ่อม เราจะช่วยสำรองให้เมื่อทำได้ แต่เครื่องที่เสียอยู่แล้วอาจมีข้อมูลที่กู้คืนไม่ได้</li>'
  '<li>การรับประกันอะไหล่และงานซ่อมเป็นไปตามที่ระบุในใบเสนอราคาหรือใบเสร็จ</li>'
  '<li>การนัดรับและส่งคืนเครื่องเป็นไปตามที่ตกลงกันตอนรับเครื่อง</li></ul>'),
 ('liability', 'ขอบเขตความรับผิด',
  '<p>เราทำงานด้วยความระมัดระวังตามมาตรฐานวิชาชีพ ความรับผิดของบริษัทต่องานหนึ่ง ๆ จำกัดไม่เกินค่าบริการที่คุณชำระสำหรับงานนั้น '
  'เว้นแต่เกิดจากการกระทำโดยจงใจหรือประมาทเลินเล่ออย่างร้ายแรง หรือกรณีที่กฎหมายไม่อนุญาตให้จำกัดความรับผิด</p>'),
 ('cancel', 'การยกเลิกงาน',
  '<p>การยกเลิกงานเป็นไปตามที่ระบุในใบเสนอราคาหรือสัญญา งานที่ทำไปแล้วจนถึงวันยกเลิกต้องชำระตามสัดส่วน</p>'),
 ('law', 'กฎหมายที่ใช้บังคับ',
  '<p>ข้อกำหนดนี้อยู่ภายใต้กฎหมายไทย ข้อพิพาทใด ๆ เราจะพยายามตกลงกันด้วยดีก่อน หากตกลงไม่ได้ ให้อยู่ในเขตอำนาจของศาลไทย</p>'),
 ('changes', 'การเปลี่ยนแปลงข้อกำหนด',
  '<p>เราอาจปรับปรุงข้อกำหนดนี้เป็นครั้งคราว งานที่ตกลงกันไว้แล้วยังใช้ข้อกำหนดตามใบเสนอราคาหรือสัญญาเดิม</p>'),
 ('contact', 'ติดต่อเรา', '<p>{company}<br>{contact}</p>'),
],
'en': [
 ('about', 'About these terms',
  '<p>These terms cover your use of kitten-code.com and of services from {company} ("we"). '
  'Where a signed quotation or contract says something different, the quotation or contract applies.</p>'),
 ('website', 'Using the website',
  '<ul><li>Information on the website is general and may change without notice</li>'
  '<li>Do not use the website unlawfully, try to break into it, disrupt it or send harmful code</li>'
  '<li>Links to other websites are for convenience; we are not responsible for their content or policies</li></ul>'),
 ('ip_site', 'Intellectual property on the website',
  '<p>Text, images, logos and design on this website belong to us unless stated otherwise. Do not use them commercially without our written permission. '
  'Other companies\' trademarks shown on the website belong to their owners.</p>'),
 ('engage', 'Working with us',
  '<ul><li>We discuss the scope with you first, then confirm scope, price and timeline in writing in a quotation or contract</li>'
  '<li>Starting prices on the website are a guide; the actual price is the one in your quotation. Services marked "Price on request" are priced after we assess the work</li>'
  '<li>Work added or changed outside the agreed scope is quoted for you to approve before we start it</li></ul>'),
 ('payment', 'Payment',
  '<p>Pay the amounts, instalments and due dates in your quotation or invoice, through the channels shown on the website (Kasikornbank, Krungthai Bank, Alipay and PayPal). '
  'We issue a receipt for every payment received.</p>'),
 ('ip_work', 'Rights in delivered work',
  '<p>Unless agreed otherwise, the rights in work made specifically for you pass to you once it is paid in full. '
  'Tools, libraries and components we already had or use across projects remain ours, and you may use them as part of the delivered work. '
  'We show your project in our portfolio only with your permission.</p>'),
 ('confidential', 'Confidentiality',
  '<p>We keep your business information and data confidential and use it only to do your work. If you need an NDA or a specific security requirement, tell us when we discuss the scope. '
  'Personal data is handled under our <a href="/privacy">Privacy Policy</a>.</p>'),
 ('repair', 'PC building and computer or phone repair',
  '<ul><li>We diagnose the problem and give you a price to approve before any repair starts</li>'
  '<li>Please back up your device before bringing it in. We help back it up where we can, but data on a device that is already faulty may not be recoverable</li>'
  '<li>Warranty on parts and repair work is as stated in your quotation or receipt</li>'
  '<li>Collection and return of devices are as agreed when we receive the device</li></ul>'),
 ('liability', 'Limits of liability',
  '<p>We work with professional care. Our liability for any one job is limited to the fees you paid for that job, '
  'except for wilful misconduct, gross negligence, or where the law does not allow liability to be limited.</p>'),
 ('cancel', 'Cancellation',
  '<p>Cancellation follows the terms in your quotation or contract. Work done up to the cancellation date is payable in proportion.</p>'),
 ('law', 'Governing law',
  '<p>These terms are governed by Thai law. We will first try to settle any dispute amicably; if that fails, the Thai courts have jurisdiction.</p>'),
 ('changes', 'Changes to these terms',
  '<p>We may update these terms from time to time. Work already agreed stays under the terms of its quotation or contract.</p>'),
 ('contact', 'Contact us', '<p>{company}<br>{contact}</p>'),
]}

COOKIE_DOC = {
'th': [
 ('about', 'คุกกี้คืออะไร',
  '<p>คุกกี้และที่เก็บข้อมูลในเบราว์เซอร์ (localStorage และ sessionStorage) คือข้อมูลเล็ก ๆ ที่เว็บไซต์บันทึกไว้ในเครื่องของคุณ '
  'นโยบายนี้อธิบายว่าเว็บไซต์ kitten-code.com ของ {company} บันทึกอะไรบ้าง และคุณเลือกได้อย่างไร</p>'),
 ('short', 'สรุปสั้น ๆ',
  '<ul><li>เราไม่ใช้คุกกี้โฆษณา และไม่ใช้เครื่องมือวิเคราะห์สถิติหรือติดตามพฤติกรรม</li>'
  '<li>สิ่งที่บันทึกส่วนใหญ่คือการตั้งค่าของคุณ เช่น ภาษาและโหมดสว่างหรือมืด และเก็บอยู่ในเครื่องของคุณเท่านั้น ไม่ได้ส่งมาที่เรา</li>'
  '<li>ส่วนที่ไม่จำเป็น เช่น การจำเพลง คะแนนเกม และวิดีโอ YouTube คุณเลือกเปิดหรือปิดได้</li></ul>'),
 ('kinds', 'ประเภทที่เราใช้',
  '<p><strong>จำเป็น</strong>: ทำให้เว็บไซต์ทำงานตามที่คุณเลือก เช่น จำภาษาและโหมดสี เปิดไว้ตลอดและปิดไม่ได้</p>'
  '<p><strong>การตั้งค่าเพิ่มเติม</strong>: จำว่าคุณเปิดเพลงไว้หรือไม่ และคะแนนสูงสุดของเกม</p>'
  '<p><strong>สื่อภายนอก</strong>: เมื่อคุณเปิดวิดีโอแนะนำบริษัทบนหน้าเว็บ YouTube อาจตั้งคุกกี้ของตนเอง ส่วนแผนที่สำนักงานจะโหลดจาก OpenStreetMap ซึ่งเห็น IP address ของคุณ หากคุณปิดส่วนนี้ วิดีโอจะเปิดบน YouTube ในแท็บใหม่แทน และแผนที่จะแสดงเมื่อคุณกด "แสดงแผนที่" เท่านั้น</p>'),
 ('table', 'รายการทั้งหมด', '{table}'),
 ('others', 'บริการภายนอกอื่น',
  '<p>ทุกหน้าโหลดฟอนต์จาก Google Fonts ซึ่ง Google จะได้รับ IP address ของคุณเพื่อส่งไฟล์ฟอนต์ โดยไม่ตั้งคุกกี้ '
  'ปุ่ม Facebook Instagram และ TikTok เป็นลิงก์ธรรมดา จะทำงานเมื่อคุณกดเข้าไปเท่านั้น</p>'),
 ('choose', 'วิธีเลือกหรือเปลี่ยนการตั้งค่า',
  '<p>กด <button type="button" class="kc-link-btn" data-open-consent>ตั้งค่าคุกกี้</button> หรือลิงก์ "ตั้งค่าคุกกี้" ที่ท้ายทุกหน้า '
  'คุณยังลบข้อมูลทั้งหมดได้จากการตั้งค่าเบราว์เซอร์ (ล้างข้อมูลเว็บไซต์) ซึ่งเว็บไซต์จะกลับไปใช้ค่าเริ่มต้น</p>'),
 ('more', 'ข้อมูลเพิ่มเติม',
  '<p>การดูแลข้อมูลส่วนบุคคลโดยรวมอยู่ใน<a href="/privacy">นโยบายความเป็นส่วนตัว</a> สอบถามได้ที่ {contact}</p>'),
],
'en': [
 ('about', 'What cookies are',
  '<p>Cookies and browser storage (localStorage and sessionStorage) are small pieces of data a website saves on your device. '
  'This policy explains what kitten-code.com, run by {company}, saves and how you can choose.</p>'),
 ('short', 'In short',
  '<ul><li>We use no advertising cookies, and no analytics or tracking tools</li>'
  '<li>Most of what we save are your settings, such as language and light or dark mode, kept on your device only and never sent to us</li>'
  '<li>The optional parts, such as remembering the song, your game score and YouTube video, you can switch on or off</li></ul>'),
 ('kinds', 'What we use',
  '<p><strong>Necessary</strong>: makes the site work the way you set it, such as remembering language and colour mode. Always on.</p>'
  '<p><strong>Preferences</strong>: remembers whether the theme song is on and your best game score.</p>'
  '<p><strong>External media</strong>: when you open our intro video on the page, YouTube may set its own cookies. The office map loads from OpenStreetMap, which see your IP address. If you switch this off, the video opens on YouTube in a new tab instead, and the map shows only when you press "Show map".</p>'),
 ('table', 'Full list', '{table}'),
 ('others', 'Other outside services',
  '<p>Every page loads fonts from Google Fonts, so Google receives your IP address to send the font files; no cookies are set. '
  'The Facebook, Instagram and TikTok buttons are plain links that do nothing until you click them.</p>'),
 ('choose', 'How to choose or change your settings',
  '<p>Use <button type="button" class="kc-link-btn" data-open-consent>Cookie settings</button> here or the "Cookie settings" link at the bottom of every page. '
  'You can also clear everything in your browser settings (clear site data), and the site goes back to its defaults.</p>'),
 ('more', 'More information',
  '<p>How we handle personal data overall is in our <a href="/privacy">Privacy Policy</a>. Questions: {contact}</p>'),
]}

TITLES = {
    'privacy': {'th': 'นโยบายความเป็นส่วนตัว', 'en': 'Privacy Policy'},
    'terms': {'th': 'ข้อกำหนดและเงื่อนไขการใช้บริการ', 'en': 'Terms & Conditions'},
    'cookies': {'th': 'นโยบายคุกกี้', 'en': 'Cookie Policy'},
}
DOCS = {'privacy': PRIVACY, 'terms': TERMS, 'cookies': COOKIE_DOC}
