import { useEffect, useRef } from 'react'
import 'swiper/css'
import 'swiper/css/navigation'

const Home = () => {
  const lightboxRef = useRef(null)
  const carouselRef = useRef(null)

  useEffect(() => {
    // Initialize Bootstrap Carousel with custom slide handling
    const initCarousel = () => {
      if (typeof window !== 'undefined' && window.bootstrap && carouselRef.current) {
        try {
          const carouselElement = carouselRef.current
          // Destroy existing carousel if any
          const existingCarousel = window.bootstrap.Carousel.getInstance(carouselElement)
          if (existingCarousel) {
            existingCarousel.dispose()
          }
          
          // Initialize new carousel
          const carousel = new window.bootstrap.Carousel(carouselElement, {
            interval: 5000,
            ride: 'carousel',
            wrap: true
          })
          
          // Bootstrap will handle active class, CSS will handle opacity
          
        } catch (error) {
          console.error('Error initializing carousel:', error)
        }
      } else if (typeof window !== 'undefined') {
        // Retry if Bootstrap not loaded yet (max 20 retries = 2 seconds)
        let retries = 0
        const retryInterval = setInterval(() => {
          retries++
          if ((window.bootstrap && carouselRef.current) || retries >= 20) {
            clearInterval(retryInterval)
            if (window.bootstrap && carouselRef.current) {
              initCarousel()
            }
          }
        }, 100)
      }
    }

    // Wait for DOM and scripts to be ready
    if (document.readyState === 'complete') {
      setTimeout(initCarousel, 100)
    } else {
      window.addEventListener('load', () => {
        setTimeout(initCarousel, 100)
      })
    }

    // Initialize GLightbox after component mounts
    const initGLightbox = () => {
      if (typeof window !== 'undefined' && window.GLightbox) {
        lightboxRef.current = window.GLightbox({
          selector: '.glightbox'
        })
      } else {
        // Wait a bit for script to load
        setTimeout(initGLightbox, 100)
      }
    }

    initGLightbox()

    return () => {
      if (lightboxRef.current) {
        lightboxRef.current.destroy()
        lightboxRef.current = null
      }
    }
  }, [])

  const heroImages = [
    '/assets/img/S__87130255_0.jpg',
    '/assets/img/shutterstock_2395790421.jpg',
    '/assets/img/shutterstock_2381028297.jpg',
    '/assets/img/shutterstock_2287644731.jpg',
    '/assets/img/shutterstock_1510598327.jpg'
  ]

  return (
    <>
      {/* Hero Section */}
      <section id="hero" className="hero">
        <div className="info d-flex align-items-center">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-lg-6 text-center">
                <h2 data-aos="fade-down">HAPPY MPM GLOBAL BUSINESS <br /> SEMINAR 2025</h2>
                <p data-aos="fade-up">ทริปแห่งความสำเร็จ: รางวัลแห่งความมุ่งมั่นกับ Happy MPM สู่สวิตเซอร์แลนด์กับออสเตรีย</p>
                <a
                  data-aos="fade-up"
                  data-aos-delay="200"
                  href="https://www.myhmpm.com/member/"
                  className="btn-get-started"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Get Started
                </a>
              </div>
            </div>
          </div>
        </div>

        <div id="hero-carousel" className="carousel slide carousel-fade" data-bs-ride="carousel" data-bs-interval="5000" ref={carouselRef}>
          <div className="carousel-inner">
            {heroImages.map((img, index) => (
              <div
                key={index}
                className={`carousel-item ${index === 0 ? 'active' : ''}`}
                style={{ backgroundImage: `url(${img})` }}
              ></div>
            ))}
          </div>
          <a className="carousel-control-prev" href="#hero-carousel" role="button" data-bs-slide="prev">
            <span className="carousel-control-prev-icon bi bi-chevron-left" aria-hidden="true"></span>
          </a>
          <a className="carousel-control-next" href="#hero-carousel" role="button" data-bs-slide="next">
            <span className="carousel-control-next-icon bi bi-chevron-right" aria-hidden="true"></span>
          </a>
        </div>
      </section>

      <main id="main">
        {/* About Section */}
        <section id="abouts" className="abouts">
          <div className="container" data-aos="fade-up">
            <div className="section-header">
              <h2>HAPPY MPM GLOBAL BUSINESS SEMINAR 2025</h2>
              <p>ทริปแห่งความสำเร็จ: รางวัลแห่งความมุ่งมั่นกับ Happy MPM สู่สวิตเซอร์แลนด์กับออสเตรีย</p>
            </div>

            <div className="row gy-4">
              <div
                className="col-lg-7 position-relative abouts-img"
                style={{ backgroundImage: 'url(/assets/img/S__87130255_0.jpg)' }}
                data-aos="fade-up"
                data-aos-delay="150"
              ></div>
              <div className="col-lg-5 d-flex align-items-end" data-aos="fade-up" data-aos-delay="300">
                <div className="content ps-0 ps-lg-5">
                  <p className="fst-italic">
                    ความสำเร็จไม่ใช่เรื่องบังเอิญ แต่เกิดจากความพยายาม ความมุ่งมั่น และความไม่ย่อท้อ
                    เช่นเดียวกับนักธุรกิจทุกท่านในเครือข่ายของ Happy MPM ที่ได้ทุ่มเทแรงกายแรงใจ
                    เพื่อก้าวไปสู่เป้าหมายที่ยิ่งใหญ่ รางวัลแห่งความสำเร็จ กับทริปท่องเที่ยวสุดพิเศษที่ทางบริษัทจัดขึ้น
                    นำพาสมาชิกผู้มีความสามารถเดินทางสู่ "สวิตเซอร์แลนด์" ดินแดนแห่งขุนเขาและมนต์เสน่ห์อันน่าหลงใหล
                    และร่วมสัมผัสประสบการณ์เหนือระดับไปกับ "ออสเตรีย" อย่างยิ่งใหญ่
                  </p>
                  <ul>
                    <li>
                      <i className="bi bi-check2-all"></i> จากความทุ่มเทสู่รางวัลแห่งชีวิต
                      สำหรับนักธุรกิจของ Happy MPM ทุกท่าน
                      รางวัลจากทริปท่องเที่ยวไม่ใช่เพียงแค่การเดินทางไปยังสถานที่สวยงาม
                      แต่คือเครื่องหมายแห่งความภาคภูมิใจที่สะท้อนถึงความพยายาม ความขยัน และความอดทน
                      ทริปครั้งนี้จึงเป็นเหมือนเครื่องยืนยันว่า "ทุกความพยายามมีคุณค่า และทุกความสำเร็จมีรางวัลที่คู่ควร"
                    </li>
                    <li>
                      <i className="bi bi-check2-all"></i> ทกครั้งที่ Happy MPM จัดทริปพิเศษ
                      ให้กับสมาชิกที่ทำยอดได้ตามเป้าหมาย สิ่งที่ได้กลับมามากกว่าการท่องเที่ยว
                      คือแรงบันดาลใจและพลังแห่งความฝัน หลายคนเริ่มต้นจากศูนย์
                      แต่สามารถสร้างเครือข่ายธุรกิจของตัวเองขึ้นมาได้ ผ่านการเรียนรู้ ฝึกฝน และพัฒนาตนเองอย่างต่อเนื่อง
                      เรื่องราวของแต่ละท่านกลายเป็นพลังผลักดัน ให้คนอื่นกล้าที่จะก้าวไปข้างหน้า
                      มาร่วมสร้างความทรงจำอันมีค่า แลกเปลี่ยนประสบการณ์ระหว่างนักธุรกิจจากหลากหลายพื้นที่
                      สร้างเครือข่ายความสัมพันธ์ เติมไฟให้กับตัวเองเพื่อกลับมาสร้างความสำเร็จที่ยิ่งใหญ่กว่าเดิม
                    </li>
                  </ul>
                  <p>
                    หากคุณเป็นคนหนึ่งที่มุ่งมั่นและต้องการความสำเร็จ ทริปครั้งนี้ของ Happy MPM อาจเป็นรางวัลของคุณ
                    เพียงแค่ตั้งเป้าหมาย วางแผน และเดินหน้าอย่างมั่นใจ เพราะไม่มีความสำเร็จใดที่ไกลเกินเอื้อม
                    ขอให้ทุกท่านมีพลังและแรงบันดาลใจในการก้าวสู่เป้าหมาย แล้วพบกันกับเส้นทางสุดหรูที่รอคุณอยู่!
                  </p>

                  <div className="position-relative mt-4">
                    <img src="/assets/img/Image_25680304_110734_982.png" className="img-fluid" alt="" />
                    <a href="https://www.youtube.com/watch?v=wpUE_C7_Br8" className="glightbox play-btn" aria-label="Play video">
                      <span className="sr-only">Play video</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Constructions Section */}
        <section id="constructions" className="constructions">
          <div className="container" data-aos="fade-up">
            <div className="section-header">
              <h2>เชิญคุณร่วมเดินทางสู่สวิตเซอร์แลนด์และออสเตรียกับ Happy MPM</h2>
              <p>
                ขอเชิญชวนคุณร่วมเป็นส่วนหนึ่งของทริปสุดพิเศษ สู่ดินแดนแห่งขุนเขาและมนต์เสน่ห์อันน่าหลงใหล กับ
                "สวิตเซอร์แลนด์" และ "ออสเตรีย" ดินแดนที่เต็มไปด้วยความงดงามและเสน่ห์ที่ไม่มีวันลืม
                เป็นหนึ่งในกองทัพนักธุรกิจผู้ประสบความสำเร็จจากทั่วประเทศ
                เติมเต็มแรงบันดาลใจและสัมผัสประสบการณ์เหนือระดับไปด้วยกัน!
              </p>
            </div>

            <div className="row gy-4">
              <div className="col-lg-6" data-aos="fade-up" data-aos-delay="100">
                <div className="card-item">
                  <div className="row">
                    <div className="col-xl-5">
                      <div
                        className="card-bg"
                        style={{ backgroundImage: 'url(/assets/img/shutterstock_717434419.jpg)' }}
                      ></div>
                    </div>
                    <div className="col-xl-7 d-flex align-items-center">
                      <div className="card-body">
                        <h4 className="card-title">ทริปที่มากกว่าการเดินทาง...แต่คือรางวัลแห่งความสำเร็จ!</h4>
                        <p>
                          ทริปนี้ไม่ได้เป็นเพียงแค่การเดินทางท่องเที่ยวเท่านั้น
                          แต่เป็นการเฉลิมฉลองให้กับความสำเร็จของผู้ที่ไม่หยุดพัฒนาและก้าวข้ามขีดจำกัดของตัวเอง
                          ทุกก้าวที่คุณเดินไปในเส้นทางธุรกิจ ทุกความพยายามที่คุณทุ่มเท
                          กำลังจะพาคุณไปสัมผัสบรรยากาศสุดหรูของสวิตเซอร์แลนด์ ชมวิวเทือกเขาแอลป์ที่ปกคลุมด้วยหิมะขาว
                          ทะเลสาบสุดตระการตา และเมืองที่เต็มไปด้วยวัฒนธรรมและกลิ่นอายแห่งยุโรป
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-6" data-aos="fade-up" data-aos-delay="200">
                <div className="card-item">
                  <div className="row">
                    <div className="col-xl-5">
                      <div
                        className="card-bg"
                        style={{ backgroundImage: 'url(/assets/img/shutterstock_1309350544.jpg)' }}
                      ></div>
                    </div>
                    <div className="col-xl-7 d-flex align-items-center">
                      <div className="card-body">
                        <h4 className="card-title">แรงบันดาลใจที่ไม่มีที่สิ้นสุด</h4>
                        <p>
                          ในทุกทริปที่ Happy MPM จัดขึ้น สมาชิกจะได้มากกว่าการท่องเที่ยว
                          เพราะนี่คือโอกาสสำคัญในการสร้างเครือข่ายธุรกิจ พบปะแลกเปลี่ยนประสบการณ์กับนักธุรกิจระดับแนวหน้า
                          ได้รับแรงบันดาลใจจากเรื่องราวของผู้นำที่ประสบความสำเร็จ และที่สำคัญที่สุด
                          คือการได้เห็นว่าความมุ่งมั่นของคุณสามารถนำไปสู่สิ่งที่ยิ่งใหญ่ได้จริง!
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-6" data-aos="fade-up" data-aos-delay="300">
                <div className="card-item">
                  <div className="row">
                    <div className="col-xl-5">
                      <div
                        className="card-bg"
                        style={{ backgroundImage: 'url(/assets/img/shutterstock_1510598327.jpg)' }}
                      ></div>
                    </div>
                    <div className="col-xl-7 d-flex align-items-center">
                      <div className="card-body">
                        <h4 className="card-title">อย่าปล่อยให้โอกาสดีๆ หลุดมือ!</h4>
                        <p>
                          อยากเป็นส่วนหนึ่งของทริปสุดหรูนี้หรือไม่? เป้าหมายอยู่แค่เอื้อม! ตั้งใจให้เต็มที่
                          พิสูจน์ศักยภาพของคุณ แล้วมาร่วมสร้างความทรงจำสุดประทับใจไปด้วยกัน Happy MPM
                          พร้อมพาคุณไปสัมผัสประสบการณ์ที่หาไม่ได้จากที่ไหน
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-6" data-aos="fade-up" data-aos-delay="400">
                <div className="card-item">
                  <div className="row">
                    <div className="col-xl-5">
                      <div
                        className="card-bg"
                        style={{ backgroundImage: 'url(/assets/img/shutterstock_2393185093.jpg)' }}
                      ></div>
                    </div>
                    <div className="col-xl-7 d-flex align-items-center">
                      <div className="card-body">
                        <h4 className="card-title">จุดหมายของความสำเร็จ</h4>
                        <p>
                          การเดินทางสู่ดินแดนแห่งความฝัน Switzerland & Austria
                          สัมผัสเสน่ห์ของยุโรปผ่านขุนเขา ทะเลสาบ และมรดกแห่งประวัติศาสตร์
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}

export default Home

