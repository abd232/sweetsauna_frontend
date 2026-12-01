/*
 * ProductRow.jsx — a titled, sideways-scrolling row of product cards
 * (used for each "special menu" on the Home page).
 *
 * Phone: swipe the row; the next card peeks in at the edge so it's obvious you can.
 * Desktop: the ‹ › buttons scroll it, and turn off at either end.
 */
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from './ProductCard'
import './ProductRow.css'

export default function ProductRow({ title, products }) {
  const trackRef = useRef(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  // Check whether we can scroll further in each direction (RTL: positions are 0 or negative).
  const updateArrows = () => {
    const track = trackRef.current
    if (!track) return
    const scrolled = Math.abs(track.scrollLeft)
    setAtStart(scrolled < 4)
    setAtEnd(scrolled + track.clientWidth >= track.scrollWidth - 4)
  }

  useEffect(() => {
    updateArrows()
    window.addEventListener('resize', updateArrows)
    return () => window.removeEventListener('resize', updateArrows)
  }, [products])

  /** step = 1 moves forward (to the left in RTL), -1 moves back. */
  const scroll = (step) => {
    const track = trackRef.current
    const direction = getComputedStyle(track).direction === 'rtl' ? -1 : 1
    track.scrollBy({ left: direction * step * track.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <section className="product-row container">
      <div className="product-row-header">
        <h2>{title}</h2>

        <div className="product-row-controls">
          <Link to="/store" className="product-row-all">
            عرض الكل <ArrowLeft size={16} />
          </Link>
          <button type="button" className="row-arrow" onClick={() => scroll(-1)} disabled={atStart} aria-label="السابق">
            <ChevronRight size={20} />
          </button>
          <button type="button" className="row-arrow" onClick={() => scroll(1)} disabled={atEnd} aria-label="التالي">
            <ChevronLeft size={20} />
          </button>
        </div>
      </div>

      <div className="product-row-track" ref={trackRef} onScroll={updateArrows}>
        {products.map((product) => (
          <div key={product.id} className="product-row-item">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  )
}
