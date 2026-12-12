/* Dini günler takvimi. Tarihler tahmin DEĞİLDİR: Diyanet İşleri Başkanlığı'nın yayımladığı "Dini Günler" takviminden alınmıştır.
   Kaynak: Diyanet İşleri Başkanlığı, 2026-2027 Dini Günler Takvimi (namazvakitleri.diyanet.gov.tr hicri ay başları ile karşılaştırıldı;
   aynı liste Evrensel 24.08.2026, Milli Gazete 11.11.2026, CNN Türk haberlerinde Diyanet kaynaklı olarak yer alır).
   Diğer ülkelerde hilal gözlemine göre bir gün fark olabilir; uygulama bunu kullanıcıya belirtir.
   Yeni yıl eklemek için: Diyanet yeni takvimi açıklayınca aynı biçimde satır ekleyin. Uydurma ya da hesapla tarih eklemeyin.
   d: tarih (gece ibadeti olanlarda o günün akşamı), n: kaç gün sürer, k: tür (night = kandil/kadir gibi gece; day = gün; feast = bayram) */
window.HOLY_SRC={tr:'Diyanet İşleri Başkanlığı, Dini Günler Takvimi',en:'Presidency of Religious Affairs of Türkiye (Diyanet), Religious Days Calendar',ar:'رئاسة الشؤون الدينية التركية، تقويم الأيام الدينية'};
window.HOLY=[
 {d:'2026-12-10',k:'night',id:'regaip',tr:'Regaip Kandili',en:'Raghaib Night',ar:'ليلة الرغائب',x:{tr:'Üç ayların başlangıcı',en:'Start of the three holy months',ar:'بداية الأشهر الثلاثة'}},
 {d:'2027-01-04',k:'night',id:'mirac',tr:'Miraç Kandili',en:'Night of Isra and Mi\'raj',ar:'ليلة الإسراء والمعراج'},
 {d:'2027-01-22',k:'night',id:'berat',tr:'Berat Kandili',en:'Night of Bara\'ah (mid-Sha\'ban)',ar:'ليلة النصف من شعبان'},
 {d:'2027-02-08',k:'day',id:'ramazan',tr:'Ramazan başlangıcı',en:'Start of Ramadan',ar:'بداية شهر رمضان',x:{tr:'İlk teravih 7 Şubat akşamı',en:'First tarawih on the evening of 7 February',ar:'أول تراويح مساء 7 فبراير'}},
 {d:'2027-03-05',k:'night',id:'kadir',tr:'Kadir Gecesi',en:'Laylat al-Qadr',ar:'ليلة القدر'},
 {d:'2027-03-08',k:'day',id:'arefe1',tr:'Ramazan Bayramı arifesi',en:'Eve of Eid al-Fitr',ar:'ليلة عيد الفطر'},
 {d:'2027-03-09',k:'feast',n:3,id:'fitr',tr:'Ramazan Bayramı',en:'Eid al-Fitr',ar:'عيد الفطر'},
 {d:'2027-05-15',k:'day',id:'arefe2',tr:'Kurban Bayramı arifesi',en:'Day of Arafah',ar:'يوم عرفة'},
 {d:'2027-05-16',k:'feast',n:4,id:'adha',tr:'Kurban Bayramı',en:'Eid al-Adha',ar:'عيد الأضحى'},
 {d:'2027-06-06',k:'day',id:'hicri',tr:'Hicrî Yılbaşı (1449)',en:'Islamic New Year (1449)',ar:'رأس السنة الهجرية (1449)'},
 {d:'2027-06-15',k:'day',id:'asure',tr:'Aşure Günü',en:'Day of Ashura',ar:'يوم عاشوراء'},
 {d:'2027-08-13',k:'night',id:'mevlid',tr:'Mevlid Kandili',en:'Mawlid Night',ar:'ليلة المولد النبوي'},
 {d:'2027-11-29',k:'day',id:'ucaylar',tr:'Üç ayların başlangıcı',en:'Start of the three holy months',ar:'بداية الأشهر الثلاثة'},
 {d:'2027-12-02',k:'night',id:'regaip',tr:'Regaip Kandili',en:'Raghaib Night',ar:'ليلة الرغائب'},
 {d:'2027-12-24',k:'night',id:'mirac',tr:'Miraç Kandili',en:'Night of Isra and Mi\'raj',ar:'ليلة الإسراء والمعراج'}
];

/* Mevsimlik programlar (Ramazan'a hazırlık 40 gün, Ramazan 30 gün).
   İçeriği Pınar Özkan verecek. prog:null olduğu sürece program hiçbir yerde görünmez.
   İçerik gelince prog alanını mevcut programlarla aynı biçimde doldurun:
   prog:{tr:{t:'Başlık',d:'Açıklama',n:['Yâ ...'],s:['Adım açıklaması']},en:{...},ar:{...},steps:[{ar:'يَا ...',c:33}]}
   Program from–to tarihleri arasında ana ekranda öne çıkar. */
window.SEASONAL=[
 {id:'ramazan-hazirlik',days:40,from:'2026-12-30',to:'2027-02-07',prog:null},
 {id:'ramazan',days:30,from:'2027-02-08',to:'2027-03-08',prog:null}
];
