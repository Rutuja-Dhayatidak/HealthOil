import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { addToCartAPI, type CartItemInput } from '../services/cartService';

export type BuyNow = (item: CartItemInput) => void;

type CardProduct = Pick<CartItemInput, 'id' | 'name' | 'price' | 'image'> & {
  brandName?: string;
  brand?: string;
  variant?: string;
  size?: string;
  volume?: string;
  inStock?: boolean;
};

export default function ProductActions({ product, onBuyNow }: { product: CardProduct, onBuyNow: BuyNow }) {
  const [adding, setAdding] = useState(false);
  const item = {
    id: product.id, name: product.name, price: product.price, image: product.image,
    brand: product.brandName || product.brand || '',
    variant: product.variant || product.size || product.volume || 'Standard',
    qty: 1,
  };
  const unavailable = product.inStock === false;
  const addItem = async () => {
    setAdding(true);
    const result = await addToCartAPI(item);
    setAdding(false);
    Alert.alert(result.success ? 'Added to cart' : 'Could not add item', result.success ? item.name : result.message);
  };
  return (
    <View style={styles.actions}>
      <TouchableOpacity accessibilityRole="button" disabled={adding || unavailable} style={styles.button}
        onPress={event => { event.stopPropagation(); addItem(); }}>
        <Text style={styles.label}>{adding ? 'Adding...' : 'Add to Cart'}</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" disabled={unavailable} style={[styles.button, styles.buy]}
        onPress={event => { event.stopPropagation(); onBuyNow(item); }}>
        <Text style={[styles.label, styles.white]}>Buy Now</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { gap: 4, marginTop: 6 },
  button: { paddingVertical: 7, paddingHorizontal: 8, alignItems: 'center', borderRadius: 6, borderWidth: 1, borderColor: '#1A3616' },
  label: { fontSize: 12, fontWeight: '700', color: '#1A3616' },
  buy: { backgroundColor: '#1A3616' },
  white: { color: '#fff' },
});
