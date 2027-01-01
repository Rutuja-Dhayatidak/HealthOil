import React, { useState, useEffect, useRef } from 'react';
import { loginUser, googleLoginUser } from '../services/userService';
import AsyncStorage from '../utils/safeStorage';
import { validateEmailField } from '../utils/validation';
import { View, StyleSheet, TextInput, TouchableOpacity, Text, useWindowDimensions, KeyboardAvoidingView, Platform, ScrollView, Image, Animated, NativeModules, TurboModuleRegistry } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { config } from '../config';

const getGoogleSigninModule = () => {
  const hasNative =
    Boolean(NativeModules?.RNGoogleSignin) ||
    Boolean((TurboModuleRegistry as any)?.get?.('RNGoogleSignin'));
  if (!hasNative) return null;
  try {
    return require('@react-native-google-signin/google-signin');
  } catch {
    return null;
  }
};



const LoginScreen = ({ onBack, onNavigateToRegister, onNavigateToForgotPassword, onNavigateToHome }: { onBack: () => void, onNavigateToRegister: () => void, onNavigateToForgotPassword: () => void, onNavigateToHome: () => void }) => {
  const { width, height } = useWindowDimensions();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const googleModule = getGoogleSigninModule();
    if (!googleModule?.GoogleSignin) return;
    try {
      googleModule.GoogleSignin.configure({
        webClientId: config.GOOGLE_WEB_CLIENT_ID,
        offlineAccess: false,
      });
    } catch (err) {
      console.log('GoogleSignin configure error:', err);
    }
  }, []);

  const handleLogin = async () => {
    const emailErr = validateEmailField(email);
    if (emailErr) {
      setErrorMsg(emailErr);
      return;
    }
    if (!password || !password.trim()) {
      setErrorMsg('Please enter your password');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await loginUser({ email: email.trim().toLowerCase(), password, platform: 'mobile' });
      if (res.success && res.token) {
        await AsyncStorage.setItem('userToken', res.token);
        onNavigateToHome();
      } else {
        setErrorMsg(res.message || 'Login failed');
      }
    } catch (error: any) {
      setErrorMsg(error.response?.data?.message || error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const googleModule = getGoogleSigninModule();
    if (!googleModule?.GoogleSignin) {
      setErrorMsg('Google Sign-In requires a native build. Please use email and password in Expo Go.');
      return;
    }
    const { GoogleSignin, statusCodes } = googleModule;

    setErrorMsg('');
    setLoading(true);
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      try {
        await GoogleSignin.signOut();
      } catch (e) {
        // Ignore if user wasn't logged in
      }
      const response = await GoogleSignin.signIn();
      const idToken = response.data?.idToken || (response as any).idToken;

      if (!idToken) {
        setErrorMsg('Could not retrieve Google token');
        setLoading(false);
        return;
      }

      const res = await googleLoginUser({ idToken, platform: 'mobile' });
      if (res.success && res.token) {
        await AsyncStorage.setItem('userToken', res.token);
        onNavigateToHome();
      } else {
        setErrorMsg(res.message || 'Google Login failed');
      }
    } catch (error: any) {
      console.error('Google Sign-In Error:', error);
      if (statusCodes && error.code === statusCodes.SIGN_IN_CANCELLED) {
        setErrorMsg('Google Sign-In was cancelled');
      } else if (statusCodes && error.code === statusCodes.IN_PROGRESS) {
        setErrorMsg('Sign in is already in progress');
      } else if (statusCodes && error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        setErrorMsg('Play services not available or outdated');
      } else if (error.message?.includes('DEVELOPER_ERROR') || error.code === '10') {
        setErrorMsg('Google Developer Error: Verify SHA-1 fingerprint and Package Name in Google Console.');
      } else {
        setErrorMsg(error.response?.data?.message || error.message || 'Google Sign-In failed');
      }
    } finally {
      setLoading(false);
    }
  };


  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      })
    ]).start();
  }, [fadeAnim, slideAnim, scaleAnim]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Background Image - The user uploaded Login.png, we can use it as a background or just the image behind */}
      <Animated.Image 
        source={require('../assets/Login.png')} 
        style={[
          styles.backgroundImage,
          { 
            width,
            height,
            opacity: fadeAnim, 
            transform: [{ scale: scaleAnim }] 
          }
        ]}
        resizeMode="cover"
      />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          {/* Top spacer to push content down where it should be */}
          <View style={{ height: Math.max(height * 0.37, 250) }} />

          {/* Form Container */}
          <Animated.View style={[
            styles.formContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}>
            {/* Input fields */}
            <View style={styles.inputContainer}>
              <Text style={styles.iconPlaceholder}>👤</Text>
              <TextInput
                style={styles.input}
                placeholder="Email or Mobile Number"
                placeholderTextColor="#888"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.iconPlaceholder}>🔒</Text>
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#888"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPassword(prev => !prev)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>

            {/* Remember Me & Forgot Password */}
            <View style={styles.row}>
              <TouchableOpacity style={styles.checkboxRow} onPress={() => setRememberMe(!rememberMe)} activeOpacity={0.7}>
                <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                  {rememberMe && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.rememberText}>Remember me</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onNavigateToForgotPassword}>
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            {errorMsg ? <Text style={{color: 'red', marginBottom: 10, textAlign: 'center'}}>{errorMsg}</Text> : null}
            <TouchableOpacity style={styles.loginBtn} activeOpacity={0.8} onPress={handleLogin} disabled={loading}>
              <Text style={styles.loginBtnText}>{loading ? 'Logging in...' : 'Login'}</Text>
              {!loading && <Text style={styles.arrowIcon}>→</Text>}
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={styles.divider} />
              <Text style={styles.orText}>or continue with</Text>
              <View style={styles.divider} />
            </View>

            {/* Google Button */}
            <TouchableOpacity style={styles.googleBtn} activeOpacity={0.8} onPress={handleGoogleLogin} disabled={loading}>
              <Text style={styles.googleIcon}>G</Text>
              <Text style={styles.googleBtnText}>Continue with Google</Text>
            </TouchableOpacity>


            {/* Register Link */}
            <View style={styles.registerRow}>
              <Text style={styles.registerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={onNavigateToRegister}>
                <Text style={styles.registerLink}>Register</Text>
              </TouchableOpacity>
            </View>

            {/* Back button just for navigation during dev */}
            <TouchableOpacity onPress={onBack} style={styles.backBtn}>
              <Text style={styles.backBtnText}>← Back to Onboarding</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF5EA',
  },
  backgroundImage: {
    position: 'absolute',
    opacity: 1, // Full opacity as per design
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  formContainer: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    paddingTop: 6,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#9EAF7D', // Olive green border
    borderRadius: 18,
    marginBottom: 14,
    paddingHorizontal: 14,
    height: 54,
    backgroundColor: '#FBFAEE',
  },
  iconPlaceholder: {
    fontSize: 18,
    marginRight: 10,
    color: '#4A5B36',
  },
  eyeIcon: {
    fontSize: 18,
    marginLeft: 8,
    color: '#4A5B36',
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    paddingVertical: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderColor: '#37680D',
    borderRadius: 4,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#37680D',
  },
  checkmark: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  rememberText: {
    fontSize: 14,
    color: '#333',
  },
  forgotText: {
    fontSize: 14,
    color: '#E8630A',
  },
  loginBtn: {
    backgroundColor: '#37680D',
    borderRadius: 28,
    height: 54,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  loginBtnText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 10,
  },
  arrowIcon: {
    color: '#FFF',
    fontSize: 20,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#C3D0A8',
  },
  orText: {
    marginHorizontal: 15,
    color: '#555',
    fontSize: 14,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 25,
    height: 50,
    backgroundColor: '#FFF',
    marginBottom: 20,
  },
  googleIcon: {
    fontSize: 20,
    marginRight: 12,
    fontWeight: 'bold',
    color: '#DB4437',
  },
  googleBtnText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  registerText: {
    fontSize: 15,
    color: '#555',
  },
  registerLink: {
    fontSize: 15,
    color: '#E8630A',
    fontWeight: 'bold',
  },
  backBtn: {
    marginTop: 14,
    alignItems: 'center',
  },
  backBtnText: {
    color: '#888',
    fontSize: 14,
  }
});

export default LoginScreen;
