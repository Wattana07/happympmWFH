-- =====================================================
-- Populate Branch Translations (อัปเดตข้อมูลแปลแต่ละสาขา)
-- รันหลังจาก add_branches_multilang.sql
-- =====================================================

-- ภาคเหนือ (North)
UPDATE branches SET 
  name_en = 'Chiang Mai Branch', city_en = 'Chiang Mai',
  name_id = 'Cabang Chiang Mai', city_id = 'Chiang Mai',
  name_ms = 'Cawangan Chiang Mai', city_ms = 'Chiang Mai',
  name_ar = 'فرع تشيانغ ماي', city_ar = 'تشيانغ ماي',
  address_en = '111/59 K Park Project, Nong Hoi, Mueang District, Chiang Mai 50000',
  address_id = '111/59 Proyek K Park, Nong Hoi, Distrik Mueang, Chiang Mai 50000',
  address_ms = '111/59 Projek K Park, Nong Hoi, Daerah Mueang, Chiang Mai 50000',
  address_ar = '111/59 مشروع كي بارك، نونغ هوي، منطقة مويانغ، تشيانغ ماي 50000',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-50' AND name = 'สาขาเชียงใหม่';

UPDATE branches SET 
  name_en = 'Chiang Rai Branch', city_en = 'Chiang Rai',
  name_id = 'Cabang Chiang Rai', city_id = 'Chiang Rai',
  name_ms = 'Cawangan Chiang Rai', city_ms = 'Chiang Rai',
  name_ar = 'فرع تشيانغ راي', city_ar = 'تشيانغ راي',
  address_en = '643 Phahonyothin Rd, Ban Du, Mueang Chiang Rai District, Chiang Rai 57100',
  address_id = '643 Jl. Phahonyothin, Ban Du, Distrik Mueang Chiang Rai, Chiang Rai 57100',
  address_ms = '643 Jln Phahonyothin, Ban Du, Daerah Mueang Chiang Rai, Chiang Rai 57100',
  address_ar = '643 طريق باهونيوثين، بان دو، منطقة مويانغ تشيانغ راي 57100',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-57' AND name = 'สาขาเชียงราย';

UPDATE branches SET 
  name_en = 'Phitsanulok Branch', city_en = 'Phitsanulok',
  name_id = 'Cabang Phitsanulok', city_id = 'Phitsanulok',
  name_ms = 'Cawangan Phitsanulok', city_ms = 'Phitsanulok',
  name_ar = 'فرع فتسانولوك', city_ar = 'فتسانولوك',
  address_en = '337/29 Si Lat Techochai Rd, Nai Mueang, Mueang District, Phitsanulok 65000',
  address_id = '337/29 Jl. Si Lat Techochai, Nai Mueang, Distrik Mueang, Phitsanulok 65000',
  address_ms = '337/29 Jln Si Lat Techochai, Nai Mueang, Daerah Mueang, Phitsanulok 65000',
  address_ar = '337/29 طريق سي لات تيتشوتشاي، ناي مويانغ، فتسانولوك 65000',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-65' AND name = 'สาขาพิษณุโลก';

-- ภาคตะวันออกเฉียงเหนือ (Northeast)
UPDATE branches SET 
  name_en = 'Khon Kaen Branch', city_en = 'Khon Kaen',
  name_id = 'Cabang Khon Kaen', city_id = 'Khon Kaen',
  name_ms = 'Cawangan Khon Kaen', city_ms = 'Khon Kaen',
  name_ar = 'فرع خون كاين', city_ar = 'خون كاين',
  address_en = '485/20-21 Moo 9 Sri Charn Rd, Phra Lap, Mueang Khon Kaen District, Khon Kaen 40000',
  address_id = '485/20-21 Moo 9 Jl. Sri Charn, Phra Lap, Distrik Mueang Khon Kaen, Khon Kaen 40000',
  address_ms = '485/20-21 Moo 9 Jln Sri Charn, Phra Lap, Daerah Mueang Khon Kaen, Khon Kaen 40000',
  address_ar = '485/20-21 موو 9 طريق سري تشان، فرا لاب، خون كاين 40000',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-40' AND name = 'สาขาขอนแก่น';

UPDATE branches SET 
  name_en = 'Roi Et Branch', city_en = 'Roi Et',
  name_id = 'Cabang Roi Et', city_id = 'Roi Et',
  name_ms = 'Cawangan Roi Et', city_ms = 'Roi Et',
  name_ar = 'فرع روي إت', city_ar = 'روي إت',
  address_en = '118 Moo 3 Ban On, Dong Lan, Mueang Roi Et District, Roi Et 45000',
  address_id = '118 Moo 3 Ban On, Dong Lan, Distrik Mueang Roi Et, Roi Et 45000',
  address_ms = '118 Moo 3 Ban On, Dong Lan, Daerah Mueang Roi Et, Roi Et 45000',
  address_ar = '118 موو 3 بان أون، دونغ لان، روي إت 45000',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-45' AND name = 'สาขาร้อยเอ็ด';

UPDATE branches SET 
  name_en = 'Ubon Ratchathani Branch', city_en = 'Ubon Ratchathani',
  name_id = 'Cabang Ubon Ratchathani', city_id = 'Ubon Ratchathani',
  name_ms = 'Cawangan Ubon Ratchathani', city_ms = 'Ubon Ratchathani',
  name_ar = 'فرع أوبون راتشاثاني', city_ar = 'أوبون راتشاثاني',
  address_en = '464/55-56 Moo 18 Chayangkul Rd, Kham Yai, Mueang Ubon Ratchathani District 34000',
  address_id = '464/55-56 Moo 18 Jl. Chayangkul, Kham Yai, Distrik Mueang Ubon Ratchathani 34000',
  address_ms = '464/55-56 Moo 18 Jln Chayangkul, Kham Yai, Daerah Mueang Ubon Ratchathani 34000',
  address_ar = '464/55-56 موو 18 طريق تشايانغكول، خام ياي، أوبون راتشاثاني 34000',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-34' AND name = 'สาขาอุบลราชธานี';

UPDATE branches SET 
  name_en = 'Sakon Nakhon Branch', city_en = 'Sakon Nakhon',
  name_id = 'Cabang Sakon Nakhon', city_id = 'Sakon Nakhon',
  name_ms = 'Cawangan Sakon Nakhon', city_ms = 'Sakon Nakhon',
  name_ar = 'فرع ساكون ناخون', city_ar = 'ساكون ناخون',
  address_en = '386/29 Soi Sakonthawaphi 4, Sakonthawaphi Rd, That Choeng Chum, Mueang Sakon Nakhon',
  address_id = '386/29 Gang Sakonthawaphi 4, Jl. Sakonthawaphi, That Choeng Chum, Mueang Sakon Nakhon',
  address_ms = '386/29 Lorong Sakonthawaphi 4, Jln Sakonthawaphi, Mueang Sakon Nakhon',
  address_ar = '386/29 سوي ساكونثاوابي 4، ساكون ناخون',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-47' AND name = 'สาขาสกลนคร';

UPDATE branches SET 
  name_en = 'Nakhon Ratchasima Branch', city_en = 'Nakhon Ratchasima',
  name_id = 'Cabang Nakhon Ratchasima (Korat)', city_id = 'Nakhon Ratchasima',
  name_ms = 'Cawangan Nakhon Ratchasima (Korat)', city_ms = 'Nakhon Ratchasima',
  name_ar = 'فرع ناخون راتشاسيما (كورات)', city_ar = 'ناخون راتشاسيما',
  address_en = '1184 Mitraphap Rd, Nai Mueang, Mueang District, Nakhon Ratchasima 30000',
  address_id = '1184 Jl. Mitraphap, Nai Mueang, Distrik Mueang, Nakhon Ratchasima 30000',
  address_ms = '1184 Jln Mitraphap, Nai Mueang, Daerah Mueang, Nakhon Ratchasima 30000',
  address_ar = '1184 طريق ميترافاب، ناي مويانغ، ناخون راتشاسيما 30000',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-30' AND name = 'สาขาโคราช';

-- ภาคกลาง / ภาคตะวันออก (Central / East)
UPDATE branches SET 
  name_en = 'Happy MPM Head Office', city_en = 'Bangkok',
  name_id = 'Kantor Pusat Happy MPM', city_id = 'Bangkok',
  name_ms = 'Pejabat Utama Happy MPM', city_ms = 'Bangkok',
  name_ar = 'المقر الرئيسي Happy MPM', city_ar = 'بانكوك',
  address_en = '35/30 Noble House Building, Phaya Thai Rd, Phaya Thai, Ratchathewi, Bangkok 10400',
  address_id = '35/30 Gedung Noble House, Jl. Phaya Thai, Phaya Thai, Ratchathewi, Bangkok 10400',
  address_ms = '35/30 Bangunan Noble House, Jln Phaya Thai, Phaya Thai, Ratchathewi, Bangkok 10400',
  address_ar = '35/30 مبنى نوبل هاوس، طريق فايا ثاي، بانكوك 10400',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-10' AND name = 'สำนักงานใหญ่ แฮปปี้ เอ็มพีเอ็ม';

UPDATE branches SET 
  name_en = 'Samut Sakhon Branch', city_en = 'Samut Sakhon',
  name_id = 'Cabang Samut Sakhon', city_id = 'Samut Sakhon',
  name_ms = 'Cawangan Samut Sakhon', city_ms = 'Samut Sakhon',
  name_ar = 'فرع ساموت ساخون', city_ar = 'ساموت ساخون',
  address_en = '108/5 Moo 5 Tha Mai, Krathum Baen District, Samut Sakhon 74110',
  address_id = '108/5 Moo 5 Tha Mai, Distrik Krathum Baen, Samut Sakhon 74110',
  address_ms = '108/5 Moo 5 Tha Mai, Daerah Krathum Baen, Samut Sakhon 74110',
  address_ar = '108/5 موو 5 ثا ماي، ساموت ساخون 74110',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-74' AND name = 'สาขาสมุทรสาคร';

UPDATE branches SET 
  name_en = 'Ayutthaya Branch', city_en = 'Phra Nakhon Si Ayutthaya',
  name_id = 'Cabang Ayutthaya', city_id = 'Ayutthaya',
  name_ms = 'Cawangan Ayutthaya', city_ms = 'Ayutthaya',
  name_ar = 'فرع أيوتايا', city_ar = 'أيوتايا',
  address_en = 'Amigo Toscana 155/30-31 Moo 3 Khlong Suan Phlu, Phra Nakhon Si Ayutthaya 13000',
  address_id = 'Amigo Toscana 155/30-31 Moo 3 Khlong Suan Phlu, Ayutthaya 13000',
  address_ms = 'Amigo Toscana 155/30-31 Moo 3 Khlong Suan Phlu, Ayutthaya 13000',
  address_ar = 'أميجو توسكانا 155/30-31 موو 3، أيوتايا 13000',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-14' AND name = 'สาขาพระนครศรีอยุธยา';

UPDATE branches SET 
  name_en = 'Sri Racha Branch', city_en = 'Chonburi',
  name_id = 'Cabang Sri Racha', city_id = 'Chonburi',
  name_ms = 'Cawangan Sri Racha', city_ms = 'Chonburi',
  name_ar = 'فرع سري راتشا', city_ar = 'تشونبوري',
  address_en = '101/72 Moo 10 Sri Racha-Nong Yai Bu Rd, Nong Kham, Sri Racha District, Chonburi 20230',
  address_id = '101/72 Moo 10 Jl. Sri Racha-Nong Yai Bu, Nong Kham, Distrik Sri Racha, Chonburi 20230',
  address_ms = '101/72 Moo 10 Jln Sri Racha-Nong Yai Bu, Nong Kham, Daerah Sri Racha, Chonburi 20230',
  address_ar = '101/72 موو 10 طريق سري راتشا-نونغ ياي بو، تشونبوري 20230',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-20' AND name = 'สาขาศรีราชา';

UPDATE branches SET 
  name_en = 'Aranyaprathet Branch', city_en = 'Sa Kaeo',
  name_id = 'Cabang Aranyaprathet', city_id = 'Sa Kaeo',
  name_ms = 'Cawangan Aranyaprathet', city_ms = 'Sa Kaeo',
  name_ar = 'فرع آرانيا براتيهت', city_ar = 'سا كايو',
  address_en = '307/28 Moo 7 Pa Rai, Aranyaprathet District, Sa Kaeo 27120',
  address_id = '307/28 Moo 7 Pa Rai, Distrik Aranyaprathet, Sa Kaeo 27120',
  address_ms = '307/28 Moo 7 Pa Rai, Daerah Aranyaprathet, Sa Kaeo 27120',
  address_ar = '307/28 موو 7 با راي، سا كايو 27120',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-27' AND name = 'สาขาอรัญประเทศ';

UPDATE branches SET 
  name_en = 'Chanthaburi Branch', city_en = 'Chanthaburi',
  name_id = 'Cabang Chanthaburi', city_id = 'Chanthaburi',
  name_ms = 'Cawangan Chanthaburi', city_ms = 'Chanthaburi',
  name_ar = 'فرع تشانثابوري', city_ar = 'تشانثابوري',
  address_en = '59/55-56 Phraya Trang Rd, Wat Mai, Mueang District, Chanthaburi 22000',
  address_id = '59/55-56 Jl. Phraya Trang, Wat Mai, Distrik Mueang, Chanthaburi 22000',
  address_ms = '59/55-56 Jln Phraya Trang, Wat Mai, Daerah Mueang, Chanthaburi 22000',
  address_ar = '59/55-56 طريق فرايا ترانغ، وات ماي، تشانثابوري 22000',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-22' AND name = 'สาขาจันทบุรี';

-- ภาคใต้ (South)
UPDATE branches SET 
  name_en = 'Chumphon Branch', city_en = 'Chumphon',
  name_id = 'Cabang Chumphon', city_id = 'Chumphon',
  name_ms = 'Cawangan Chumphon', city_ms = 'Chumphon',
  name_ar = 'فرع تشومفون', city_ar = 'تشومفون',
  address_en = '96/27 Moo 1 Na Cha Ang, Mueang Chumphon District, Chumphon 86000',
  address_id = '96/27 Moo 1 Na Cha Ang, Distrik Mueang Chumphon, Chumphon 86000',
  address_ms = '96/27 Moo 1 Na Cha Ang, Daerah Mueang Chumphon, Chumphon 86000',
  address_ar = '96/27 موو 1 نا تشا أنغ، تشومفون 86000',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-86' AND name = 'สาขาชุมพร';

UPDATE branches SET 
  name_en = 'Surat Thani Branch', city_en = 'Surat Thani',
  name_id = 'Cabang Surat Thani', city_id = 'Surat Thani',
  name_ms = 'Cawangan Surat Thani', city_ms = 'Surat Thani',
  name_ar = 'فرع سورات ثاني', city_ar = 'سورات ثاني',
  address_en = '55/73 Moo 4 Makham Tia, Mueang District, Surat Thani 84000',
  address_id = '55/73 Moo 4 Makham Tia, Distrik Mueang, Surat Thani 84000',
  address_ms = '55/73 Moo 4 Makham Tia, Daerah Mueang, Surat Thani 84000',
  address_ar = '55/73 موو 4 ماكهام تيا، سورات ثاني 84000',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-84' AND name = 'สาขาสุราษฎร์ธานี';

UPDATE branches SET 
  name_en = 'Nakhon Si Thammarat Branch', city_en = 'Nakhon Si Thammarat',
  name_id = 'Cabang Nakhon Si Thammarat', city_id = 'Nakhon Si Thammarat',
  name_ms = 'Cawangan Nakhon Si Thammarat', city_ms = 'Nakhon Si Thammarat',
  name_ar = 'فرع ناخون سي ثامارات', city_ar = 'ناخون سي ثامارات',
  address_en = '129/570 Muang Thong Project, Wanit Khositkulphon Rd, Pak Nakhon, Mueang District, Nakhon Si Thammarat 80000',
  address_id = '129/570 Proyek Muang Thong, Jl. Wanit Khositkulphon, Pak Nakhon, Nakhon Si Thammarat 80000',
  address_ms = '129/570 Projek Muang Thong, Jln Wanit Khositkulphon, Nakhon Si Thammarat 80000',
  address_ar = '129/570 مشروع مويانغ ثونغ، ناخون سي ثامارات 80000',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-80' AND name = 'สาขานครศรีธรรมราช';

UPDATE branches SET 
  name_en = 'Hat Yai Branch', city_en = 'Songkhla',
  name_id = 'Cabang Hat Yai', city_id = 'Songkhla',
  name_ms = 'Cawangan Hat Yai', city_ms = 'Songkhla',
  name_ar = 'فرع هات ياي', city_ar = 'سونغكلا',
  address_en = '46/10 Phetkasem Rd, Hat Yai, Hat Yai District, Songkhla 90110',
  address_id = '46/10 Jl. Phetkasem, Hat Yai, Distrik Hat Yai, Songkhla 90110',
  address_ms = '46/10 Jln Phetkasem, Hat Yai, Daerah Hat Yai, Songkhla 90110',
  address_ar = '46/10 طريق بيتكاسيم، هات ياي، سونغكلا 90110',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-90' AND name = 'สาขาหาดใหญ่';

UPDATE branches SET 
  name_en = 'Trang Branch', city_en = 'Trang',
  name_id = 'Cabang Trang', city_id = 'Trang',
  name_ms = 'Cawangan Trang', city_ms = 'Trang',
  name_ar = 'فرع ترانغ', city_ar = 'ترانغ',
  address_en = 'Charoenkit Project 206/8 Trang Ring Rd, Ban Pho, Mueang Trang District, Trang',
  address_id = 'Proyek Charoenkit 206/8 Jl. Trang Ring, Ban Pho, Mueang Trang, Trang',
  address_ms = 'Projek Charoenkit 206/8 Jln Trang Ring, Ban Pho, Mueang Trang, Trang',
  address_ar = 'مشروع تشاروينكيت 206/8 طريق ترانغ رينغ، ترانغ',
  hours_en = '09:00 - 18:00', closed_en = 'Closed every Thursday',
  hours_id = '09:00 - 18:00', closed_id = 'Tutup setiap Kamis',
  hours_ms = '09:00 - 18:00', closed_ms = 'Tutup setiap Khamis',
  hours_ar = '09:00 - 18:00', closed_ar = 'مغلق كل خميس'
WHERE province_id = 'TH-92' AND name = 'สาขาตรัง';

-- สาขาต่างประเทศ (International branches)
UPDATE branches SET 
  name_en = 'Luang Prabang Branch', city_en = 'Luang Prabang',
  name_id = 'Cabang Luang Prabang', city_id = 'Luang Prabang',
  name_ms = 'Cawangan Luang Prabang', city_ms = 'Luang Prabang',
  name_ar = 'فرع لوانغ برابانغ', city_ar = 'لوانغ برابانغ',
  address_en = 'Luang Prabang, Lao PDR',
  address_id = 'Luang Prabang, Laos',
  address_ms = 'Luang Prabang, Laos',
  address_ar = 'لوانغ برابانغ، لاوس',
  hours_en = '09:00 - 18:00', closed_en = '-',
  hours_id = '09:00 - 18:00', closed_id = '-',
  hours_ms = '09:00 - 18:00', closed_ms = '-',
  hours_ar = '09:00 - 18:00', closed_ar = '-'
WHERE province_id = 'LA-LP' AND name = 'สาขาหลวงพระบาง';

UPDATE branches SET 
  name_en = 'Vientiane Branch', city_en = 'Vientiane',
  name_id = 'Cabang Vientiane', city_id = 'Vientiane',
  name_ms = 'Cawangan Vientiane', city_ms = 'Vientiane',
  name_ar = 'فرع فينتيان', city_ar = 'فينتيان',
  address_en = 'Vientiane Capital, Lao PDR',
  address_id = 'Ibu Kota Vientiane, Laos',
  address_ms = 'Ibu Kota Vientiane, Laos',
  address_ar = 'العاصمة فينتيان، لاوس',
  hours_en = '09:00 - 18:00', closed_en = '-',
  hours_id = '09:00 - 18:00', closed_id = '-',
  hours_ms = '09:00 - 18:00', closed_ms = '-',
  hours_ar = '09:00 - 18:00', closed_ar = '-'
WHERE province_id = 'LA-VT' AND name = 'สาขาเวียงจันทน์';

UPDATE branches SET 
  name_en = 'Savannakhet Branch', city_en = 'Savannakhet',
  name_id = 'Cabang Savannakhet', city_id = 'Savannakhet',
  name_ms = 'Cawangan Savannakhet', city_ms = 'Savannakhet',
  name_ar = 'فرع سافاناخيت', city_ar = 'سافاناخيت',
  address_en = 'Savannakhet Province, Lao PDR',
  address_id = 'Provinsi Savannakhet, Laos',
  address_ms = 'Wilayah Savannakhet, Laos',
  address_ar = 'محافظة سافاناخيت، لاوس',
  hours_en = '09:00 - 18:00', closed_en = '-',
  hours_id = '09:00 - 18:00', closed_id = '-',
  hours_ms = '09:00 - 18:00', closed_ms = '-',
  hours_ar = '09:00 - 18:00', closed_ar = '-'
WHERE province_id = 'LA-SV' AND name = 'สาขาสะหวันนะเขต';

UPDATE branches SET 
  name_en = 'Happy MPM (Cambodia) Co., Ltd.',
  name_id = 'Happy MPM (Kamboja) Co., Ltd.',
  name_ms = 'Happy MPM (Kemboja) Co., Ltd.',
  name_ar = 'Happy MPM (كمبوديا) المحدودة',
  city_en = 'Phnom Penh',
  city_id = 'Phnom Penh',
  city_ms = 'Phnom Penh',
  city_ar = 'بنوم بنه',
  address_en = 'Orkide the Royal Villa (2004), No. SHR2-061, St.Nakhre, Trapeang Chhouk Village, Sangkat Teuk Thla, Khan Sen Sok, Phnom Penh',
  address_id = 'Orkide the Royal Villa (2004), No. SHR2-061, St.Nakhre, Desa Trapeang Chhouk, Sangkat Teuk Thla, Khan Sen Sok, Phnom Penh',
  address_ms = 'Orkide the Royal Villa (2004), No. SHR2-061, St.Nakhre, Kampung Trapeang Chhouk, Sangkat Teuk Thla, Khan Sen Sok, Phnom Penh',
  address_ar = 'أوركيد الفيلا الملكية، رقم SHR2-061، بنوم بنه',
  hours_en = '09:00 - 18:00', closed_en = '-',
  hours_id = '09:00 - 18:00', closed_id = '-',
  hours_ms = '09:00 - 18:00', closed_ms = '-',
  hours_ar = '09:00 - 18:00', closed_ar = '-'
WHERE province_id = 'KH-PP' AND name LIKE '%Cambodia%';
