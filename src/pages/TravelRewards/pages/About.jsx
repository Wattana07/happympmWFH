import { useEffect, useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay, Pagination } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

const About = () => {
  const [activeTab, setActiveTab] = useState('tab-1')

  const swiperImages = [
    '/assets/img/Swit_Aus-01_0.jpg',
    '/assets/img/Swit_Aus-02_0.jpg',
    '/assets/img/Swit_Aus-03_0.jpg',
    '/assets/img/Swit_Aus-04_0.jpg',
    '/assets/img/Swit_Aus-05_0.jpg'
  ]

  return (
    <main id="main">
      {/* Breadcrumbs */}
      <div className="breadcrumbs d-flex align-items-center" style={{ backgroundImage: "url('/assets/img/S__87130255_0.jpg')" }}>
        <div className="container position-relative d-flex flex-column align-items-center" data-aos="fade">
          <h2>เกี่ยวกับการท่องเที่ยว</h2>
          <ol>
            <h3>HAPPY MPM GLOBAL BUSINESS SEMINAR 2025</h3>
          </ol>
        </div>
      </div>

      {/* Project Details Section */}
      <section id="project-details" className="project-details">
        <div className="container" data-aos="fade-up" data-aos-delay="100">
          <div className="position-relative h-100">
            <div className="slides-1 portfolio-details-slider swiper">
              <Swiper
                modules={[Navigation, Autoplay, Pagination]}
                spaceBetween={0}
                slidesPerView={1}
                loop={true}
                autoplay={{
                  delay: 5000,
                  disableOnInteraction: false
                }}
                pagination={{
                  el: '.swiper-pagination',
                  clickable: true
                }}
                navigation={{
                  nextEl: '.swiper-button-next',
                  prevEl: '.swiper-button-prev'
                }}
                className="swiper-wrapper align-items-center"
              >
                {swiperImages.map((img, index) => (
                  <SwiperSlide key={index}>
                    <img src={img} alt={`Slide ${index + 1}`} />
                  </SwiperSlide>
                ))}
              </Swiper>
              <div className="swiper-pagination"></div>
            </div>
            <div className="swiper-button-prev"></div>
            <div className="swiper-button-next"></div>
          </div>

          <div className="row justify-content-between gy-4 mt-4">
            <div className="col-lg-12">
              <div className="portfolio-description">
                <h2>การเดินทางสู่ดินแดนแห่งความฝัน Switzerland & Austria</h2>
                <h3>สัมผัสเสน่ห์ของยุโรปผ่านขุนเขา ทะเลสาบ และมรดกแห่งประวัติศาสตร์</h3>
                <p>
                  การเดินทางครั้งนี้คือการเปิดประตูสู่ดินแดนที่งดงามเหนือจินตนาการ
                  เส้นทางที่ผสมผสานระหว่างธรรมชาติอันยิ่งใหญ่ของเทือกเขาแอลป์ ทะเลสาบอันเงียบสงบ
                  และเรื่องราวทางประวัติศาสตร์ที่ถูกถ่ายทอดผ่านสถาปัตยกรรมและพระราชวังอันวิจิตร
                  ไม่ว่าคุณจะเป็นนักเดินทางสายธรรมชาติ นักผจญภัย หรือผู้ที่หลงใหลในวัฒนธรรมและประวัติศาสตร์
                  เส้นทางนี้จะทำให้คุณตกหลุมรักยุโรปในทุกย่างก้าว
                </p>
                <h3>ประสบการณ์ที่ไม่อาจลืมเลือนและปลายทางที่มากกว่าการท่องเที่ยว</h3>
                <p>
                  การเดินทางในครั้งนี้ไม่ใช่เพียงแค่การไปเยือนสถานที่ต่าง ๆ แต่เป็นการซึมซับบรรยากาศ
                  ไม่ว่าจะเป็นการนั่งรถไฟที่เปิดโอกาสให้คุณได้ดื่มด่ำกับธรรมชาติ การล่องเรือในทะเลสาบที่นิ่งสงบ
                  การเดินเล่นท่ามกลางบ้านเมืองเก่า หรือการชื่นชมความงดงามของศิลปะและประวัติศาสตร์
                  ทุกช่วงเวลาคือประสบการณ์ที่สร้างความทรงจำอันล้ำค่า
                </p>
                <h4>"ปลายทางที่มากกว่าการท่องเที่ยว"</h4>
                <br />
                <p>
                  เมื่อสิ้นสุดการเดินทาง คุณจะไม่ได้กลับไปพร้อมแค่ภาพถ่ายสวย ๆ แต่จะกลับไปพร้อมกับความรู้สึกอิ่มเอมในใจ
                  เสน่ห์ของขุนเขา เสียงลมที่พัดผ่านเหนือทะเลสาบ
                  และกลิ่นอายของประวัติศาสตร์จะยังคงอยู่ในความทรงจำไปอีกนานแสนเป็นโอกาสให้เราได้พบกับความงดงามของโลกและค้นพบตัวเองในมุมใหม่
                  ๆ เช่นกัน
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features section-bg">
        <div className="container" data-aos="fade-up">
          <ul className="nav nav-tabs row g-2 d-flex">
            <li className="nav-item col-3">
              <button
                type="button"
                className={`nav-link ${activeTab === 'tab-1' ? 'active show' : ''}`}
                onClick={() => setActiveTab('tab-1')}
                style={{ cursor: 'pointer', background: 'none', border: 'none', width: '100%', textAlign: 'left' }}
              >
                <h4>ฮัลชตัท (Hallstatt)</h4>
              </button>
            </li>
            <li className="nav-item col-3">
              <button
                type="button"
                className={`nav-link ${activeTab === 'tab-2' ? 'active show' : ''}`}
                onClick={() => setActiveTab('tab-2')}
                style={{ cursor: 'pointer', background: 'none', border: 'none', width: '100%', textAlign: 'left' }}
              >
                <h4>Glacier Express</h4>
              </button>
            </li>
            <li className="nav-item col-3">
              <button
                type="button"
                className={`nav-link ${activeTab === 'tab-3' ? 'active show' : ''}`}
                onClick={() => setActiveTab('tab-3')}
                style={{ cursor: 'pointer', background: 'none', border: 'none', width: '100%', textAlign: 'left' }}
              >
                <h4>Matterhorn แมทเธอร์ฮอร์น</h4>
              </button>
            </li>
            <li className="nav-item col-3">
              <button
                type="button"
                className={`nav-link ${activeTab === 'tab-4' ? 'active show' : ''}`}
                onClick={() => setActiveTab('tab-4')}
                style={{ cursor: 'pointer', background: 'none', border: 'none', width: '100%', textAlign: 'left' }}
              >
                <h4>พระราชวังแห่งราชวงศ์ฮับส์บูร์ก</h4>
              </button>
            </li>
          </ul>

          <div className="tab-content">
            {activeTab === 'tab-1' && (
              <div className="tab-pane active show" id="tab-1">
                <div className="row">
                  <div className="col-lg-6 order-2 order-lg-1 mt-3 mt-lg-0 d-flex flex-column justify-content-center" data-aos="fade-up" data-aos-delay="100">
                    <h3>ฮัลชตัท (Hallstatt): หมู่บ้านเล็กๆที่เต็มไปด้วยเสน่ห์แห่งออสเตรีย</h3>
                    <p className="fst-italic">
                      สถานที่ท่องเที่ยวที่สวยราวกับภาพวาด "ฮัลชตัท (Hallstatt)" คงเป็นชื่อแรก ๆ ที่หลายคนนึกถึง หมู่บ้านเล็ก
                      ๆ ริมทะเลสาบแห่งนี้ตั้งอยู่ท่ามกลางภูเขาสูงชันของประเทศออสเตรีย และได้รับการขึ้นทะเบียนเป็น
                      มรดกโลกโดยยูเนสโก (UNESCO World Heritage Site) ด้วยเสน่ห์ของบ้านไม้เก่าแก่ สายน้ำใสสะอาด
                      และทิวทัศน์อันเงียบสงบ ทำให้ที่นี่เป็นจุดหมายปลายทางที่นักเดินทางทั่วโลกต้องมาเยือนสักครั้ง
                    </p>
                    <h4>กิจกรรมแนะนำที่ไม่ควรพลาด</h4>
                    <ul>
                      <li>
                        <i className="bi bi-check2-all"></i>Hallstatt Skywalk –
                        จุดชมวิวสุดอลังการที่สามารถมองเห็นหมู่บ้านจากมุมสูง
                      </li>
                      <li>
                        <i className="bi bi-check2-all"></i>เที่ยวเหมืองเกลือ (Salzwelten Hallstatt) –
                        สัมผัสประวัติศาสตร์การทำเกลือของยุโรป พร้อมนั่งรถรางเข้าสู่เหมืองใต้ดิน
                      </li>
                      <li>
                        <i className="bi bi-check2-all"></i> ล่องเรือชมทะเลสาบ –
                        ดื่มด่ำกับความงามของธรรมชาติและบรรยากาศอันเงียบสงบ
                      </li>
                      <li>
                        <i className="bi bi-check2-all"></i> ชิมอาหารพื้นเมือง – ลองชิม ปลาเทราต์สดจากทะเลสาบ
                        และอาหารสไตล์ออสเตรียแท้ ๆ
                      </li>
                    </ul>
                    <p className="fst-italic">
                      แม้จะเป็นเพียงหมู่บ้านเล็ก ๆ แต่ฮัลชตัทกลับมีเสน่ห์ที่ทำให้ผู้คนหลงใหลไม่รู้ลืม
                      ไม่ว่าจะเป็นวิวที่งดงามเหนือคำบรรยาย ความสงบที่หาได้ยาก หรือวัฒนธรรมอันเก่าแก่ที่ยังคงอยู่
                      ที่นี่จึงเป็นสถานที่ที่คุณไม่ควรพลาดหากมีโอกาสมาเยือนออสเตรีย
                    </p>
                  </div>
                  <div className="col-lg-6 order-1 order-lg-2 text-center" data-aos="fade-up" data-aos-delay="200">
                    <img src="/assets/img/shutterstock_1326677693.jpg" alt="" className="img-fluid" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'tab-2' && (
              <div className="tab-pane active show" id="tab-2">
                <div className="row">
                  <div className="col-lg-6 order-2 order-lg-1 mt-3 mt-lg-0 d-flex flex-column justify-content-center">
                    <h3>Glacier Express: รถไฟสายโรแมนติกแห่งเทือกเขาแอลป์</h3>
                    <p className="fst-italic">
                      Glacier Express เป็นรถไฟในฝันของนักเดินทางที่ต้องการสัมผัสทิวทัศน์งดงามของเทือกเขา แห่งสวิตเซอร์แลนด์
                      แม้ได้รับฉายาว่า "รถไฟด่วนที่ช้าที่สุดในโลก"แต่การเดินทาง 8 ชั่วโมงระหว่าง เซอร์แมท
                      (Zermatt)และเซนต์มอริตซ์ (St. Moritz) จะเต็มไปด้วยความประทับใจ ผ่านภูมิประเทศที่หลากหลาย ทั้งภูเขาหิมะ
                      ป่าสน และหมู่บ้านสวิสสุดคลาสสิก
                    </p>
                    <ul>
                      <li>
                        <i className="bi bi-check2-all"></i> เส้นทางแห่งความมหัศจรรย์{' '}
                        <p>
                          Glacier Express
                          พาคุณผ่านจุดชมวิวสำคัญ เช่น สะพานแลนดวาสเซอร์ สะพานหินที่ทอดข้ามหุบเหวสูง 65 เมตร
                          ช่องเขาไรน์หรือที่เรียกว่า "แกรนด์แคนยอนแห่งสวิตเซอร์แลนด์ Oberalp Pass
                          จุดสูงสุดของเส้นทางที่ระดับความสูง 2,033 เมตร{' '}
                        </p>
                      </li>
                      <li>
                        <i className="bi bi-check2-all"></i> ประสบการณ์การเดินทางสุดพิเศษ{' '}
                        <p>
                          สิ่งที่ทำให้ Glacier Express
                          โดดเด่น คือ หน้าต่างพาโนรามิกขนาดใหญ่ ที่ให้คุณดื่มด่ำกับวิวได้แบบเต็มตา
                          พร้อมบริการที่นั่งในหลายระดับ นอกจากนี้
                          ยังมีบริการอาหารสวิสดั้งเดิมและไวน์ชั้นเลิศเสิร์ฟถึงที่นั่ง ทำให้การเดินทางอบอวลไปด้วยความโรแมนติก
                          หากคุณกำลังมองหาประสบการณ์พิเศษในสวิตเซอร์แลนด์ Glacier Express
                          คือตัวเลือกที่สมบูรณ์แบบที่จะทำให้ทริปของคุณน่าจดจำตลอดไป
                        </p>
                      </li>
                    </ul>
                  </div>
                  <div className="col-lg-6 order-1 order-lg-2 text-center">
                    <img src="/assets/img/shutterstock_2393185093.jpg" alt="" className="img-fluid" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'tab-3' && (
              <div className="tab-pane active show" id="tab-3">
                <div className="row">
                  <div className="col-lg-6 order-2 order-lg-1 mt-3 mt-lg-0 d-flex flex-column justify-content-center">
                    <h3>Matterhorn แมทเธอร์ฮอร์น: มงกุฎแห่งสวิตเซอร์แลนด์</h3>
                    <p className="fst-italic">
                      แมทเธอร์ฮอร์น เป็นยอดเขาเด่นใน เทือกเขาแอลป์ ตั้งอยู่บริเวณ พรมแดนระหว่างสวิตเซอร์แลนด์และอิตาลี
                      มีรูปร่าง พีระมิดสูงสง่า ปกคลุมด้วยหิมะตลอดปี และมีความสูง 4,478 เมตร
                      เกิดจากการเคลื่อนตัวของแผ่นเปลือกโลกเมื่อ 50 ล้านปีก่อน ทำให้สามารถมองเห็นวิวอันงดงามของ
                      เมืองแซร์มัทท์ (Zermatt) ได้จากยอดเขา แมทเธอร์ฮอร์นเป็นแหล่งท่องเที่ยวชื่อดัง และเป็นแรงบันดาลใจให้กับ
                      โลโก้ Paramount Pictures, ช็อกโกแลต Toblerone รวมถึงปรากฏใน ภาพยนตร์และเครื่องเล่นของ Disneyland
                      อีกด้วย
                    </p>
                    <h4>มนต์เสน่ห์แห่งแมทเธอร์ฮอร์น</h4>
                    <ul>
                      <li>
                        <i className="bi bi-check2-all"></i>ยอดเขาแมทเธอร์ฮอร์นตั้งอยู่บริเวณ
                        พรมแดนระหว่างประเทศสวิตเซอร์แลนด์และอิตาลี โดยมีความสูงถึง 4,478 เมตร
                        นับเป็นหนึ่งในยอดเขาที่ท้าทายสำหรับนักปีนเขาทั่วโลก ที่นี่มีชื่อเสียงจาก ยอดแหลมคล้ายพีระมิด
                        ซึ่งทำให้แมทเธอร์ฮอร์นแตกต่างจากยอดเขาอื่นๆ ในเทือกเขาแอลป์
                      </li>
                      <li>
                        <i className="bi bi-check2-all"></i>แมทเธอร์ฮอร์น คือ สัญลักษณ์แห่งความงดงามและการผจญภัย
                        ที่ควรไปสัมผัสสักครั้ง หากมีโอกาสไป สวิตเซอร์แลนด์ อย่าพลาดชมความมหัศจรรย์ของที่นี่
                      </li>
                    </ul>
                  </div>
                  <div className="col-lg-6 order-1 order-lg-2 text-center">
                    <img src="/assets/img/shutterstock_2381028297.jpg" alt="" className="img-fluid" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'tab-4' && (
              <div className="tab-pane active show" id="tab-4">
                <div className="row">
                  <div className="col-lg-6 order-2 order-lg-1 mt-3 mt-lg-0 d-flex flex-column justify-content-center">
                    <h3>พระราชวังแห่งราชวงศ์ฮับส์บูร์ก: มรดกแห่งจักรวรรดิยุโรป</h3>
                    <p className="fst-italic">
                      ราชวงศ์ฮับส์บูร์ก (House of Habsburg) เป็นราชวงศ์ที่มีอิทธิพลอย่างมากในยุโรป
                      โดยเฉพาะในอาณาจักรออสเตรียและจักรวรรดิโรมันอันศักดิ์สิทธิ์
                      พระราชวังที่เกี่ยวข้องกับราชวงศ์นี้มีหลายแห่ง หนึ่งในนั้นคือ พระราชวังฮอฟบวร์ก (Hofburg Palace)
                      ในกรุงเวียนนา ประเทศออสเตรีย พระราชวังฮอฟบวร์กเป็นที่ประทับหลักของราชวงศ์ฮับส์บูร์กมาตั้งแต่ศตวรรษที่
                      13 ปัจจุบันเป็นที่ตั้งของสำนักงานประธานาธิบดีออสเตรีย ภายในพระราชวังมีพิพิธภัณฑ์และห้องจัดแสดงต่างๆ
                      ที่เปิดให้ประชาชนเข้าชม รวมถึงห้องทรงงานของจักรพรรดินีเอลิซาเบธ
                    </p>
                    <ul>
                      <li>
                        <i className="bi bi-check2-all"></i>สัมผัสความยิ่งใหญ่ของพระราชวังฮับส์บูร์กแห่งออสเตรีย
                        <p className="fst-italic">
                          หากคุณหลงใหลในประวัติศาสตร์และสถาปัตยกรรมอันหรูหรา พระราชวังฮอฟบวร์ก (Hofburg Palace) และ
                          พระราชวังเชินบรุนน์ (Schönbrunn Palace) คือต้องห้ามพลาด!
                          เพลิดเพลินกับความงามของพระราชวังที่เคยเป็นที่ประทับของ ราชวงศ์ฮับส์บูร์ก
                          และดื่มด่ำกับสวนสวยและห้องพักอันโอ่อ่าในบรรยากาศยุโรปสุดคลาสสิก
                          มาเดินทางย้อนเวลากลับไปในยุคจักรพรรดิ
                          สัมผัสความหรูหราและเรื่องราวแห่งประวัติศาสตร์ที่ยังคงมีชีวิตรอให้คุณค้นพบ
                        </p>
                      </li>
                    </ul>
                  </div>
                  <div className="col-lg-6 order-1 order-lg-2 text-center">
                    <img src="/assets/img/shutterstock_2287644731.jpg" alt="" className="img-fluid" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default About

