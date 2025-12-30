import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay, Pagination } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

const Habsburg = () => {
  const swiperImages = [
    '/assets/img/Image_25680304_110755_190.png',
    '/assets/img/unnamed.png',
    '/assets/img/Image_25680304_110755_190.png',
    '/assets/img/unnamed.png'
  ]

  return (
    <main id="main">
      {/* Breadcrumbs */}
      <div className="breadcrumbs d-flex align-items-center" style={{ backgroundImage: "url('/assets/img/S__87130255_0.jpg')" }}>
        <div className="container position-relative d-flex flex-column align-items-center" data-aos="fade">
          <h2>คุณคือคนต่อไป! ก้าวสู่ความสำเร็จไปกับ Happy MPM</h2>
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
                <h2>คุณคือคนต่อไป! ก้าวสู่ความสำเร็จไปกับ Happy MPM</h2>
                <p>
                  ไม่เพียงแต่จะได้สัมผัสความสวยงามของธรรมชาติสุดตระการตา
                  แต่ยังเป็นโอกาสในการแลกเปลี่ยนประสบการณ์กับนักธุรกิจจากทั่วประเทศ ได้เรียนรู้แนวทางการพัฒนาเครือข่าย
                  และเติมไฟแห่งความมุ่งมั่นสู่เป้าหมายที่ยิ่งใหญ่กว่าเดิม
                </p>
                <p>
                  หากคุณเป็นคนหนึ่งที่มีเป้าหมายชัดเจน และพร้อมจะก้าวไปสู่ชีวิตที่ดีกว่า ทริปครั้งนี้ของ Happy MPM
                  อาจเป็นของคุณ! เพียงแค่ตั้งเป้าหมาย วางแผน และเดินหน้าอย่างมั่นใจ เพราะ
                  "ไม่มีความสำเร็จใดที่ไกลเกินเอื้อม"
                </p>

                <h4>เงื่อนไขสุดง่าย มาร่วมพิสูจน์ความสำเร็จไปด้วยกัน !</h4>
                <p>
                  {' '}
                  โอกาสนี้เป็นของคุณ! เพียงปฏิบัติตาม กติกาและเงื่อนไข ที่กำหนด และพิสูจน์ความสามารถของตัวเอง
                  คุณก็มีสิทธิ์เดินทางไปสัมผัสประสบการณ์เหนือระดับกับเรา
                  อ่านรายละเอียดเพิ่มเติมเกี่ยวกับเงื่อนไขการเข้าร่วม HAPPY MPM GLOBAL BUSINESS SEMINAR 2025 ได้ที่นี่
                  แล้วเตรียมตัวให้พร้อม พิสูจน์ศักยภาพของคุณ แล้วมาร่วมสร้างความทรงจำสุดประทับใจไปด้วยกัน!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Habsburg

