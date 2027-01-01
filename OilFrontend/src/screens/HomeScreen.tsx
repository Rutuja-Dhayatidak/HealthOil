import ProductActions, { type BuyNow } from '../components/ProductActions';
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Image, ActivityIndicator, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getPublicShops, getPublicProducts } from '../services/shopService';
import LatestNewsWidget from '../components/LatestNewsWidget';

const HomeScreen = ({
  onBuyNow,
  onNavigateToStore,
  onNavigateToProduct,
  onNavigateToCart,
  onSelectCategory,
  onSearch,
  onViewAllProducts,
  onViewAllStores,
}: {
  onBuyNow: BuyNow;
  onNavigateToStore?: (storeId: string) => void;
  onNavigateToProduct?: (productId: string) => void;
  onNavigateToCart?: () => void;
  onSelectCategory?: (categoryName: string) => void;
  onSearch?: (query: string) => void;
  onViewAllProducts?: () => void;
  onViewAllStores?: () => void;
}) => {
  const { width } = useWindowDimensions();
  const storeCardWidth = Math.min(240, Math.max(195, Math.round(width * 0.56)));
  const [stores, setStores] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [shopsRes, productsRes] = await Promise.all([
          getPublicShops(),
          getPublicProducts()
        ]);
        
        if (shopsRes.success) setStores(shopsRes.shops);
        if (productsRes.success) setProducts(productsRes.products);
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.deliverToText}>Deliver to</Text>
          <Text style={styles.locationText}>Pimpri, Pune ∨</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton}>
             <Text>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={onNavigateToCart}>
             <Text>🛒</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput 
          style={styles.searchInput} 
          placeholder="Search oil, brand or store..." 
          placeholderTextColor="#999"
          value={searchText}
          onChangeText={setSearchText}
          returnKeyType="search"
          onSubmitEditing={() => onSearch && onSearch(searchText.trim())}
        />
        <TouchableOpacity style={styles.filterButton} onPress={() => onSearch && onSearch(searchText.trim())}>
          <Text>🔍</Text>
        </TouchableOpacity>
      </View>

      {/* Banner */}
      <View style={styles.bannerContainer}>
        <Image
          source={require('../assets/image copy.png')}
          style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
          resizeMode="cover"
        />
        <View style={styles.bannerOverlay} />
        <View style={styles.bannerTextContainer}>
          <Text style={styles.bannerTitle}>100% Pure Oils</Text>
          <Text style={styles.bannerSubtitle}>Delivered Near You</Text>
          <Text style={styles.bannerOffer}>Up to 30% OFF</Text>
          <TouchableOpacity
            style={styles.shopNowButton}
            activeOpacity={0.85}
            onPress={() => onViewAllProducts && onViewAllProducts()}
          >
            <Text style={styles.shopNowText}>Shop Now →</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Categories */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <TouchableOpacity onPress={() => onViewAllProducts && onViewAllProducts()}><Text style={styles.viewAllText}>View All</Text></TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
        {[
          { name: 'Mustard', image: require('../assets/MustardOil.png') },
          { name: 'Sunflower', image: require('../assets/sunflowerOil.png') },
          { name: 'Groundnut', image: require('../assets/GroundnutOil.png') },
          { name: 'Coconut', image: require('../assets/CoconutOil.png') },
          { name: 'Olive', image: require('../assets/OliveOil.png') },
          { name: 'Rice Bran', image: require('../assets/RiceBrainOil.png') }
        ].map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.categoryItem}
            activeOpacity={0.75}
            onPress={() => onSelectCategory && onSelectCategory(item.name)}
          >
            <Image 
              source={item.image} 
              style={[styles.categoryIcon, { resizeMode: 'cover' }]} 
            />
            <Text style={styles.categoryText}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Nearby Stores */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Nearby Stores</Text>
        <TouchableOpacity onPress={() => onViewAllStores && onViewAllStores()}><Text style={styles.viewAllText}>View All</Text></TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.storesContainer}>
        {loading ? (
          <ActivityIndicator size="small" color="#1A3616" style={{ margin: 20 }} />
        ) : stores.length === 0 ? (
          <Text style={{ marginHorizontal: 15, color: '#666' }}>No stores found near you.</Text>
        ) : (
          stores.map((store) => (
            <TouchableOpacity 
              key={store.id} 
              style={[styles.storeCard, { width: storeCardWidth }]} 
              activeOpacity={0.8}
              onPress={() => onNavigateToStore && onNavigateToStore(store.id)}
            >
              <Image 
                source={store.image ? { uri: store.image } : require('../assets/image copy 2.png')} 
                style={styles.storeImage} 
              />
              <View style={styles.storeInfoContainer}>
                <Text style={styles.storeName}>{store.name}</Text>
                <Text style={styles.storeDistance}>{store.distance || '2.5'} KM away</Text>
                <View style={styles.storeFooter}>
                  <View style={styles.storeRating}>
                    <Text style={styles.ratingText}>⭐ {store.rating || '4.0'}  •  30 min</Text>
                  </View>
                  <View style={[styles.openBadge, store.status === 'Closed' && { backgroundColor: '#FF3B30' }]}>
                    <Text style={[styles.openBadgeText, store.status === 'Closed' && { color: '#fff' }]}>{store.status}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Popular Near You */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Popular Near You</Text>
        <TouchableOpacity onPress={() => onViewAllProducts && onViewAllProducts()}><Text style={styles.viewAllText}>View All</Text></TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.productsContainer}>
        {loading ? (
          <ActivityIndicator size="small" color="#1A3616" style={{ margin: 20 }} />
        ) : products.length === 0 ? (
          <Text style={{ marginHorizontal: 15, color: '#666' }}>No products found.</Text>
        ) : (
          products.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.productCard}
              activeOpacity={0.8}
              onPress={() => onNavigateToProduct && onNavigateToProduct(item.id)}
            >
               <Image 
                 source={item.image ? { uri: item.image } : require('../assets/sunflower_oil_bottle.jpg')} 
                 style={styles.productImage} 
               />
               <View style={styles.productInfo}>
                 <Text style={styles.productBrand} numberOfLines={1}>{item.brandName || 'HealthOil'}</Text>
                 <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
                 <Text style={styles.productSize}>{item.size}</Text>
                 <View style={styles.priceRow}>
                   <Text style={styles.productPrice}>₹{item.price}</Text>
                   {item.mrp > item.price && <Text style={styles.productMrp}>₹{item.mrp}</Text>}
                 </View>
                 <View style={styles.cardFooter}>
                   {item.mrp > item.price ? (
                     <View style={styles.discountPill}><Text style={styles.discountText}>{Math.round(((item.mrp - item.price) / item.mrp) * 100)}% OFF</Text></View>
                   ) : <View style={styles.discountPill}><Text style={styles.discountText}>BEST PRICE</Text></View>}
                 </View>
                 <ProductActions product={item} onBuyNow={onBuyNow} />
               </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
      <View style={{height: 80}} />
      </ScrollView>
      <LatestNewsWidget onShopNow={() => onNavigateToCart && onNavigateToCart()} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  deliverToText: {
    fontSize: 12,
    color: '#666',
  },
  locationText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  headerIcons: {
    flexDirection: 'row',
  },
  iconButton: {
    marginLeft: 15,
    padding: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    marginRight: 10,
    color: '#333',
  },
  filterButton: {
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  bannerContainer: {
    backgroundColor: '#0E2918',
    borderRadius: 16,
    overflow: 'hidden',
    minHeight: 160,
    justifyContent: 'center',
    marginBottom: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
  },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 30, 18, 0.42)',
  },
  bannerTextContainer: {
    padding: 20,
    maxWidth: '68%',
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  bannerSubtitle: {
    fontSize: 13,
    color: '#E2EFE5',
    marginTop: 4,
    marginBottom: 6,
  },
  bannerOffer: {
    fontSize: 14,
    color: '#F5C451',
    fontWeight: '700',
    marginBottom: 12,
  },
  shopNowButton: {
    backgroundColor: '#E5A93B',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  shopNowText: {
    color: '#0E2918',
    fontSize: 12,
    fontWeight: '700',
  },
  bannerImage: {
    width: 110,
    height: 110,
    resizeMode: 'contain',
    marginLeft: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  viewAllText: {
    color: '#f0ad4e',
    fontSize: 14,
  },
  categoriesContainer: {
    marginBottom: 25,
  },
  categoryItem: {
    alignItems: 'center',
    marginRight: 20,
  },
  categoryIcon: {
    width: 85,
    height: 85,
    backgroundColor: '#f9f9f9',
    borderRadius: 45,
    marginBottom: 12,
  },
  categoryText: {
    fontSize: 12,
    color: '#333',
  },
  storesContainer: {
    marginBottom: 25,
  },
  storeCard: {
    width: 220,
    marginRight: 15,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f5e8d3',
    overflow: 'hidden',
  },
  storeImage: {
    width: '100%',
    height: 110,
    resizeMode: 'cover',
  },
  storeInfoContainer: {
    padding: 12,
  },
  storeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  storeDistance: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  storeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  storeRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#555',
  },
  openBadge: {
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  openBadgeText: {
    color: '#2e7d32',
    fontSize: 10,
    fontWeight: 'bold',
  },
  productsContainer: {
    marginBottom: 20,
    paddingBottom: 8,
  },
  productCard: {
    width: 180,
    marginRight: 15,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  productImage: {
    width: '100%',
    height: 130,
    resizeMode: 'cover',
    backgroundColor: '#F6F4EE',
  },
  productInfo: {
    padding: 12,
  },
  productBrand: { fontSize: 10, color: '#6B7280', marginBottom: 2 },
  productName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
    lineHeight: 18,
  },
  productSize: { fontSize: 11, color: '#6B7280', marginBottom: 8 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  productPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#111827',
    marginRight: 6,
  },
  productMrp: { fontSize: 11, color: '#9CA3AF', textDecorationLine: 'line-through' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  discountPill: { backgroundColor: '#E8F5E9', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4 },
  discountText: { fontSize: 9, color: '#2E7D32', fontWeight: '700' },
  addBtn: { backgroundColor: '#1A3616', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  addBtnText: { color: '#FFF', fontSize: 18, fontWeight: 'bold', lineHeight: 20 },
});

export default HomeScreen;
