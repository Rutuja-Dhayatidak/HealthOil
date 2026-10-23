import { useState, useEffect } from 'react'
import {
  ArrowLeft, MapPin, ShieldCheck, Clock, Star, Phone, Search, Store,
  ArrowRight, Compass, Heart, ChevronDown, ListFilter, Truck, Tag, Users, Map
} from 'lucide-react'
import { fetchPublicShops } from '../ApiServices/publicShopService'
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import headerIcon from '../assets/image copy 2.png'

// Fix Leaflet's default icon path issues in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function NearbyShops({ onBackToShop, onSelectShop, userLocation = 'Koramangala, Bengaluru' }) {
  const [shopsList, setShopsList] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedShopId, setSelectedShopId] = useState(null)
  const [loading, setLoading] = useState(true)

  // Filter states
  const [locationText, setLocationText] = useState(userLocation)
  const [userLatLng, setUserLatLng] = useState([12.9352, 77.6245]) // Default Koramangala
  const [isLocating, setIsLocating] = useState(false)
  const [usingCurrentLocation, setUsingCurrentLocation] = useState(true)
  
  const [category, setCategory] = useState('All Categories')
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false)
  const categories = ['All Categories', 'Mustard Oil', 'Groundnut Oil', 'Coconut Oil', 'Sesame Oil', 'Cold Pressed Oils', 'Wood Pressed Oils']
  
  const [radius, setRadius] = useState('300 km')
  const [showRadiusDropdown, setShowRadiusDropdown] = useState(false)
  const radiusOptions = ['5 km', '10 km', '20 km', '30 km', '50 km', '100 km', '200 km', '300 km']

  const [activeTab, setActiveTab] = useState('All Shops')

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':');
    const hour = parseInt(h, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hr12 = hour % 12 || 12;
    return `${hr12}:${m} ${ampm}`;
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return 2.5;
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c;
    return d < 1 ? Number(d.toFixed(2)) : Number(d.toFixed(1));
  };

  useEffect(() => {
    const loadRealShops = async () => {
      setLoading(true)
      const res = await fetchPublicShops()
      if (res && res.success && res.shops) {
        const catList = ['Mustard Oil', 'Groundnut Oil', 'Coconut Oil', 'Sesame Oil', 'Cold Pressed Oils', 'Wood Pressed Oils'];
        const getConsistentRandom = (str, salt = 0) => {
          let hash = salt;
          for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
          }
          return Math.abs(hash) / 2147483647;
        };

        const enhancedShops = res.shops.map((shop, i) => {
          const r1 = getConsistentRandom(shop.id || String(i), 1);
          const r2 = getConsistentRandom(shop.id || String(i), 2);
          const r3 = getConsistentRandom(shop.id || String(i), 3);
          
          // Determine base lat/lng from address
          let baseLat = 18.6200; // Pune approx
          let baseLng = 73.8000;
          const addressLower = (shop.address || '').toLowerCase();
          
          if (addressLower.includes('mumbai')) {
            baseLat = 19.0760;
            baseLng = 72.8777;
          } else if (addressLower.includes('delhi')) {
            baseLat = 28.7041;
            baseLng = 77.1025;
          } else if (addressLower.includes('bangalore') || addressLower.includes('bengaluru')) {
            baseLat = 12.9352;
            baseLng = 77.6245;
          }
          
          const lat = (shop.lat && shop.lat !== 35) ? shop.lat : baseLat + (r1 - 0.5) * 0.15;
          const lng = (shop.lng && shop.lng !== 40) ? shop.lng : baseLng + (r2 - 0.5) * 0.15;
          
          return {
            ...shop,
            deliveryAvailable: r2 > 0.2,
            minOrder: '₹499',
            reviews: shop.reviews || Math.floor(r3 * 500) + 50,
            category: catList[i % catList.length],
            lat,
            lng,
            distance: (r1 * 25 + 1).toFixed(1)
          }
        })
        setShopsList(enhancedShops)
        if (enhancedShops.length > 0) {
          setSelectedShopId(enhancedShops[0].id)
          setUserLatLng([enhancedShops[0].lat, enhancedShops[0].lng])
          if (enhancedShops[0].address && enhancedShops[0].address.toLowerCase().includes('pune')) {
            setLocationText('Pune, Maharashtra');
          }
        }
      }
      setLoading(false)
    }
    loadRealShops()
  }, [])

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    setIsLocating(true);
    setLocationText("Locating...");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          if (data && data.address) {
            const city = data.address.city || data.address.town || data.address.village || data.address.county || "";
            const state = data.address.state || "";
            setLocationText(`${city}, ${state}`);
            setUsingCurrentLocation(true);
            setUserLatLng([latitude, longitude]);
          } else {
            setLocationText(userLocation);
            setUserLatLng([latitude, longitude]);
          }
        } catch (error) {
          setLocationText(userLocation);
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setLocationText(userLocation);
        setIsLocating(false);
      }
    );
  };

  const maxDist = parseInt(radius.split(' ')[0]) || 300;

  const filteredShops = shopsList
    .map(shop => {
      const computedDist = calculateDistance(userLatLng[0], userLatLng[1], shop.lat, shop.lng);
      return {
        ...shop,
        distance: computedDist
      };
    })
    .filter(shop => {
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = shop.name?.toLowerCase().includes(q);
        const matchAddr = shop.address?.toLowerCase().includes(q);
        const matchCat = shop.category?.toLowerCase().includes(q);
        if (!matchName && !matchAddr && !matchCat) return false;
      }
      // Tab filter
      if (activeTab !== 'All Shops' && !shop.category?.toLowerCase().includes(activeTab.toLowerCase()) && !shop.specialty?.toLowerCase().includes(activeTab.toLowerCase())) {
        return false;
      }
      // Category dropdown filter
      if (category !== 'All Categories' && !shop.category?.toLowerCase().includes(category.toLowerCase()) && !shop.specialty?.toLowerCase().includes(category.toLowerCase())) {
        return false;
      }
      // Radius filter
      if (parseFloat(shop.distance) > maxDist) {
        return false;
      }
      return true;
    })
    .sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#1a1a1a] font-sans selection:bg-[#005c4a]/20 selection:text-[#005c4a] text-left pt-2 pb-6 animate-landing w-full overflow-x-hidden">
      <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8">

        {/* Navigation back */}
        <button
          onClick={onBackToShop}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-500 hover:text-[#005c4a] transition-colors cursor-pointer group mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
          Back
        </button>

        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4 w-full min-w-0">
          <div className="w-full lg:max-w-md xl:max-w-lg flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="hidden sm:block shrink-0 relative w-12 h-12 sm:w-14 sm:h-14 bg-amber-50 rounded-xl overflow-hidden border border-amber-100 p-1">
              <img src={headerIcon} alt="Nearby Shops Icon" className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#004d40] tracking-tight mb-0.5 leading-tight" style={{ fontFamily: "'Variable', sans-serif" }}>
                Discover <span className="text-[#005c4a]">Nearby Shops</span> Around You
              </h1>
              <p className="text-xs text-gray-500 leading-snug">
                Find trusted local shops, compare options and shop from the best businesses near you.
              </p>
            </div>
          </div>

          {/* Search Controls Card */}
          <div className="bg-white p-2.5 sm:p-3 rounded-xl shadow-sm border border-gray-100 flex-1 w-full min-w-0 lg:max-w-2xl xl:max-w-3xl">
            <div className="flex flex-col md:flex-row items-center gap-2.5">
              {/* Location */}
              <div className="flex-1 w-full min-w-0 relative">
                <div className="flex items-center justify-between absolute -top-2 left-2.5 right-2.5 pointer-events-none">
                  <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider bg-white px-1">Your Location</span>
                  {usingCurrentLocation && (
                    <span className="text-[9px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-100 flex items-center gap-1">
                      <MapPin className="w-2.5 h-2.5" /> Current
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-2.5 py-1.5 w-full hover:border-gray-300 transition-colors h-[38px]">
                  <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
                  <input
                    type="text"
                    value={locationText}
                    onChange={(e) => {
                      setLocationText(e.target.value);
                      setUsingCurrentLocation(false);
                    }}
                    className="bg-transparent text-xs sm:text-sm outline-none w-full text-gray-700 font-medium"
                    placeholder="Enter location"
                  />
                  {isLocating ? (
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-[#005c4a] border-t-transparent animate-spin shrink-0"></div>
                  ) : (
                    <Compass onClick={handleGetLocation} className="w-4 h-4 text-gray-400 shrink-0 cursor-pointer hover:text-[#005c4a]" />
                  )}
                </div>
              </div>

              {/* Category */}
              <div className="flex-1 w-full min-w-0 relative">
                <label className="text-[9px] font-bold text-gray-500 uppercase tracking-wider absolute -top-2 left-2.5 bg-white px-1 z-10">Category</label>
                <div 
                  onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                  className="flex items-center justify-between border border-gray-200 rounded-lg px-2.5 py-1.5 w-full cursor-pointer hover:border-gray-300 transition-colors bg-white relative z-0 h-[38px]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Store className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className="text-xs sm:text-sm text-gray-700 font-medium truncate">{category}</span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-gray-400 shrink-0 transition-transform ${showCategoryDropdown ? 'rotate-180' : ''}`} />
                </div>
                {showCategoryDropdown && (
                  <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 shadow-lg z-50 py-1 rounded-lg max-h-56 overflow-y-auto">
                    {categories.map(cat => (
                      <div 
                        key={cat} 
                        className="px-3 py-1.5 text-xs text-gray-700 hover:bg-emerald-50 cursor-pointer font-medium"
                        onClick={() => { setCategory(cat); setShowCategoryDropdown(false); }}
                      >
                        {cat}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Radius */}
              <div className="w-full md:w-28 lg:w-32 min-w-0 relative">
                <label className="text-[9px] font-bold text-gray-500 uppercase tracking-wider absolute -top-2 left-2.5 bg-white px-1 z-10">Radius</label>
                <div 
                  onClick={() => setShowRadiusDropdown(!showRadiusDropdown)}
                  className="flex items-center justify-between border border-gray-200 rounded-lg px-2.5 py-1.5 w-full cursor-pointer hover:border-gray-300 transition-colors bg-white relative z-0 h-[38px]"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Compass className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className="text-xs sm:text-sm text-gray-700 font-medium truncate">{radius}</span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-gray-400 shrink-0 transition-transform ${showRadiusDropdown ? 'rotate-180' : ''}`} />
                </div>
                {showRadiusDropdown && (
                  <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 shadow-lg z-50 py-1 rounded-lg">
                    {radiusOptions.map(rad => (
                      <div 
                        key={rad} 
                        className="px-3 py-1.5 text-xs text-gray-700 hover:bg-emerald-50 cursor-pointer font-medium"
                        onClick={() => { setRadius(rad); setShowRadiusDropdown(false); }}
                      >
                        {rad}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Search Btn */}
              <button 
                onClick={() => {
                  const btn = document.getElementById('search-btn-icon');
                  if (btn) btn.classList.add('animate-spin');
                  setTimeout(() => {
                    if (btn) btn.classList.remove('animate-spin');
                  }, 600);
                }}
                className="w-full md:w-auto bg-[#005c4a] hover:bg-[#004d40] text-white px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 shrink-0 h-[38px] cursor-pointer"
              >
                <Search id="search-btn-icon" className="w-3.5 h-3.5" /> Search
              </button>
            </div>

            <div className="hidden md:flex justify-end mt-1">
              <span className="text-[10px] text-gray-400 italic">Looking for something specific? Search and explore! ✨</span>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3 mb-4 mt-2 w-full min-w-0">
          <div className="bg-emerald-50/50 border border-emerald-100 rounded-lg p-2.5 flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 shrink-0">
              <Store className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-base sm:text-lg font-bold text-emerald-900 leading-none truncate">{filteredShops.length}</h3>
                <p className="text-[11px] font-semibold text-emerald-800 truncate">Nearby Shops</p>
              </div>
              <p className="text-[10px] text-emerald-600 truncate mt-0.5">within {radius}</p>
            </div>
          </div>

          <div className="bg-orange-50/50 border border-orange-100 rounded-lg p-2.5 flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 bg-orange-100 rounded-lg flex items-center justify-center text-orange-500 shrink-0">
              <Clock className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-orange-500" />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-base sm:text-lg font-bold text-orange-900 leading-none truncate">
                  {filteredShops.filter(shop => shop.status !== 'closed' && shop.status !== 'inactive').length}
                </h3>
                <p className="text-[11px] font-semibold text-orange-800 truncate">Open Now</p>
              </div>
              <p className="text-[10px] text-orange-600 truncate mt-0.5">ready to serve you</p>
            </div>
          </div>

          <div className="bg-purple-50/50 border border-purple-100 rounded-lg p-2.5 flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 shrink-0">
              <Star className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current text-purple-600" />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-base sm:text-lg font-bold text-purple-900 leading-none truncate">
                  {filteredShops.length > 0 
                    ? (filteredShops.reduce((acc, shop) => acc + (parseFloat(shop.rating) || 4.0), 0) / filteredShops.length).toFixed(1) 
                    : '0.0'}
                </h3>
                <p className="text-[11px] font-semibold text-purple-800 truncate">Top Rated</p>
              </div>
              <p className="text-[10px] text-purple-600 truncate mt-0.5">average rating</p>
            </div>
          </div>

          <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-2.5 flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 bg-blue-100 rounded-lg flex items-center justify-center text-blue-500 shrink-0">
              <Truck className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-blue-500" />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-base sm:text-lg font-bold text-blue-900 leading-none truncate">
                  {filteredShops.filter(shop => shop.deliveryAvailable).length}
                </h3>
                <p className="text-[11px] font-semibold text-blue-800 truncate">Delivery Available</p>
              </div>
              <p className="text-[10px] text-blue-600 truncate mt-0.5">fast to your door</p>
            </div>
          </div>
        </div>

        {/* Filters Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 w-full min-w-0">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar flex-1 min-w-0">
            <button className="px-4 py-2 rounded-md text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 bg-white border border-gray-200 text-gray-600 hover:bg-gray-50">
              <Clock className="w-3.5 h-3.5" /> Open Now
            </button>
            <button className="px-4 py-2 rounded-md text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 bg-white border border-gray-200 text-gray-600 hover:bg-gray-50">
              <ListFilter className="w-3.5 h-3.5" /> More Filters <ChevronDown className="w-3 h-3" />
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-gray-500 font-medium whitespace-nowrap">Sort by:</span>
            <div className="flex items-center gap-2 bg-white border border-gray-200 px-3 py-2 rounded-md cursor-pointer hover:border-gray-300">
              <span className="text-xs font-bold text-gray-700 whitespace-nowrap">Distance: Nearest</span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            </div>
          </div>
        </div>

        {/* Main Layout: Map + Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full min-w-0">

          {/* Left: Map Section */}
          <div className="lg:col-span-5 min-w-0 w-full bg-white border border-gray-100 rounded-md p-4 shadow-sm relative h-[450px] sm:h-[520px] lg:h-[600px] overflow-hidden flex flex-col">
            <div className="absolute top-6 left-6 z-10 bg-white/90 backdrop-blur px-3 py-1.5 rounded-md text-[10px] font-bold text-gray-700 border border-gray-200 flex items-center gap-1.5 shadow-sm">
              <Compass className="w-3.5 h-3.5 text-green-600 shrink-0" /> <span className="truncate">Showing shops within {radius}</span>
            </div>

            <div className="absolute top-6 right-6 z-10">
              <button className="w-8 h-8 bg-white/90 backdrop-blur border border-gray-200 rounded-md flex items-center justify-center hover:bg-white shadow-sm">
                <Map className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            <div className="flex-1 bg-[#f0f4f1] rounded-md relative overflow-hidden flex items-center justify-center z-0 w-full min-w-0">
              <MapContainer center={userLatLng} zoom={13} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                {/* User Location */}
                <Marker position={userLatLng}>
                  <Popup>
                    You are here: {locationText}
                  </Popup>
                </Marker>

                {/* Radius Circle (Convert text radius to meters) */}
                <Circle 
                  center={userLatLng} 
                  pathOptions={{ color: 'green', fillColor: 'green', fillOpacity: 0.1 }} 
                  radius={parseInt(radius.split(' ')[0]) * 1000} 
                />

                {/* Shop Markers */}
                {filteredShops.map(shop => (
                  <Marker 
                    key={shop.id} 
                    position={[shop.lat, shop.lng]}
                    eventHandlers={{
                      click: () => setSelectedShopId(shop.id),
                    }}
                  >
                    <Popup>
                      <div className="text-center font-sans">
                        <strong className="block text-[#005c4a] mb-1">{shop.name}</strong>
                        <span className="text-xs text-gray-600 block">{shop.distance} km away</span>
                        <button 
                          onClick={() => onSelectShop(shop)}
                          className="mt-2 bg-[#005c4a] text-white px-3 py-1 rounded text-xs font-bold w-full"
                        >
                          View Store
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>

              {/* Legend (Overlaying on map) */}
              <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur border border-gray-200 rounded-md p-4 shadow-sm text-[10px] space-y-2.5 font-medium text-gray-600 z-[1000] pointer-events-none">
                <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-blue-500 border border-white shadow-sm"></div> You are here</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4"><img src="https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png" alt="marker" className="h-full object-contain" /></div> Shops</div>
              </div>

            </div>
          </div>

          {/* Right: Shop Cards List */}
          <div className="lg:col-span-7 min-w-0 w-full flex flex-col gap-5 max-h-[700px] overflow-y-auto pr-1 sm:pr-2 custom-scrollbar">
            {filteredShops.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-none p-12 text-center flex flex-col items-center justify-center">
                <Store className="w-12 h-12 text-gray-300 mb-3" />
                <h3 className="text-base font-bold text-gray-800">No Shops Found</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-sm">
                  Try increasing your search radius or clearing category filters to find shops near you.
                </p>
                <button
                  onClick={() => {
                    setRadius('300 km');
                    setCategory('All Categories');
                    setSearchQuery('');
                  }}
                  className="mt-4 px-4 py-2 bg-[#005c4a] text-white text-xs font-bold rounded hover:bg-[#004d40] transition-colors"
                >
                  Reset Filters (300 km)
                </button>
              </div>
            ) : (
              filteredShops.map((shop, i) => (
                <div key={shop.id || i} className="bg-white border border-[#005c4a] rounded-none p-3.5 sm:p-4 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.2)] transition-shadow flex flex-col sm:flex-row gap-4 sm:gap-5 relative group min-w-0 w-full">

                  {/* Image (Left) */}
                  <div className="w-full sm:w-[150px] md:w-[160px] h-[160px] rounded-none overflow-hidden relative shrink-0">
                    <div className="absolute top-2 left-2 bg-gray-800/85 backdrop-blur-sm text-white text-[11px] font-bold px-2 py-0.5 rounded shadow-sm z-10">
                      {shop.distance || '0.4'} km
                    </div>
                    <img
                      src={shop.image || 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'}
                      alt={shop.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>

                  {/* Details (Right) */}
                  <div className="flex-1 min-w-0 flex flex-col relative py-0.5 sm:py-1 w-full">
                    {/* Heart */}
                    <button className="absolute top-0 right-0 text-gray-300 hover:text-red-500 transition-colors p-1 cursor-pointer">
                      <Heart className="w-5 h-5" />
                    </button>

                    {/* Title & Open */}
                    <div className="flex items-center gap-2 sm:gap-3 pr-8 mb-2 min-w-0">
                      <h3 className="text-base sm:text-lg font-bold text-gray-900 truncate">{shop.name}</h3>
                      <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 text-[9px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wide shrink-0">
                        Open
                      </span>
                    </div>

                    {/* Address */}
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                      <span className="truncate block flex-1">{shop.address || 'Aakhurdi, pune, maharastra, 411001'}</span>
                    </div>

                    {/* Rating & Category */}
                    <div className="flex items-center gap-2 sm:gap-3 mb-3.5 flex-wrap">
                      <div className="flex items-center gap-1.5 bg-yellow-50 text-yellow-700 px-2 py-1 rounded text-[11px] font-bold shrink-0">
                        <Star className="w-3 h-3 fill-current" />
                        {shop.rating} <span className="font-normal text-yellow-600/70">({shop.reviews})</span>
                      </div>
                      <div className="bg-gray-100 text-gray-600 px-2.5 py-1 rounded text-[11px] font-medium truncate max-w-[200px]">
                        {shop.category || shop.specialty || 'Oil'}
                      </div>
                    </div>

                    {/* Delivery info */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-gray-500 font-medium mb-4 min-w-0">
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Users className="w-3.5 h-3.5 text-gray-400" /> Pickup available
                      </div>
                      <div className="w-1 h-1 rounded-full bg-gray-200 shrink-0"></div>
                      <div className="text-gray-600 flex items-center gap-1 min-w-0 truncate">
                        <Clock className="w-3 h-3 text-gray-400 shrink-0" />
                        <span className="truncate">
                          {shop.storeProfile?.openTime && shop.storeProfile?.closeTime 
                            ? `${formatTime(shop.storeProfile.openTime)} - ${formatTime(shop.storeProfile.closeTime)}`
                            : shop.timing || 'Closes at 10:00 PM'}
                        </span>
                        {shop.storeProfile?.operatingDays && shop.storeProfile.operatingDays.length > 0 && (
                          <span className="text-gray-400 ml-1 shrink-0">
                            ({shop.storeProfile.operatingDays.length === 7 ? 'All Days' : shop.storeProfile.operatingDays.map(d => d.slice(0, 3)).join(', ')})
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex items-center gap-2 sm:gap-3 mt-auto w-full pt-1">
                      <button
                        onClick={() => onSelectShop(shop)}
                        className="flex-1 py-2 px-2 border border-gray-200 rounded-lg text-gray-700 font-bold text-xs hover:bg-gray-50 flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-w-0"
                      >
                        <span className="truncate">View Store</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                      <button
                        onClick={() => onSelectShop(shop)}
                        className="flex-1 py-2 px-2 bg-[#005c4a] text-white rounded-lg font-bold text-xs hover:bg-[#004d40] shadow-sm transition-colors cursor-pointer min-w-0"
                      >
                        <span className="truncate">Browse Products</span>
                      </button>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>

        </div>

        {/* Bottom Feature Banner */}
        <div className="mt-12 bg-orange-50/50 rounded-2xl p-6 border border-orange-100 flex flex-col md:flex-row justify-between gap-6 items-center w-full min-w-0">
          <div className="flex items-center gap-3 text-left w-full md:w-auto">
            <ShieldCheck className="w-8 h-8 text-[#005c4a]" />
            <div>
              <h4 className="font-bold text-[#005c4a] text-sm">Verified Shops</h4>
              <p className="text-[11px] text-gray-600">Quality checked & trusted</p>
            </div>
          </div>

          <div className="hidden md:block w-px h-10 bg-orange-200/50"></div>

          <div className="flex items-center gap-3 text-left w-full md:w-auto">
            <Truck className="w-8 h-8 text-[#005c4a]" />
            <div>
              <h4 className="font-bold text-[#005c4a] text-sm">Fast Delivery</h4>
              <p className="text-[11px] text-gray-600">Quick & reliable delivery</p>
            </div>
          </div>

          <div className="hidden md:block w-px h-10 bg-orange-200/50"></div>

          <div className="flex items-center gap-3 text-left w-full md:w-auto">
            <Tag className="w-8 h-8 text-[#D4AF37]" />
            <div>
              <h4 className="font-bold text-[#005c4a] text-sm">Best Prices</h4>
              <p className="text-[11px] text-gray-600">Compare & save more</p>
            </div>
          </div>

          <div className="hidden md:block w-px h-10 bg-orange-200/50"></div>

          <div className="flex items-center gap-3 text-left w-full md:w-auto">
            <Users className="w-8 h-8 text-[#005c4a]" />
            <div>
              <h4 className="font-bold text-[#005c4a] text-sm">Local & Trusted</h4>
              <p className="text-[11px] text-gray-600">Supporting local businesses</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
