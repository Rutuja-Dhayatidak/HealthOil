import { useState, useEffect, useRef, useMemo } from 'react'
import { Search, X, ArrowUpRight } from 'lucide-react'
import { fetchPublicProducts } from '../ApiServices/publicShopService'

function normalizeProductItem(p) {
  if (!p) return null
  const id = p._id || p.id
  const name = p.name || p.basicDetails?.name || 'Pure Cold-Pressed Oil'
  const brandName = p.brandName || p.basicDetails?.brandName || ''
  const vendorName =
    p.vendorName ||
    p.shopName ||
    p.vendor?.business?.storeName ||
    p.vendor?.fullName ||
    ''
  const oilType = p.oilType || p.compliance?.oilType || p.category || p.pressedType || ''
  const price =
    p.price ??
    p.variants?.[0]?.price ??
    0
  const image =
    p.image ||
    p.images?.main ||
    (Array.isArray(p.images) ? p.images[0] : '') ||
    ''
  return { raw: p, id, name, brandName, vendorName, oilType, price, image }
}

export default function ProductSearchInput({
  value,
  onChange,
  onSelectProduct,
  onSubmit,
  products: externalProducts,
  placeholder = 'Search for pure oils, brands, or shops...',
  containerClassName = '',
  wrapperClassName = '',
  inputClassName = '',
  iconClassName = '',
  clearBtnClassName = '',
  dropdownClassName = '',
  dark = false,
}) {
  const [internalProducts, setInternalProducts] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const rootRef = useRef(null)

  useEffect(() => {
    if (Array.isArray(externalProducts)) return
    let active = true
    fetchPublicProducts({ all: true })
      .then((res) => {
        if (active && res?.success && Array.isArray(res.products)) {
          setInternalProducts(res.products)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [externalProducts])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const sourceProducts = Array.isArray(externalProducts) ? externalProducts : internalProducts

  const normalizedList = useMemo(
    () => sourceProducts.map(normalizeProductItem).filter(Boolean),
    [sourceProducts]
  )

  const suggestions = useMemo(() => {
    const q = (value || '').trim().toLowerCase()
    if (!q) {
      return []
    }
    return normalizedList
      .filter((item) => {
        return (
          item.name.toLowerCase().includes(q) ||
          item.brandName.toLowerCase().includes(q) ||
          item.vendorName.toLowerCase().includes(q) ||
          item.oilType.toLowerCase().includes(q)
        )
      })
      .slice(0, 6)
  }, [normalizedList, value])

  useEffect(() => {
    setActiveIndex(-1)
  }, [value])

  const handleSelect = (item) => {
    setIsOpen(false)
    if (onSelectProduct) {
      onSelectProduct(item.raw, item)
    } else {
      onChange(item.name)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false)
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIsOpen(true)
      setActiveIndex((prev) => (suggestions.length ? (prev + 1) % suggestions.length : -1))
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => (suggestions.length ? (prev <= 0 ? suggestions.length - 1 : prev - 1) : -1))
      return
    }
    if (e.key === 'Enter') {
      if (isOpen && activeIndex >= 0 && suggestions[activeIndex]) {
        e.preventDefault()
        handleSelect(suggestions[activeIndex])
      } else if (onSubmit) {
        e.preventDefault()
        setIsOpen(false)
        onSubmit(value)
      }
    }
  }

  return (
    <div ref={rootRef} className={`relative ${containerClassName}`}>
      <div className={wrapperClassName}>
        <Search className={iconClassName || 'w-4 h-4 text-[#C88D28] mr-2.5 shrink-0'} />
        <input
          type="text"
          value={value}
          onFocus={() => {
            if ((value || '').trim()) setIsOpen(true)
          }}
          onChange={(e) => {
            const next = e.target.value
            onChange(next)
            setIsOpen(Boolean(next.trim()))
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          className={inputClassName || 'w-full bg-transparent text-xs sm:text-sm text-[#143320] placeholder-[#7B8F82] outline-none'}
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('')
              setIsOpen(false)
            }}
            aria-label="Clear search"
            className={clearBtnClassName || 'text-gray-400 hover:text-gray-700 ml-2 cursor-pointer shrink-0'}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && (value || '').trim() && suggestions.length > 0 && (
        <div
          className={`absolute left-0 right-0 top-full mt-2 z-[100] rounded-2xl border shadow-2xl overflow-hidden text-left ${
            dark
              ? 'bg-[#071A11] border-[#C88D28]/35 text-white'
              : 'bg-white border-[#143320]/15 text-[#143320]'
          } ${dropdownClassName}`}
        >
          <div
            className={`px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider border-b ${
              dark
                ? 'text-[#E3AE3D] border-white/10 bg-white/5'
                : 'text-[#6B7F72] border-[#143320]/10 bg-[#FAF7F0]'
            }`}
          >
            {(value || '').trim() ? 'Matching Products' : 'Popular Products'}
          </div>
          <ul className="max-h-72 overflow-y-auto divide-y divide-black/5">
            {suggestions.map((item, idx) => {
              const isHighlighted = idx === activeIndex
              return (
                <li key={item.id || idx}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault()
                      handleSelect(item)
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      isHighlighted
                        ? dark
                          ? 'bg-white/10'
                          : 'bg-[#FAF7F0]'
                        : dark
                          ? 'hover:bg-white/5'
                          : 'hover:bg-[#FAF7F0]/70'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-gray-100 border border-black/10 shrink-0">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-gray-400">
                          OIL
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-bold truncate ${dark ? 'text-white' : 'text-[#143320]'}`}>
                        {item.name}
                      </p>
                      <p className={`text-[11px] truncate ${dark ? 'text-gray-400' : 'text-[#5C7365]'}`}>
                        {[item.vendorName || item.brandName, item.oilType].filter(Boolean).join(' • ') || 'Pure Cooking Oil'}
                      </p>
                    </div>
                    {Number(item.price) > 0 && (
                      <span className={`text-xs font-extrabold shrink-0 ${dark ? 'text-[#E3AE3D]' : 'text-[#1F5E3B]'}`}>
                        ₹{item.price}
                      </span>
                    )}
                    <ArrowUpRight className={`w-3.5 h-3.5 shrink-0 ${dark ? 'text-gray-400' : 'text-[#7B8F82]'}`} />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
