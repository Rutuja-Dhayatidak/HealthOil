import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import axios from 'axios';
import { Loader2, MapPin, Home, Briefcase, MapPinned, ChevronDown, ChevronUp } from 'lucide-react';

// Fix Leaflet's default icon path issues in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function MapComponent({ position, setPosition, onLocationChange }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo(position, 16);
    }
  }, [position, map]);

  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
      onLocationChange(e.latlng.lat, e.latlng.lng);
    },
  });

  return position ? <Marker position={position} /> : null;
}

export default function AddressMapPicker({
  onClose,
  onSave,
  defaultName = '',
  defaultPhone = ''
}) {
  const [position, setPosition] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [fullName, setFullName] = useState(defaultName || '');
  const [phone, setPhone] = useState((defaultPhone || '').replace(/\D/g, '').slice(-10));
  const [alternatePhone, setAlternatePhone] = useState('');
  const [pincode, setPincode] = useState('');
  const [stateName, setStateName] = useState('');
  const [city, setCity] = useState('');
  const [houseNo, setHouseNo] = useState('');
  const [roadArea, setRoadArea] = useState('');
  const [landmark, setLandmark] = useState('');
  const [addressLabel, setAddressLabel] = useState('Home');
  const [isPrimary, setIsPrimary] = useState(false);

  const defaultCenter = [18.5204, 73.8567]; // Pune default

  const handleLocateMe = () => {
    setShowMap(true);
    setLoading(true);
    setError('');
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setPosition([latitude, longitude]);
          fetchAddress(latitude, longitude);
        },
        () => {
          setLoading(false);
          setError('Could not detect GPS location. You can pick a pin on the map or type your address below.');
          setPosition(defaultCenter);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setLoading(false);
      setError('Geolocation is not supported by your browser.');
      setPosition(defaultCenter);
    }
  };

  const fetchAddress = async (lat, lng) => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        { headers: { 'Accept-Language': 'en-US,en;q=0.9' } }
      );
      const addr = res.data?.address || {};
      const detectedPin = (addr.postcode || '').replace(/\D/g, '').slice(0, 6);
      const detectedCity = addr.city || addr.town || addr.village || addr.county || addr.state_district || '';
      const detectedState = addr.state || '';
      const detectedRoad = [addr.road, addr.suburb || addr.neighbourhood || addr.residential]
        .filter(Boolean)
        .join(', ');

      if (detectedPin) setPincode(detectedPin);
      if (detectedCity) setCity(detectedCity);
      if (detectedState) setStateName(detectedState);
      if (detectedRoad) setRoadArea(detectedRoad);
      setFieldErrors((prev) => ({ ...prev, pincode: '', city: '', stateName: '', roadArea: '' }));
    } catch (err) {
      console.error(err);
      setError('Failed to fetch address from map pin. Please enter details manually.');
    } finally {
      setLoading(false);
    }
  };

  const handleLocationChange = (lat, lng) => {
    fetchAddress(lat, lng);
  };

  const cleanText = (val) => val.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();

  const handleSave = (e) => {
    e?.preventDefault();
    setError('');
    const errors = {};

    const cleanName = cleanText(fullName);
    const cleanPhone = phone.replace(/\D/g, '');
    const cleanAltPhone = alternatePhone.replace(/\D/g, '');
    const cleanPin = pincode.replace(/\D/g, '');
    const cleanState = cleanText(stateName);
    const cleanCity = cleanText(city);
    const cleanHouse = cleanText(houseNo);
    const cleanRoad = cleanText(roadArea);
    const cleanLandmark = cleanText(landmark);

    if (cleanName.length < 2) errors.fullName = 'Enter receiver full name (min 2 characters)';
    if (!/^\d{10}$/.test(cleanPhone)) errors.phone = 'Enter a valid 10-digit mobile number';
    if (cleanAltPhone && !/^\d{10}$/.test(cleanAltPhone)) errors.alternatePhone = 'Alternate phone must be 10 digits';
    if (!/^\d{6}$/.test(cleanPin)) errors.pincode = 'Enter a valid 6-digit pincode';
    if (cleanState.length < 2) errors.stateName = 'State is required';
    if (cleanCity.length < 2) errors.city = 'City / District is required';
    if (cleanHouse.length < 2) errors.houseNo = 'House No., Building Name is required';
    if (cleanRoad.length < 3) errors.roadArea = 'Road Name, Area / Colony is required';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const line1 = `${cleanHouse}, ${cleanRoad}`;
    const line2 = [
      cleanLandmark ? `Near ${cleanLandmark}` : '',
      cleanCity,
      `${cleanState} - ${cleanPin}`
    ]
      .filter(Boolean)
      .join(', ');
    const fullAddressText = `${line1}, ${line2}`;

    onSave({
      id: `addr-${Date.now()}`,
      label: addressLabel,
      name: cleanName,
      phone: cleanPhone,
      alternatePhone: cleanAltPhone,
      houseNo: cleanHouse,
      roadArea: cleanRoad,
      landmark: cleanLandmark,
      city: cleanCity,
      state: cleanState,
      pincode: cleanPin,
      line1,
      line2,
      details: fullAddressText,
      addressText: fullAddressText,
      lat: position?.[0],
      lng: position?.[1],
      isPrimary
    });
  };

  const clearErr = (key) => {
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: '' }));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 text-left">
      <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-[#FAF7F0]">
          <div>
            <h3 className="font-serif font-bold text-[#002F24] text-lg">Add Delivery Address</h3>
            <p className="text-[11px] text-[#5C7365]">Enter your complete delivery address or auto-fill using your location pin.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-black/5 bg-transparent border-none text-xl cursor-pointer"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        {/* Scrollable Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Quick Location Auto-fill Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAF6EC] border border-[#E3AE3D]/30 rounded-xl px-3.5 py-2.5">
            <button
              type="button"
              onClick={handleLocateMe}
              disabled={loading}
              className="inline-flex items-center gap-2 bg-[#002F24] hover:bg-[#014D3A] text-white text-xs font-bold px-3.5 py-2 rounded-lg transition-colors cursor-pointer border-none disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E3AE3D]" /> : <MapPin className="w-3.5 h-3.5 text-[#E3AE3D]" />}
              Use My Current Location
            </button>
            <button
              type="button"
              onClick={() => {
                if (!showMap && !position) setPosition(defaultCenter);
                setShowMap((v) => !v);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#002F24] hover:text-[#C88D28] bg-transparent border-none cursor-pointer"
            >
              {showMap ? 'Hide Map' : 'Pick on Map'}
              {showMap ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {error && (
            <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl font-medium">
              {error}
            </div>
          )}

          {/* Optional Collapsible Map */}
          {showMap && (
            <div className="relative h-52 w-full rounded-xl overflow-hidden border border-gray-200 bg-gray-100">
              <MapContainer center={position || defaultCenter} zoom={14} style={{ height: '100%', width: '100%', zIndex: 10 }}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapComponent position={position} setPosition={setPosition} onLocationChange={handleLocationChange} />
              </MapContainer>
              <div className="absolute bottom-2 left-2 z-[20] bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-md text-[10px] font-semibold text-gray-600 shadow">
                Tap anywhere on the map to auto-fill Pincode, City &amp; State
              </div>
            </div>
          )}

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                Full Name (Receiver) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                maxLength={100}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value.replace(/[<>]/g, ''));
                  clearErr('fullName');
                }}
                placeholder="e.g. Aarav Sharma"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-[#002F24] outline-none bg-[#FAF6EC]/40 ${
                  fieldErrors.fullName ? 'border-rose-400' : 'border-gray-200 focus:border-[#002F24]'
                }`}
              />
              {fieldErrors.fullName && <p className="text-[11px] text-rose-600 mt-1 font-medium">{fieldErrors.fullName}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                10-Digit Mobile Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                  clearErr('phone');
                }}
                placeholder="e.g. 9876543210"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-[#002F24] outline-none bg-[#FAF6EC]/40 ${
                  fieldErrors.phone ? 'border-rose-400' : 'border-gray-200 focus:border-[#002F24]'
                }`}
              />
              {fieldErrors.phone && <p className="text-[11px] text-rose-600 mt-1 font-medium">{fieldErrors.phone}</p>}
            </div>
          </div>

          {/* Pincode, State, City */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                Pincode <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => {
                  setPincode(e.target.value.replace(/\D/g, '').slice(0, 6));
                  clearErr('pincode');
                }}
                placeholder="e.g. 411001"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-[#002F24] outline-none bg-[#FAF6EC]/40 ${
                  fieldErrors.pincode ? 'border-rose-400' : 'border-gray-200 focus:border-[#002F24]'
                }`}
              />
              {fieldErrors.pincode && <p className="text-[11px] text-rose-600 mt-1 font-medium">{fieldErrors.pincode}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                City / District <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                maxLength={80}
                value={city}
                onChange={(e) => {
                  setCity(e.target.value.replace(/[<>]/g, ''));
                  clearErr('city');
                }}
                placeholder="e.g. Pune"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-[#002F24] outline-none bg-[#FAF6EC]/40 ${
                  fieldErrors.city ? 'border-rose-400' : 'border-gray-200 focus:border-[#002F24]'
                }`}
              />
              {fieldErrors.city && <p className="text-[11px] text-rose-600 mt-1 font-medium">{fieldErrors.city}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                State <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                maxLength={80}
                value={stateName}
                onChange={(e) => {
                  setStateName(e.target.value.replace(/[<>]/g, ''));
                  clearErr('stateName');
                }}
                placeholder="e.g. Maharashtra"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-[#002F24] outline-none bg-[#FAF6EC]/40 ${
                  fieldErrors.stateName ? 'border-rose-400' : 'border-gray-200 focus:border-[#002F24]'
                }`}
              />
              {fieldErrors.stateName && <p className="text-[11px] text-rose-600 mt-1 font-medium">{fieldErrors.stateName}</p>}
            </div>
          </div>

          {/* House / Building & Road / Area */}
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
              House No., Flat, Building Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              maxLength={150}
              value={houseNo}
              onChange={(e) => {
                setHouseNo(e.target.value.replace(/[<>]/g, ''));
                clearErr('houseNo');
              }}
              placeholder="e.g. Flat 302, Green Valley Residency"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-[#002F24] outline-none bg-[#FAF6EC]/40 ${
                fieldErrors.houseNo ? 'border-rose-400' : 'border-gray-200 focus:border-[#002F24]'
              }`}
            />
            {fieldErrors.houseNo && <p className="text-[11px] text-rose-600 mt-1 font-medium">{fieldErrors.houseNo}</p>}
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
              Road Name, Area, Colony <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              maxLength={200}
              value={roadArea}
              onChange={(e) => {
                setRoadArea(e.target.value.replace(/[<>]/g, ''));
                clearErr('roadArea');
              }}
              placeholder="e.g. MG Road, Pimpri-Chinchwad"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-[#002F24] outline-none bg-[#FAF6EC]/40 ${
                fieldErrors.roadArea ? 'border-rose-400' : 'border-gray-200 focus:border-[#002F24]'
              }`}
            />
            {fieldErrors.roadArea && <p className="text-[11px] text-rose-600 mt-1 font-medium">{fieldErrors.roadArea}</p>}
          </div>

          {/* Landmark & Alternate Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                Landmark (Optional)
              </label>
              <input
                type="text"
                maxLength={120}
                value={landmark}
                onChange={(e) => setLandmark(e.target.value.replace(/[<>]/g, ''))}
                placeholder="e.g. Near City Mall"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#002F24] text-xs font-semibold text-[#002F24] outline-none bg-[#FAF6EC]/40"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                Alternate Phone (Optional)
              </label>
              <input
                type="tel"
                maxLength={10}
                value={alternatePhone}
                onChange={(e) => {
                  setAlternatePhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                  clearErr('alternatePhone');
                }}
                placeholder="e.g. 9123456789"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-[#002F24] outline-none bg-[#FAF6EC]/40 ${
                  fieldErrors.alternatePhone ? 'border-rose-400' : 'border-gray-200 focus:border-[#002F24]'
                }`}
              />
              {fieldErrors.alternatePhone && <p className="text-[11px] text-rose-600 mt-1 font-medium">{fieldErrors.alternatePhone}</p>}
            </div>
          </div>

          {/* Address Type & Default Checkbox */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div>
              <span className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Address Type</span>
              <div className="flex gap-2">
                {[
                  { id: 'Home', icon: Home },
                  { id: 'Work', icon: Briefcase },
                  { id: 'Other', icon: MapPinned }
                ].map(({ id, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAddressLabel(id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      addressLabel === id
                        ? 'bg-[#002F24] text-white border-[#002F24]'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {id}
                  </button>
                ))}
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#002F24] cursor-pointer select-none pt-3">
              <input
                type="checkbox"
                checked={isPrimary}
                onChange={(e) => setIsPrimary(e.target.checked)}
                className="w-4 h-4 accent-[#002F24] rounded cursor-pointer"
              />
              Make this my default address
            </label>
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#002F24] text-white text-xs font-bold hover:bg-[#014D3A] shadow-md cursor-pointer border-none"
            >
              Save Address
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
