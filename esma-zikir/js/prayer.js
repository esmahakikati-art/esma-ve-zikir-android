/*
 * prayer.js — offline prayer-times helper (global `PT`).
 * Requires adhan.min.js (global `adhan`) to be loaded first.
 * Works in browsers / WebViews (plain <script>) and in Node (require).
 *
 * Date convention: PT.compute(lat, lon, date, ...) uses the calendar day
 * (year/month/day) of `date` as seen in the JS runtime's local time zone,
 * exactly like adhan. To compute for "today in city X" when the device is in
 * another zone, pass PT.dayInTz(new Date(), city.tz).
 */
(function (root, factory) {
  var adhanLib = root.adhan || (typeof require === 'function' ? require('./adhan.min.js') : null);
  var PT = factory(adhanLib);
  if (typeof module === 'object' && module.exports) module.exports = PT;
  root.PT = PT;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (adhan) {
  'use strict';
  if (!adhan) throw new Error('prayer.js: adhan.min.js must be loaded first');

  var CM = adhan.CalculationMethod;

  // ---- Methods ------------------------------------------------------------
  // Diyanet: adhan's Turkey method (Fajr 18°, Isha 17°, temkin: sunrise -7,
  // dhuhr +5, asr +4, maghrib +7). Verified against official Diyanet tables
  // (see test.js); `extra` holds any additional per-prayer minute tweaks.
  var METHODS = [
    { key: 'diyanet',      fn: 'Turkey',                label: { tr: 'Diyanet İşleri Başkanlığı (Türkiye)', en: 'Diyanet (Turkey)', ar: 'رئاسة الشؤون الدينية التركية' } },
    { key: 'mwl',          fn: 'MuslimWorldLeague',     label: { tr: 'Dünya İslam Birliği (MWL)', en: 'Muslim World League', ar: 'رابطة العالم الإسلامي' } },
    { key: 'isna',         fn: 'NorthAmerica',          label: { tr: 'ISNA (Kuzey Amerika)', en: 'ISNA (North America)', ar: 'الجمعية الإسلامية لأمريكا الشمالية' } },
    { key: 'egypt',        fn: 'Egyptian',              label: { tr: 'Mısır Genel Ölçüm Kurumu', en: 'Egyptian General Authority of Survey', ar: 'الهيئة المصرية العامة للمساحة' } },
    { key: 'umm_al_qura',  fn: 'UmmAlQura',             label: { tr: 'Ümmü’l-Kurâ (Mekke)', en: 'Umm al-Qura (Makkah)', ar: 'أم القرى (مكة المكرمة)' } },
    { key: 'karachi',      fn: 'Karachi',               label: { tr: 'Karaçi İslami İlimler Üniversitesi', en: 'University of Islamic Sciences, Karachi', ar: 'جامعة العلوم الإسلامية بكراتشي' } },
    { key: 'dubai',        fn: 'Dubai',                 label: { tr: 'Dubai (BAE)', en: 'Dubai (UAE)', ar: 'دبي (الإمارات)' } },
    { key: 'kuwait',       fn: 'Kuwait',                label: { tr: 'Kuveyt', en: 'Kuwait', ar: 'الكويت' } },
    { key: 'qatar',        fn: 'Qatar',                 label: { tr: 'Katar', en: 'Qatar', ar: 'قطر' } },
    { key: 'singapore',    fn: 'Singapore',             label: { tr: 'Singapur / Malezya / Endonezya', en: 'Singapore / Malaysia / Indonesia', ar: 'سنغافورة / ماليزيا / إندونيسيا' } },
    { key: 'moonsighting', fn: 'MoonsightingCommittee', label: { tr: 'Moonsighting Committee', en: 'Moonsighting Committee', ar: 'لجنة رؤية الهلال' } },
    { key: 'tehran',       fn: 'Tehran',                label: { tr: 'Tahran Jeofizik Enstitüsü', en: 'Institute of Geophysics, Tehran', ar: 'معهد الجيوفيزياء، طهران' } }
  ];
  var BY_KEY = {};
  METHODS.forEach(function (m) { BY_KEY[m.key] = m; });

  // Extra minute adjustments on top of adhan's own method adjustments.
  var EXTRA = {
    diyanet: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 }
  };

  // ---- Auto method --------------------------------------------------------
  var COUNTRY_METHOD = {
    TR: 'diyanet', CY: 'diyanet',
    SA: 'umm_al_qura', YE: 'umm_al_qura',
    EG: 'egypt', SD: 'egypt', LY: 'egypt',
    PK: 'karachi', IN: 'karachi', BD: 'karachi', AF: 'karachi',
    AE: 'dubai', KW: 'kuwait', QA: 'qatar', BH: 'qatar', OM: 'dubai',
    SG: 'singapore', MY: 'singapore', ID: 'singapore', BN: 'singapore',
    IR: 'tehran',
    US: 'isna', CA: 'isna'
  };
  var TZ_COUNTRY = {
    'Europe/Istanbul': 'TR', 'Asia/Istanbul': 'TR', 'Asia/Famagusta': 'CY', 'Asia/Nicosia': 'CY',
    'Asia/Riyadh': 'SA', 'Africa/Cairo': 'EG', 'Asia/Karachi': 'PK', 'Asia/Kolkata': 'IN',
    'Asia/Calcutta': 'IN', 'Asia/Dhaka': 'BD', 'Asia/Dubai': 'AE', 'Asia/Kuwait': 'KW',
    'Asia/Qatar': 'QA', 'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM', 'Asia/Singapore': 'SG',
    'Asia/Kuala_Lumpur': 'MY', 'Asia/Kuching': 'MY', 'Asia/Jakarta': 'ID', 'Asia/Makassar': 'ID',
    'Asia/Jayapura': 'ID', 'Asia/Pontianak': 'ID', 'Asia/Brunei': 'BN', 'Asia/Tehran': 'IR',
    'Asia/Aden': 'YE', 'Africa/Khartoum': 'SD', 'Africa/Tripoli': 'LY', 'Asia/Kabul': 'AF'
  };
  function autoMethod(tzName, countryCode) {
    var cc = (countryCode || '').toUpperCase() || TZ_COUNTRY[tzName] || '';
    if (!cc && tzName) {
      if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Indiana|Kentucky|Boise|Juneau|Sitka|Nome|Menominee|North_Dakota|Adak|Metlakatla|Yakutat)/.test(tzName) || tzName === 'Pacific/Honolulu') cc = 'US';
      else if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton|Whitehorse|Yellowknife|Iqaluit|Glace_Bay|Goose_Bay|Swift_Current|Dawson|Inuvik|Rankin_Inlet|Resolute|Cambridge_Bay|Atikokan|Creston|Fort_Nelson)/.test(tzName)) cc = 'CA';
    }
    if (cc && COUNTRY_METHOD[cc]) return COUNTRY_METHOD[cc];
    return 'mwl';
  }

  // ---- Compute ------------------------------------------------------------
  function defaultMadhab(methodKey) {
    // Diyanet's official ikindi is asr-ı evvel (shadow ratio 1), which adhan
    // calls "shafi"; verified against the official tables. Hanafi (asr-ı sani)
    // is only the default for Karachi.
    return methodKey === 'karachi' ? 'hanafi' : 'shafi';
  }

  function params(methodKey, madhab, lat, lon, highLatRule) {
    var m = BY_KEY[methodKey] || BY_KEY.mwl;
    var p = CM[m.fn]();
    p.madhab = (madhab || defaultMadhab(m.key)) === 'hanafi' ? adhan.Madhab.Hanafi : adhan.Madhab.Shafi;
    if (highLatRule) {
      p.highLatitudeRule = highLatRule;
    } else if (Math.abs(lat) > 48) {
      p.highLatitudeRule = adhan.HighLatitudeRule.recommended(new adhan.Coordinates(Math.abs(lat), lon));
    }
    var ex = EXTRA[m.key];
    if (ex) for (var k in ex) p.adjustments[k] = (p.adjustments[k] || 0) + ex[k];
    return p;
  }

  function toDate(d) {
    if (d instanceof Date) return d;
    if (d && typeof d === 'object' && 'y' in d) return new Date(d.y, d.m - 1, d.d);
    return new Date();
  }

  function compute(lat, lon, date, methodKey, madhab, highLatRule) {
    var pt = new adhan.PrayerTimes(new adhan.Coordinates(lat, lon), toDate(date),
      params(methodKey, madhab, lat, lon, highLatRule));
    return { fajr: pt.fajr, sunrise: pt.sunrise, dhuhr: pt.dhuhr, asr: pt.asr, maghrib: pt.maghrib, isha: pt.isha };
  }

  var ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  function next(times, now) {
    var t = (now || new Date()).getTime();
    for (var i = 0; i < ORDER.length; i++) {
      var k = ORDER[i];
      if (times[k] && times[k].getTime() > t) return { key: k, at: times[k] };
    }
    return null;
  }

  // Calendar day "now" in an IANA zone, as a local-midnight Date for compute().
  function dayInTz(date, tz) {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric' })
      .formatToParts(date || new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    return new Date(+o.year, +o.month - 1, +o.day);
  }

  function fmt(date, tz, locale) {
    if (!date || isNaN(date)) return '--:--';
    var lang = (locale || 'en').slice(0, 2);
    var opts = { hour: '2-digit', minute: '2-digit', timeZone: tz || undefined };
    if (lang === 'tr' || lang === 'ar') opts.hourCycle = 'h23';
    var loc = lang === 'ar' ? 'ar-u-nu-latn' : (locale || 'en');
    try { return new Intl.DateTimeFormat(loc, opts).format(date); }
    catch (e) { delete opts.timeZone; return new Intl.DateTimeFormat(loc, opts).format(date); }
  }

  // ---- Cities -------------------------------------------------------------
  // [tr, en, ar, country, lat, lon, tz]
  var RAW = [
    // Turkey
    ['İstanbul','Istanbul','إسطنبول','TR',41.01,28.98,'Europe/Istanbul'],
    ['Ankara','Ankara','أنقرة','TR',39.93,32.86,'Europe/Istanbul'],
    ['İzmir','Izmir','إزمير','TR',38.42,27.14,'Europe/Istanbul'],
    ['Bursa','Bursa','بورصة','TR',40.19,29.06,'Europe/Istanbul'],
    ['Antalya','Antalya','أنطاليا','TR',36.90,30.70,'Europe/Istanbul'],
    ['Konya','Konya','قونية','TR',37.87,32.48,'Europe/Istanbul'],
    ['Adana','Adana','أضنة','TR',37.00,35.32,'Europe/Istanbul'],
    ['Gaziantep','Gaziantep','غازي عنتاب','TR',37.07,37.38,'Europe/Istanbul'],
    ['Şanlıurfa','Sanliurfa','شانلي أورفا','TR',37.16,38.79,'Europe/Istanbul'],
    ['Kocaeli (İzmit)','Kocaeli (Izmit)','كوجالي (إزميت)','TR',40.77,29.92,'Europe/Istanbul'],
    ['Mersin','Mersin','مرسين','TR',36.81,34.64,'Europe/Istanbul'],
    ['Diyarbakır','Diyarbakir','ديار بكر','TR',37.91,40.24,'Europe/Istanbul'],
    ['Hatay (Antakya)','Hatay (Antakya)','هاتاي (أنطاكيا)','TR',36.20,36.16,'Europe/Istanbul'],
    ['Manisa','Manisa','مانيسا','TR',38.61,27.43,'Europe/Istanbul'],
    ['Kayseri','Kayseri','قيصري','TR',38.73,35.49,'Europe/Istanbul'],
    ['Samsun','Samsun','سامسون','TR',41.29,36.33,'Europe/Istanbul'],
    ['Balıkesir','Balikesir','باليكسير','TR',39.65,27.88,'Europe/Istanbul'],
    ['Kahramanmaraş','Kahramanmaras','قهرمان مرعش','TR',37.58,36.94,'Europe/Istanbul'],
    ['Van','Van','وان','TR',38.50,43.38,'Europe/Istanbul'],
    ['Aydın','Aydin','أيدين','TR',37.84,27.85,'Europe/Istanbul'],
    ['Denizli','Denizli','دنيزلي','TR',37.78,29.09,'Europe/Istanbul'],
    ['Sakarya (Adapazarı)','Sakarya (Adapazari)','صقاريا','TR',40.78,30.40,'Europe/Istanbul'],
    ['Tekirdağ','Tekirdag','تكيرداغ','TR',40.98,27.51,'Europe/Istanbul'],
    ['Muğla','Mugla','موغلا','TR',37.22,28.36,'Europe/Istanbul'],
    ['Eskişehir','Eskisehir','إسكي شهير','TR',39.78,30.52,'Europe/Istanbul'],
    ['Mardin','Mardin','ماردين','TR',37.31,40.74,'Europe/Istanbul'],
    ['Malatya','Malatya','ملاطية','TR',38.36,38.31,'Europe/Istanbul'],
    ['Trabzon','Trabzon','طرابزون','TR',41.00,39.72,'Europe/Istanbul'],
    ['Erzurum','Erzurum','أرضروم','TR',39.90,41.27,'Europe/Istanbul'],
    ['Sivas','Sivas','سيواس','TR',39.75,37.02,'Europe/Istanbul'],
    ['Batman','Batman','باطمان','TR',37.88,41.13,'Europe/Istanbul'],
    ['Elazığ','Elazig','إلازيغ','TR',38.67,39.22,'Europe/Istanbul'],
    // Northern Cyprus
    ['Lefkoşa','Nicosia','نيقوسيا','CY',35.19,33.36,'Asia/Nicosia'],
    // Saudi Arabia & Gulf
    ['Mekke','Makkah','مكة المكرمة','SA',21.42,39.83,'Asia/Riyadh'],
    ['Medine','Madinah','المدينة المنورة','SA',24.47,39.61,'Asia/Riyadh'],
    ['Riyad','Riyadh','الرياض','SA',24.71,46.68,'Asia/Riyadh'],
    ['Cidde','Jeddah','جدة','SA',21.49,39.19,'Asia/Riyadh'],
    ['Dammam','Dammam','الدمام','SA',26.43,50.10,'Asia/Riyadh'],
    ['Dubai','Dubai','دبي','AE',25.20,55.27,'Asia/Dubai'],
    ['Abu Dabi','Abu Dhabi','أبو ظبي','AE',24.45,54.38,'Asia/Dubai'],
    ['Şarika','Sharjah','الشارقة','AE',25.35,55.42,'Asia/Dubai'],
    ['Kuveyt','Kuwait City','مدينة الكويت','KW',29.38,47.99,'Asia/Kuwait'],
    ['Doha','Doha','الدوحة','QA',25.29,51.53,'Asia/Qatar'],
    ['Manama','Manama','المنامة','BH',26.23,50.59,'Asia/Bahrain'],
    ['Maskat','Muscat','مسقط','OM',23.59,58.41,'Asia/Muscat'],
    ['Sana','Sanaa','صنعاء','YE',15.37,44.19,'Asia/Aden'],
    ['Aden','Aden','عدن','YE',12.79,45.04,'Asia/Aden'],
    // Levant, Iraq, Iran
    ['Kudüs','Jerusalem','القدس','PS',31.78,35.23,'Asia/Jerusalem'],
    ['Gazze','Gaza','غزة','PS',31.50,34.47,'Asia/Gaza'],
    ['Amman','Amman','عمّان','JO',31.95,35.93,'Asia/Amman'],
    ['Şam','Damascus','دمشق','SY',33.51,36.29,'Asia/Damascus'],
    ['Halep','Aleppo','حلب','SY',36.20,37.13,'Asia/Damascus'],
    ['Beyrut','Beirut','بيروت','LB',33.89,35.50,'Asia/Beirut'],
    ['Bağdat','Baghdad','بغداد','IQ',33.31,44.37,'Asia/Baghdad'],
    ['Basra','Basra','البصرة','IQ',30.51,47.81,'Asia/Baghdad'],
    ['Erbil','Erbil','أربيل','IQ',36.19,44.01,'Asia/Baghdad'],
    ['Musul','Mosul','الموصل','IQ',36.34,43.13,'Asia/Baghdad'],
    ['Necef','Najaf','النجف','IQ',32.03,44.35,'Asia/Baghdad'],
    ['Tahran','Tehran','طهران','IR',35.69,51.39,'Asia/Tehran'],
    ['Meşhed','Mashhad','مشهد','IR',36.30,59.61,'Asia/Tehran'],
    ['İsfahan','Isfahan','أصفهان','IR',32.65,51.67,'Asia/Tehran'],
    ['Tebriz','Tabriz','تبريز','IR',38.08,46.29,'Asia/Tehran'],
    ['Şiraz','Shiraz','شيراز','IR',29.59,52.58,'Asia/Tehran'],
    // Caucasus & Central Asia
    ['Bakü','Baku','باكو','AZ',40.41,49.87,'Asia/Baku'],
    ['Tiflis','Tbilisi','تبليسي','GE',41.72,44.79,'Asia/Tbilisi'],
    ['Taşkent','Tashkent','طشقند','UZ',41.30,69.24,'Asia/Tashkent'],
    ['Semerkant','Samarkand','سمرقند','UZ',39.65,66.96,'Asia/Samarkand'],
    ['Buhara','Bukhara','بخارى','UZ',39.77,64.42,'Asia/Samarkand'],
    ['Almatı','Almaty','ألماتي','KZ',43.24,76.89,'Asia/Almaty'],
    ['Astana','Astana','أستانا','KZ',51.17,71.45,'Asia/Almaty'],
    ['Bişkek','Bishkek','بيشكك','KG',42.87,74.59,'Asia/Bishkek'],
    ['Duşanbe','Dushanbe','دوشنبه','TJ',38.56,68.79,'Asia/Dushanbe'],
    ['Aşkabat','Ashgabat','عشق آباد','TM',37.96,58.33,'Asia/Ashgabat'],
    ['Kabil','Kabul','كابل','AF',34.56,69.21,'Asia/Kabul'],
    ['Kazan','Kazan','قازان','RU',55.79,49.12,'Europe/Moscow'],
    ['Moskova','Moscow','موسكو','RU',55.76,37.62,'Europe/Moscow'],
    ['Mahaçkale','Makhachkala','محج قلعة','RU',42.98,47.50,'Europe/Moscow'],
    ['Grozni','Grozny','غروزني','RU',43.32,45.69,'Europe/Moscow'],
    ['Ufa','Ufa','أوفا','RU',54.74,55.97,'Asia/Yekaterinburg'],
    // South Asia
    ['Karaçi','Karachi','كراتشي','PK',24.86,67.01,'Asia/Karachi'],
    ['Lahor','Lahore','لاهور','PK',31.55,74.34,'Asia/Karachi'],
    ['İslamabad','Islamabad','إسلام آباد','PK',33.68,73.05,'Asia/Karachi'],
    ['Peşaver','Peshawar','بيشاور','PK',34.01,71.58,'Asia/Karachi'],
    ['Faysalabad','Faisalabad','فيصل آباد','PK',31.42,73.08,'Asia/Karachi'],
    ['Ketta','Quetta','كويتا','PK',30.18,66.98,'Asia/Karachi'],
    ['Delhi','Delhi','دلهي','IN',28.61,77.21,'Asia/Kolkata'],
    ['Mumbai','Mumbai','مومباي','IN',19.08,72.88,'Asia/Kolkata'],
    ['Haydarabad','Hyderabad','حيدر آباد','IN',17.39,78.49,'Asia/Kolkata'],
    ['Kalküta','Kolkata','كولكاتا','IN',22.57,88.36,'Asia/Kolkata'],
    ['Bangalor','Bengaluru','بنغالور','IN',12.97,77.59,'Asia/Kolkata'],
    ['Lucknow','Lucknow','لكناو','IN',26.85,80.95,'Asia/Kolkata'],
    ['Srinagar','Srinagar','سريناغار','IN',34.08,74.80,'Asia/Kolkata'],
    ['Dakka','Dhaka','دكا','BD',23.81,90.41,'Asia/Dhaka'],
    ['Çittagong','Chittagong','شيتاغونغ','BD',22.36,91.78,'Asia/Dhaka'],
    ['Kolombo','Colombo','كولومبو','LK',6.93,79.86,'Asia/Colombo'],
    ['Male','Male','ماليه','MV',4.18,73.51,'Indian/Maldives'],
    ['Katmandu','Kathmandu','كاتماندو','NP',27.72,85.32,'Asia/Kathmandu'],
    // Southeast & East Asia
    ['Cakarta','Jakarta','جاكرتا','ID',-6.21,106.85,'Asia/Jakarta'],
    ['Surabaya','Surabaya','سورابايا','ID',-7.25,112.75,'Asia/Jakarta'],
    ['Bandung','Bandung','باندونغ','ID',-6.92,107.61,'Asia/Jakarta'],
    ['Medan','Medan','ميدان','ID',3.59,98.67,'Asia/Jakarta'],
    ['Banda Açe','Banda Aceh','باندا آتشيه','ID',5.55,95.32,'Asia/Jakarta'],
    ['Makassar','Makassar','ماكاسار','ID',-5.15,119.43,'Asia/Makassar'],
    ['Kuala Lumpur','Kuala Lumpur','كوالالمبور','MY',3.14,101.69,'Asia/Kuala_Lumpur'],
    ['Penang (George Town)','Penang (George Town)','بينانغ','MY',5.41,100.33,'Asia/Kuala_Lumpur'],
    ['Kuçing','Kuching','كوتشينغ','MY',1.55,110.34,'Asia/Kuching'],
    ['Singapur','Singapore','سنغافورة','SG',1.35,103.82,'Asia/Singapore'],
    ['Bandar Seri Begawan','Bandar Seri Begawan','بندر سري بكاوان','BN',4.90,114.94,'Asia/Brunei'],
    ['Bangkok','Bangkok','بانكوك','TH',13.76,100.50,'Asia/Bangkok'],
    ['Manila','Manila','مانيلا','PH',14.60,120.98,'Asia/Manila'],
    ['Marawi','Marawi','مراوي','PH',8.00,124.29,'Asia/Manila'],
    ['Pekin','Beijing','بكين','CN',39.90,116.41,'Asia/Shanghai'],
    ['Urumçi','Urumqi','أورومتشي','CN',43.83,87.62,'Asia/Urumqi'],
    ['Kaşgar','Kashgar','كاشغر','CN',39.47,75.99,'Asia/Urumqi'],
    ['Tokyo','Tokyo','طوكيو','JP',35.68,139.69,'Asia/Tokyo'],
    ['Seul','Seoul','سيول','KR',37.57,126.98,'Asia/Seoul'],
    ['Hong Kong','Hong Kong','هونغ كونغ','HK',22.32,114.17,'Asia/Hong_Kong'],
    // North Africa
    ['Kahire','Cairo','القاهرة','EG',30.04,31.24,'Africa/Cairo'],
    ['İskenderiye','Alexandria','الإسكندرية','EG',31.20,29.92,'Africa/Cairo'],
    ['Hartum','Khartoum','الخرطوم','SD',15.50,32.56,'Africa/Khartoum'],
    ['Trablus','Tripoli','طرابلس','LY',32.89,13.19,'Africa/Tripoli'],
    ['Bingazi','Benghazi','بنغازي','LY',32.12,20.07,'Africa/Tripoli'],
    ['Tunus','Tunis','تونس','TN',36.81,10.18,'Africa/Tunis'],
    ['Cezayir','Algiers','الجزائر','DZ',36.75,3.06,'Africa/Algiers'],
    ['Oran','Oran','وهران','DZ',35.70,-0.63,'Africa/Algiers'],
    ['Kazablanka','Casablanca','الدار البيضاء','MA',33.57,-7.59,'Africa/Casablanca'],
    ['Rabat','Rabat','الرباط','MA',34.02,-6.84,'Africa/Casablanca'],
    ['Fes','Fez','فاس','MA',34.03,-5.00,'Africa/Casablanca'],
    ['Marakeş','Marrakesh','مراكش','MA',31.63,-7.99,'Africa/Casablanca'],
    ['Tanca','Tangier','طنجة','MA',35.76,-5.83,'Africa/Casablanca'],
    ['Nuakşot','Nouakchott','نواكشوط','MR',18.08,-15.98,'Africa/Nouakchott'],
    // Sub-Saharan Africa
    ['Lagos','Lagos','لاغوس','NG',6.52,3.38,'Africa/Lagos'],
    ['Kano','Kano','كانو','NG',12.00,8.52,'Africa/Lagos'],
    ['Abuja','Abuja','أبوجا','NG',9.08,7.40,'Africa/Lagos'],
    ['Dakar','Dakar','داكار','SN',14.72,-17.47,'Africa/Dakar'],
    ['Bamako','Bamako','باماكو','ML',12.64,-8.00,'Africa/Bamako'],
    ['Niamey','Niamey','نيامي','NE',13.51,2.13,'Africa/Niamey'],
    ['Encamena','N\'Djamena','نجامينا','TD',12.13,15.06,'Africa/Ndjamena'],
    ['Mogadişu','Mogadishu','مقديشو','SO',2.05,45.32,'Africa/Mogadishu'],
    ['Cibuti','Djibouti','جيبوتي','DJ',11.59,43.15,'Africa/Djibouti'],
    ['Addis Ababa','Addis Ababa','أديس أبابا','ET',9.03,38.74,'Africa/Addis_Ababa'],
    ['Nairobi','Nairobi','نيروبي','KE',-1.29,36.82,'Africa/Nairobi'],
    ['Mombasa','Mombasa','مومباسا','KE',-4.04,39.67,'Africa/Nairobi'],
    ['Darüsselam','Dar es Salaam','دار السلام','TZ',-6.79,39.21,'Africa/Dar_es_Salaam'],
    ['Zanzibar','Zanzibar','زنجبار','TZ',-6.16,39.19,'Africa/Dar_es_Salaam'],
    ['Akra','Accra','أكرا','GH',5.60,-0.19,'Africa/Accra'],
    ['Conakry','Conakry','كوناكري','GN',9.64,-13.58,'Africa/Conakry'],
    ['Johannesburg','Johannesburg','جوهانسبرغ','ZA',-26.20,28.05,'Africa/Johannesburg'],
    ['Cape Town','Cape Town','كيب تاون','ZA',-33.92,18.42,'Africa/Johannesburg'],
    ['Durban','Durban','ديربان','ZA',-29.86,31.02,'Africa/Johannesburg'],
    // Europe
    ['Londra','London','لندن','GB',51.51,-0.13,'Europe/London'],
    ['Birmingham','Birmingham','برمنغهام','GB',52.49,-1.89,'Europe/London'],
    ['Manchester','Manchester','مانشستر','GB',53.48,-2.24,'Europe/London'],
    ['Bradford','Bradford','برادفورد','GB',53.80,-1.75,'Europe/London'],
    ['Glasgow','Glasgow','غلاسكو','GB',55.86,-4.25,'Europe/London'],
    ['Dublin','Dublin','دبلن','IE',53.35,-6.26,'Europe/Dublin'],
    ['Paris','Paris','باريس','FR',48.86,2.35,'Europe/Paris'],
    ['Marsilya','Marseille','مرسيليا','FR',43.30,5.37,'Europe/Paris'],
    ['Lyon','Lyon','ليون','FR',45.76,4.84,'Europe/Paris'],
    ['Strazburg','Strasbourg','ستراسبورغ','FR',48.57,7.75,'Europe/Paris'],
    ['Berlin','Berlin','برلين','DE',52.52,13.40,'Europe/Berlin'],
    ['Köln','Cologne','كولونيا','DE',50.94,6.96,'Europe/Berlin'],
    ['Frankfurt','Frankfurt','فرانكفورت','DE',50.11,8.68,'Europe/Berlin'],
    ['Hamburg','Hamburg','هامبورغ','DE',53.55,9.99,'Europe/Berlin'],
    ['Münih','Munich','ميونخ','DE',48.14,11.58,'Europe/Berlin'],
    ['Stuttgart','Stuttgart','شتوتغارت','DE',48.78,9.18,'Europe/Berlin'],
    ['Duisburg','Duisburg','دويسبورغ','DE',51.43,6.76,'Europe/Berlin'],
    ['Düsseldorf','Dusseldorf','دوسلدورف','DE',51.23,6.77,'Europe/Berlin'],
    ['Amsterdam','Amsterdam','أمستردام','NL',52.37,4.90,'Europe/Amsterdam'],
    ['Rotterdam','Rotterdam','روتردام','NL',51.92,4.48,'Europe/Amsterdam'],
    ['Lahey','The Hague','لاهاي','NL',52.08,4.30,'Europe/Amsterdam'],
    ['Brüksel','Brussels','بروكسل','BE',50.85,4.35,'Europe/Brussels'],
    ['Anvers','Antwerp','أنتويرب','BE',51.22,4.40,'Europe/Brussels'],
    ['Viyana','Vienna','فيينا','AT',48.21,16.37,'Europe/Vienna'],
    ['Zürih','Zurich','زيورخ','CH',47.38,8.54,'Europe/Zurich'],
    ['Cenevre','Geneva','جنيف','CH',46.20,6.14,'Europe/Zurich'],
    ['Stockholm','Stockholm','ستوكهولم','SE',59.33,18.07,'Europe/Stockholm'],
    ['Malmö','Malmo','مالمو','SE',55.60,13.00,'Europe/Stockholm'],
    ['Oslo','Oslo','أوسلو','NO',59.91,10.75,'Europe/Oslo'],
    ['Kopenhag','Copenhagen','كوبنهاغن','DK',55.68,12.57,'Europe/Copenhagen'],
    ['Helsinki','Helsinki','هلسنكي','FI',60.17,24.94,'Europe/Helsinki'],
    ['Madrid','Madrid','مدريد','ES',40.42,-3.70,'Europe/Madrid'],
    ['Barselona','Barcelona','برشلونة','ES',41.39,2.17,'Europe/Madrid'],
    ['Lizbon','Lisbon','لشبونة','PT',38.72,-9.14,'Europe/Lisbon'],
    ['Roma','Rome','روما','IT',41.90,12.50,'Europe/Rome'],
    ['Milano','Milan','ميلانو','IT',45.46,9.19,'Europe/Rome'],
    ['Atina','Athens','أثينا','GR',37.98,23.73,'Europe/Athens'],
    ['Gümülcine','Komotini','كوموتيني','GR',41.12,25.41,'Europe/Athens'],
    ['Saraybosna','Sarajevo','سراييفو','BA',43.86,18.41,'Europe/Sarajevo'],
    ['Priştine','Pristina','بريشتينا','XK',42.66,21.17,'Europe/Belgrade'],
    ['Tiran','Tirana','تيرانا','AL',41.33,19.82,'Europe/Tirane'],
    ['Üsküp','Skopje','سكوبيه','MK',42.00,21.43,'Europe/Skopje'],
    ['Sofya','Sofia','صوفيا','BG',42.70,23.32,'Europe/Sofia'],
    ['Kırcaali','Kardzhali','كارجالي','BG',41.65,25.37,'Europe/Sofia'],
    ['Bükreş','Bucharest','بوخارست','RO',44.43,26.10,'Europe/Bucharest'],
    ['Köstence','Constanta','كونستانتا','RO',44.18,28.63,'Europe/Bucharest'],
    ['Belgrad','Belgrade','بلغراد','RS',44.79,20.45,'Europe/Belgrade'],
    ['Zagreb','Zagreb','زغرب','HR',45.81,15.98,'Europe/Zagreb'],
    ['Budapeşte','Budapest','بودابست','HU',47.50,19.04,'Europe/Budapest'],
    ['Varşova','Warsaw','وارسو','PL',52.23,21.01,'Europe/Warsaw'],
    ['Prag','Prague','براغ','CZ',50.08,14.44,'Europe/Prague'],
    ['Kiev','Kyiv','كييف','UA',50.45,30.52,'Europe/Kyiv'],
    ['Akmescit','Simferopol','سيمفروبول','UA',44.95,34.10,'Europe/Simferopol'],
    // Americas
    ['New York','New York','نيويورك','US',40.71,-74.01,'America/New_York'],
    ['Washington','Washington, D.C.','واشنطن','US',38.91,-77.04,'America/New_York'],
    ['Chicago','Chicago','شيكاغو','US',41.88,-87.63,'America/Chicago'],
    ['Detroit','Detroit','ديترويت','US',42.33,-83.05,'America/Detroit'],
    ['Dearborn','Dearborn','ديربورن','US',42.32,-83.18,'America/Detroit'],
    ['Houston','Houston','هيوستن','US',29.76,-95.37,'America/Chicago'],
    ['Dallas','Dallas','دالاس','US',32.78,-96.80,'America/Chicago'],
    ['Los Angeles','Los Angeles','لوس أنجلوس','US',34.05,-118.24,'America/Los_Angeles'],
    ['San Francisco','San Francisco','سان فرانسيسكو','US',37.77,-122.42,'America/Los_Angeles'],
    ['Philadelphia','Philadelphia','فيلادلفيا','US',39.95,-75.17,'America/New_York'],
    ['Atlanta','Atlanta','أتلانتا','US',33.75,-84.39,'America/New_York'],
    ['Minneapolis','Minneapolis','مينيابوليس','US',44.98,-93.27,'America/Chicago'],
    ['Paterson','Paterson','باترسون','US',40.92,-74.17,'America/New_York'],
    ['Toronto','Toronto','تورونتو','CA',43.65,-79.38,'America/Toronto'],
    ['Montreal','Montreal','مونتريال','CA',45.50,-73.57,'America/Toronto'],
    ['Vancouver','Vancouver','فانكوفر','CA',49.28,-123.12,'America/Vancouver'],
    ['Calgary','Calgary','كالغاري','CA',51.05,-114.07,'America/Edmonton'],
    ['Ottawa','Ottawa','أوتاوا','CA',45.42,-75.70,'America/Toronto'],
    ['Meksiko','Mexico City','مكسيكو سيتي','MX',19.43,-99.13,'America/Mexico_City'],
    ['São Paulo','São Paulo','ساو باولو','BR',-23.55,-46.63,'America/Sao_Paulo'],
    ['Rio de Janeiro','Rio de Janeiro','ريو دي جانيرو','BR',-22.91,-43.17,'America/Sao_Paulo'],
    ['Buenos Aires','Buenos Aires','بوينس آيرس','AR',-34.60,-58.38,'America/Argentina/Buenos_Aires'],
    ['Santiago','Santiago','سانتياغو','CL',-33.45,-70.67,'America/Santiago'],
    ['Bogota','Bogota','بوغوتا','CO',4.71,-74.07,'America/Bogota'],
    ['Karakas','Caracas','كاراكاس','VE',10.48,-66.90,'America/Caracas'],
    ['Port of Spain','Port of Spain','بورت أوف سبين','TT',10.66,-61.51,'America/Port_of_Spain'],
    ['Paramaribo','Paramaribo','باراماريبو','SR',5.85,-55.20,'America/Paramaribo'],
    // Oceania
    ['Sidney','Sydney','سيدني','AU',-33.87,151.21,'Australia/Sydney'],
    ['Melbourne','Melbourne','ملبورن','AU',-37.81,144.96,'Australia/Melbourne'],
    ['Brisbane','Brisbane','بريزبن','AU',-27.47,153.03,'Australia/Brisbane'],
    ['Perth','Perth','بيرث','AU',-31.95,115.86,'Australia/Perth'],
    ['Adelaide','Adelaide','أديلايد','AU',-34.93,138.60,'Australia/Adelaide'],
    ['Auckland','Auckland','أوكلاند','NZ',-36.85,174.76,'Pacific/Auckland']
  ];
  var CITIES = RAW.map(function (r) {
    return { n: { tr: r[0], en: r[1], ar: r[2] }, c: r[3], lat: r[4], lon: r[5], tz: r[6] };
  });

  return {
    METHODS: METHODS.map(function (m) { return { key: m.key, label: m.label }; }),
    EXTRA: EXTRA,
    ORDER: ORDER,
    autoMethod: autoMethod,
    defaultMadhab: defaultMadhab,
    compute: compute,
    next: next,
    dayInTz: dayInTz,
    fmt: fmt,
    CITIES: CITIES
  };
});
