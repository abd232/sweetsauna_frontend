/*
 * HeroSlider.jsx — the big banners at the top of the Home page.
 *
 * How it works: the slides sit side by side in a horizontally scrolling strip
 * with "scroll-snap", so on phones you simply swipe and each slide snaps into place.
 * The arrows and dots scroll that same strip. It moves to the next slide by itself
 * every 6 seconds (unless the visitor has "reduce motion" turned on).
 *
 * Note on RTL: in Arabic layout the strip starts on the right, so the browser
 * reports scroll positions as 0, -width, -2×width... — that's why Math.abs is used.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './HeroSlider.css'

// Texts and images from the old Django home page.
const SLIDES = [
  {
    image: '/images/heroimg1.png',
    badge: 'SWEET SAUNA',
    title: 'مرحباً بكم في متجرنا للملابس والمنتجات الرياضية',
    text: 'أفضل المنتجات المختارة بعناية لتساعدك على الراحة، الأناقة، والدعم اليومي.',
    cta: 'اذهب إلى المتجر',
  },
  {
    image: '/images/heroimg2.png',
    badge: 'NEW ARRIVALS',
    title: 'أناقة وعملية في كل تفاصيل منتجاتنا',
    text: 'اكتشف تشكيلتنا من المنتجات اليومية والرياضية المصممة لتناسب احتياجاتك.',
    cta: 'تسوق الآن',
  },
  {
    image: '/images/heroimg3.png',
    badge: 'COMFORT & STYLE',
    title: 'منتجات مختارة لتناسب يومك وحركتك',
    text: 'جودة ممتازة، تصميم أنيق، وتجربة تسوق بسيطة وسريعة.',
    cta: 'اذهب للمتجر',
  },
]

const AUTOPLAY_MS = 6000

export default function HeroSlider() {
  const trackRef = useRef(null)
  const [current, setCurrent] = useState(0)

  /** Scroll the strip to slide number `index` (wraps around at both ends). */
  const goTo = useCallback((index) => {
    const track = trackRef.current
    if (!track) return
    const wrapped = (index + SLIDES.length) % SLIDES.length
    const direction = getComputedStyle(track).direction === 'rtl' ? -1 : 1
    track.scrollTo({ left: direction * wrapped * track.clientWidth, behavior: 'smooth' })
  }, [])

  // Work out which slide is showing whenever the strip scrolls (swipe, arrows or autoplay).
  const onScroll = () => {
    const track = trackRef.current
    setCurrent(Math.round(Math.abs(track.scrollLeft) / track.clientWidth))
  }

  // Autoplay. Restarts the timer whenever the slide changes, so a manual swipe
  // gets a full 6 seconds before the next automatic move.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => goTo(current + 1), AUTOPLAY_MS)
    return () => clearTimeout(timer)
  }, [current, goTo])

  return (
    <section className="hero" aria-roledescription="carousel" aria-label="عروض مميزة">
      <div className="hero-track" ref={trackRef} onScroll={onScroll}>
        {SLIDES.map((slide, index) => (
          <div
            key={slide.badge}
            className="hero-slide"
            style={{ backgroundImage: `url(${slide.image})` }}
            aria-roledescription="slide"
            aria-label={`${index + 1} من ${SLIDES.length}`}
          >
            <div className="hero-content container">
              <span className="hero-badge">{slide.badge}</span>
              <h1>{slide.title}</h1>
              <p>{slide.text}</p>
              <Link to="/store" className="btn btn-primary hero-cta">
                {slide.cta}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Arrows: shown from tablet up (phones swipe instead). In RTL "previous" is on the right. */}
      <button type="button" className="hero-arrow hero-prev" onClick={() => goTo(current - 1)} aria-label="السابق">
        <ChevronRight size={26} />
      </button>
      <button type="button" className="hero-arrow hero-next" onClick={() => goTo(current + 1)} aria-label="التالي">
        <ChevronLeft size={26} />
      </button>

      <div className="hero-dots">
        {SLIDES.map((slide, index) => (
          <button
            key={slide.badge}
            type="button"
            className={index === current ? 'hero-dot active' : 'hero-dot'}
            onClick={() => goTo(index)}
            aria-label={`الشريحة ${index + 1}`}
            aria-current={index === current}
          />
        ))}
      </div>
    </section>
  )
}
