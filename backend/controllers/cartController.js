const Cart = require('../models/Cart');
const { validateNumber, validatePlainText } = require('../utils/validators');

function normalizeCartItem(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const id = String(raw.id || raw.productId || raw._id || '').trim();
  if (!id) return null;
  const qtyRes = validateNumber(raw.qty ?? raw.quantity ?? 1, 'Quantity', { required: true, integer: true, min: 1, max: 100 });
  if (!qtyRes.ok) return null;
  const priceRes = validateNumber(raw.price ?? 0, 'Price', { required: false, min: 0, max: 1000000 });
  if (!priceRes.ok) return null;
  const nameRes = validatePlainText(String(raw.name || raw.productName || 'Pure Oil'), 'Product name', { required: false, max: 150 });
  const brandRes = validatePlainText(String(raw.brand || raw.brandName || raw.storeName || 'HealthOil'), 'Brand', { required: false, max: 100 });
  const variantRes = validatePlainText(String(raw.variant || raw.size || 'Standard'), 'Variant', { required: false, max: 60 });
  return {
    id,
    name: nameRes.ok && nameRes.value ? nameRes.value : 'Pure Oil',
    brand: brandRes.ok && brandRes.value ? brandRes.value : 'HealthOil',
    variant: variantRes.ok && variantRes.value ? variantRes.value : 'Standard',
    price: priceRes.value ?? 0,
    qty: qtyRes.value,
    image: typeof raw.image === 'string' ? raw.image : ''
  };
}

// Get current user's cart
exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    let cart = await Cart.findOne({ user: userId });
    
    if (!cart) {
      cart = await Cart.create({ user: userId, items: [] });
    }
    
    res.json({ success: true, items: cart.items });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// Add item to cart
exports.addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const newItem = normalizeCartItem(req.body);
    if (!newItem) {
      return res.status(400).json({ success: false, message: 'Invalid cart item' });
    }
    
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = await Cart.create({ user: userId, items: [] });
    }
    
    const existingItemIndex = cart.items.findIndex(
      item => item.id === newItem.id && item.variant === newItem.variant
    );
    
    if (existingItemIndex > -1) {
      cart.items[existingItemIndex].qty = Math.max(1, (Number(cart.items[existingItemIndex].qty) || 0) + newItem.qty);
    } else {
      cart.items.push(newItem);
    }
    
    await cart.save();
    res.json({ success: true, items: cart.items });
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// Update item quantity
exports.updateCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id, variant, amount } = req.body;
    const amountRes = validateNumber(amount, 'Amount', { required: true, integer: true, min: -100, max: 100 });
    if (!amountRes.ok || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({ success: false, message: 'Valid item id and integer quantity delta are required' });
    }
    
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }
    
    const itemIndex = cart.items.findIndex(
      item => item.id === id.trim() && item.variant === (typeof variant === 'string' ? variant : '')
    );
    
    if (itemIndex > -1) {
      const newQty = Math.min(100, cart.items[itemIndex].qty + amountRes.value);
      cart.items[itemIndex].qty = newQty > 0 ? newQty : 1;
      await cart.save();
    }
    
    res.json({ success: true, items: cart.items });
  } catch (error) {
    console.error('Error updating cart item:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// Remove item from cart
exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id, variant } = req.body;
    
    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });
    
    cart.items = cart.items.filter(
      item => !(item.id === id && item.variant === variant)
    );
    
    await cart.save();
    res.json({ success: true, items: cart.items });
  } catch (error) {
    console.error('Error removing from cart:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// Merge guest cart with user cart on login
exports.mergeCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { guestItems } = req.body; // array of items from frontend local storage
    
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = await Cart.create({ user: userId, items: [] });
    }
    
    if (guestItems && Array.isArray(guestItems) && guestItems.length > 0) {
      for (const rawGuestItem of guestItems) {
        const guestItem = normalizeCartItem(rawGuestItem);
        if (!guestItem) continue;
        const existingItemIndex = cart.items.findIndex(
          item => item.id === guestItem.id && item.variant === guestItem.variant
        );
        
        if (existingItemIndex > -1) {
          cart.items[existingItemIndex].qty = Math.max(1, (Number(cart.items[existingItemIndex].qty) || 0) + guestItem.qty);
        } else {
          cart.items.push(guestItem);
        }
      }
      await cart.save();
    }
    
    res.json({ success: true, items: cart.items });
  } catch (error) {
    console.error('Error merging cart:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
