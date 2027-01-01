import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
  useWindowDimensions,
} from 'react-native';

interface AnimatedSplashScreenProps {
  ready?: boolean;
  onFinish: () => void;
}

const AnimatedSplashScreen: React.FC<AnimatedSplashScreenProps> = ({
  ready = true,
  onFinish,
}) => {
  const { width } = useWindowDimensions();
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.65)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.8)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(22)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const progressScale = useRef(new Animated.Value(0)).current;
  const animDoneRef = useRef(false);
  const readyRef = useRef(ready);
  const finishedRef = useRef(false);

  readyRef.current = ready;

  const tryFinish = () => {
    if (finishedRef.current || !animDoneRef.current || !readyRef.current) return;
    finishedRef.current = true;
    Animated.timing(containerOpacity, {
      toValue: 0,
      duration: 380,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(() => {
      onFinish();
    });
  };

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 45,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 550,
          useNativeDriver: true,
        }),
        Animated.timing(ringOpacity, {
          toValue: 0.35,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(ringScale, {
          toValue: 1.25,
          duration: 900,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(textTranslateY, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(progressScale, {
          toValue: 1,
          duration: 950,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      animDoneRef.current = true;
      tryFinish();
    });
  }, []);

  useEffect(() => {
    if (ready) {
      tryFinish();
    }
  }, [ready]);

  return (
    <Animated.View style={[styles.container, { opacity: containerOpacity }]}>
      <View
        style={[
          styles.topGlow,
          {
            top: -width * 0.35,
            right: -width * 0.25,
            width: width * 0.9,
            height: width * 0.9,
            borderRadius: width * 0.45,
          },
        ]}
      />
      <View
        style={[
          styles.bottomGlow,
          {
            bottom: -width * 0.4,
            left: -width * 0.3,
            width: width,
            height: width,
            borderRadius: width * 0.5,
          },
        ]}
      />

      <View style={styles.centerContent}>
        <View style={styles.logoWrapper}>
          <Animated.View
            style={[
              styles.pulseRing,
              {
                opacity: ringOpacity,
                transform: [{ scale: ringScale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.logoBadge,
              {
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            <Image
              source={require('../assets/AppLogo_cropped.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.textBlock,
            {
              opacity: textOpacity,
              transform: [{ translateY: textTranslateY }],
            },
          ]}
        >
          <Text style={styles.brandTitle}>
            Healthy<Text style={styles.brandAccent}>Food</Text>
            <Text style={styles.brandDot}>.cafe</Text>
          </Text>
          <Text style={styles.tagline}>PURE  •  NATURAL  •  COLD-PRESSED</Text>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                transform: [{ scaleX: progressScale }],
              },
            ]}
          />
        </View>
        <Text style={styles.footerText}>Farm-fresh oils delivered to your door</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#0E2918',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 64,
    zIndex: 999,
  },
  topGlow: {
    position: 'absolute',
    backgroundColor: 'rgba(229, 169, 59, 0.12)',
  },
  bottomGlow: {
    position: 'absolute',
    backgroundColor: 'rgba(55, 104, 13, 0.22)',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoWrapper: {
    width: 170,
    height: 170,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  pulseRing: {
    position: 'absolute',
    width: 164,
    height: 164,
    borderRadius: 82,
    borderWidth: 2,
    borderColor: '#E5A93B',
  },
  logoBadge: {
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: '#FAF5EA',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  textBlock: {
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  brandAccent: {
    color: '#E5A93B',
  },
  brandDot: {
    fontSize: 22,
    fontWeight: '600',
    color: '#C7DEC9',
  },
  tagline: {
    marginTop: 8,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.2,
    color: '#E5A93B',
  },
  footer: {
    width: '72%',
    alignItems: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E5A93B',
    borderRadius: 2,
  },
  footerText: {
    fontSize: 12,
    color: '#BFD4C1',
    letterSpacing: 0.3,
  },
});

export default AnimatedSplashScreen;
