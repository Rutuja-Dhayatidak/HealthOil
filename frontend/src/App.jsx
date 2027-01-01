import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom'
import Homepage from './components/Homepage'
import Cart from './pages/Cart'
import NearbyShops from './pages/NearbyShops'
import Products from './pages/Products'
import ShopDetailsPage from './pages/ShopDetailsPage'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import InfoPage from './pages/InfoPage'
import Offers from './pages/Offers'
import Navbar from './components/Navbar'
import RightSidebarNewsWidget from './components/RightSidebarNewsWidget'
import ToastHost from './components/ToastHost'
import { toast } from './utils/toast'

const BUY_NOW_STORAGE_KEY = 'healthoil_buy_now_item';

function getStoredBuyNowItem() {
  try {
    const raw = sessionStorage.getItem(BUY_NOW_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function AppContent({ cartItems, setCartItems, handleAddToCart, cartCount, userLocation, setUserLocation }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [selectedShop, setSelectedShop] = useState(null)

  const buyNow = (item) => {
    try {
      sessionStorage.setItem(BUY_NOW_STORAGE_KEY, JSON.stringify(item));
    } catch {
      // Ignore storage quota errors
    }
    navigate('/checkout', { state: { item } });
  }
  const directCheckout = location.pathname === '/checkout'
  const directCheckoutItem = location.state?.item || (directCheckout ? getStoredBuyNowItem() : null);

  const hideNavbar = ['/login', '/register', '/forgot-password'].includes(location.pathname)

  return (
    <div className="w-full max-w-full overflow-x-clip min-h-screen relative">
      <ToastHost />
      {!hideNavbar && (
        <Navbar
          cartCount={cartCount}
          onOpenCart={() => navigate('/cart')}
          onOpenNearbyShops={() => navigate('/nearby-shops')}
          onOpenProfile={() => navigate('/profile')}
          userLocation={userLocation}
        />
      )}
      {location.pathname === '/' && (
        <RightSidebarNewsWidget onOpenCart={() => navigate('/cart')} />
      )}
      <Routes>
      <Route 
        path="/" 
        element={
          <Homepage 
            cartCount={cartCount}
            onAddToCart={handleAddToCart}
            onBuyNow={buyNow}
            onOpenCart={() => navigate('/cart')} 
            onOpenNearbyShops={() => navigate('/nearby-shops')}
            onOpenProfile={() => navigate('/profile')}
            userLocation={userLocation}
            onLocationChange={setUserLocation}
          />
        } 
      />
      {['/cart', '/checkout'].map(path => (
      <Route 
        key={path} path={path} 
        element={
          directCheckout && !directCheckoutItem ? (
            <Navigate to="/nearby-shops" replace />
          ) : (
            <Cart key={path}
              directCheckout={directCheckout}
              onBuyNow={buyNow}
              onAddToCart={handleAddToCart}
              cartItems={directCheckout ? [directCheckoutItem] : cartItems}
              setCartItems={directCheckout ? undefined : setCartItems}
              onBackToShop={() => {
                if (directCheckout) sessionStorage.removeItem(BUY_NOW_STORAGE_KEY);
                navigate('/');
              }} 
              cartCount={cartCount}
              onOpenCart={() => navigate('/cart')}
              onOpenNearbyShops={() => navigate('/nearby-shops')}
              onOpenProfile={() => navigate('/profile')}
              userLocation={userLocation}
            />
          )
        } 
      />
      ))}
      <Route 
        path="/products" 
        element={
          <Products 
            onAddToCart={handleAddToCart}
            onBuyNow={buyNow}
            cartCount={cartCount}
            onOpenCart={() => navigate('/cart')}
            onOpenNearbyShops={() => navigate('/nearby-shops')}
            onOpenProfile={() => navigate('/profile')}
            onSelectShop={(shop) => {
              setSelectedShop(shop)
              const sid = shop?.id || shop?._id
              navigate(sid ? `/shop-details?id=${encodeURIComponent(sid)}` : '/shop-details')
            }}
            userLocation={userLocation}
          />
        } 
      />
      <Route 
        path="/nearby-shops" 
        element={
          <NearbyShops 
            onBackToShop={() => navigate('/')}
            onSelectShop={(shop) => {
              setSelectedShop(shop)
              const sid = shop?.id || shop?._id
              navigate(sid ? `/shop-details?id=${encodeURIComponent(sid)}` : '/shop-details')
            }}
            cartCount={cartCount}
            onOpenCart={() => navigate('/cart')}
            onOpenNearbyShops={() => navigate('/nearby-shops')}
            onOpenProfile={() => navigate('/profile')}
            userLocation={userLocation}
          />
        } 
      />
      <Route 
        path="/shop-details" 
        element={
          <ShopDetailsPage 
            onBuyNow={buyNow}
            shop={selectedShop}
            onBackToShops={() => navigate('/nearby-shops')}
            onSelectShop={(shop) => setSelectedShop(shop)}
            onAddToCart={handleAddToCart}
            cartCount={cartCount}
            onOpenCart={() => navigate('/cart')}
            onOpenNearbyShops={() => navigate('/nearby-shops')}
            onOpenProfile={() => navigate('/profile')}
            userLocation={userLocation}
          />
        } 
      />
      <Route 
        path="/profile" 
        element={
          <Profile 
            cartCount={cartCount}
            onOpenCart={() => navigate('/cart')}
            onOpenNearbyShops={() => navigate('/nearby-shops')}
            onOpenProfile={() => navigate('/profile')}
            onBackToHome={() => navigate('/')}
            userLocation={userLocation}
          />
        } 
      />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route
        path="/offers"
        element={
          <Offers
            onAddToCart={handleAddToCart}
            onBuyNow={buyNow}
            cartCount={cartCount}
            onOpenCart={() => navigate('/cart')}
            onOpenNearbyShops={() => navigate('/nearby-shops')}
            onOpenProfile={() => navigate('/profile')}
            userLocation={userLocation}
          />
        }
      />
      {[
        { path: '/about', key: 'about' },
        { path: '/contact', key: 'contact' },
        { path: '/delivery-info', key: 'delivery' },
        { path: '/returns', key: 'returns' },
        { path: '/faqs', key: 'faqs' },
        { path: '/terms', key: 'terms' },
        { path: '/privacy', key: 'privacy' }
      ].map(({ path, key }) => (
        <Route
          key={path}
          path={path}
          element={
            <InfoPage
              pageKey={key}
              cartCount={cartCount}
              onOpenCart={() => navigate('/cart')}
              onOpenNearbyShops={() => navigate('/nearby-shops')}
              onOpenProfile={() => navigate('/profile')}
              userLocation={userLocation}
            />
          }
        />
      ))}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </div>
  )
}

function App() {
  const [userLocation, setUserLocation] = useState(() => {
    return localStorage.getItem('userLocation') || 'Pune, Maharashtra';
  })

  useEffect(() => {
    if (userLocation) {
      localStorage.setItem('userLocation', userLocation);
    }
  }, [userLocation]);

  useEffect(() => {
    const onLocChanged = (e) => {
      if (e?.detail) setUserLocation(e.detail);
    };
    window.addEventListener('location-changed', onLocChanged);
    return () => window.removeEventListener('location-changed', onLocChanged);
  }, []);
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('guestCart');
    return saved ? JSON.parse(saved) : [];
  })

  // Sync guest cart to local storage whenever it changes (only if no token)
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      localStorage.setItem('guestCart', JSON.stringify(cartItems));
    }
  }, [cartItems]);

  // Fetch backend cart if logged in (on mount and when auth changes after login)
  useEffect(() => {
    const syncCartFromBackend = () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      import('./ApiServices/cartService').then(({ getCart }) => {
        getCart().then(res => {
          if (res.success && res.items) {
            setCartItems(res.items);
          }
        }).catch(err => console.error('Failed to load cart', err));
      });
    };

    syncCartFromBackend();
    window.addEventListener('auth-changed', syncCartFromBackend);
    return () => window.removeEventListener('auth-changed', syncCartFromBackend);
  }, []);

  const handleAddToCart = async (newItem) => {
    const token = localStorage.getItem('token');
    
    if (token) {
      try {
        const { addToCartAPI } = await import('./ApiServices/cartService');
        const result = await addToCartAPI(newItem);
        setCartItems(result.items);
        return true;
      } catch (err) {
        toast.error(err.message || 'Could not add this item to your cart.');
        return false;
      }
    }
    setCartItems(prev => {
      const exists = prev.find(item => item.id === newItem.id && item.variant === newItem.variant)
      if (exists) {
        return prev.map(item => 
          (item.id === newItem.id && item.variant === newItem.variant) 
            ? { ...item, qty: item.qty + (newItem.qty || 1) } 
            : item
        )
      }
      return [...prev, newItem]
    });

    return true;
  }

  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0)

  return (
    <BrowserRouter>
      <AppContent 
        cartItems={cartItems}
        setCartItems={setCartItems}
        handleAddToCart={handleAddToCart}
        cartCount={cartCount}
        userLocation={userLocation}
        setUserLocation={setUserLocation}
      />
    </BrowserRouter>
  )
}

export default App
