# State Management & Dependencies for React Native

## State Management with Recoil

Recoil works seamlessly with React Native. The same atoms and selectors can be used with minimal changes.

### Setup

```bash
npm install recoil
```

### RecoilRoot Setup

```typescript
// App.tsx
import React from 'react';
import { RecoilRoot } from 'recoil';
import { NavigationContainer } from '@react-navigation/native';
import { Auth0Provider } from 'react-native-auth0';
import RootNavigator from './navigation/RootNavigator';

export default function App() {
  return (
    <RecoilRoot>
      <Auth0Provider
        domain="your-domain.auth0.com"
        clientId="your-client-id"
      >
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </Auth0Provider>
    </RecoilRoot>
  );
}
```

### Persistence with AsyncStorage

```typescript
// src/state/atoms.ts
import { atom } from 'recoil';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Helper for AsyncStorage persistence
const localStorageEffect =
  (key: string) =>
  ({ setSelf, onSet }: any) => {
    // Load from AsyncStorage on init
    AsyncStorage.getItem(key).then(savedValue => {
      if (savedValue != null) {
        setSelf(JSON.parse(savedValue));
      }
    });

    // Save to AsyncStorage on changes
    onSet((newValue: any, _: any, isReset: boolean) => {
      if (isReset) {
        AsyncStorage.removeItem(key);
      } else {
        AsyncStorage.setItem(key, JSON.stringify(newValue));
      }
    });
  };

// Example: Theme state with persistence
export const themeState = atom<'light' | 'dark'>({
  key: 'themeState',
  default: 'light',
  effects: [localStorageEffect('theme')],
});

// Example: Active profile with persistence
export const activeProfileIdState = atom<{ id: string; name: string } | null>({
  key: 'activeProfileIdState',
  default: null,
  effects: [localStorageEffect('activeProfileID')],
});

// Example: User profile data with persistence
export const userProfileDataState = atom<UserProfileData | null>({
  key: 'userProfileDataState',
  default: null,
  effects: [localStorageEffect('user_profile_data')],
});
```

### Using Recoil in Components

```typescript
// Example component
import React from 'react';
import { View, Text } from 'react-native';
import { useRecoilValue, useRecoilState } from 'recoil';
import { creditBalanceState, activeProfileIdState } from '../state/atoms';

export function DashboardScreen() {
  const creditBalance = useRecoilValue(creditBalanceState);
  const [activeProfile, setActiveProfile] = useRecoilState(activeProfileIdState);

  return (
    <View>
      <Text>Credits: {creditBalance}</Text>
      <Text>Active Brand: {activeProfile?.name || 'None'}</Text>
    </View>
  );
}
```

---

## Required Dependencies

### Core Dependencies

```json
{
  "dependencies": {
    "react": "18.2.0",
    "react-native": "0.73.0",

    // Navigation
    "@react-navigation/native": "^6.1.9",
    "@react-navigation/stack": "^6.3.20",
    "@react-navigation/bottom-tabs": "^6.5.11",
    "@react-navigation/drawer": "^6.6.6",
    "react-native-screens": "^3.29.0",
    "react-native-safe-area-context": "^4.8.2",
    "react-native-gesture-handler": "^2.14.1",

    // State Management
    "recoil": "^0.7.7",

    // Authentication
    "react-native-auth0": "^3.0.0",

    // Storage
    "@react-native-async-storage/async-storage": "^1.21.0",

    // Network
    "@react-native-community/netinfo": "^11.1.0",

    // UI Components
    "react-native-vector-icons": "^10.0.3",
    "react-native-modal": "^13.0.1",
    "react-native-paper": "^5.11.3",

    // Images
    "react-native-fast-image": "^8.6.3",
    "react-native-image-picker": "^7.1.0",
    "react-native-image-crop-picker": "^0.40.0",

    // Payments
    "react-native-razorpay": "^2.3.0",

    // Forms
    "react-hook-form": "^7.49.2",

    // Animations
    "react-native-reanimated": "^3.6.1",
    "lottie-react-native": "^6.4.1",

    // Charts
    "react-native-chart-kit": "^6.12.0",
    "react-native-svg": "^14.1.0",

    // Utilities
    "date-fns": "^3.0.6",
    "react-native-device-info": "^10.12.0",

    // File Download
    "rn-fetch-blob": "^0.12.0",

    // Notifications (Optional)
    "@react-native-firebase/app": "^19.0.1",
    "@react-native-firebase/messaging": "^19.0.1",

    // Supabase
    "@supabase/supabase-js": "^2.39.0",

    // Toast/Alerts
    "react-native-toast-message": "^2.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.45",
    "@types/react-native": "^0.73.0",
    "typescript": "^5.3.3",
    "@react-native/eslint-config": "^0.73.1",
    "@react-native/metro-config": "^0.73.3",
    "@react-native/typescript-config": "^0.73.1"
  }
}
```

### Installation Commands

```bash
# Core setup
npx react-native init JomobitMobile --template react-native-template-typescript

cd JomobitMobile

# Navigation
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs @react-navigation/drawer
npm install react-native-screens react-native-safe-area-context react-native-gesture-handler

# State & Storage
npm install recoil @react-native-async-storage/async-storage

# Authentication
npm install react-native-auth0

# Network
npm install @react-native-community/netinfo

# UI Components
npm install react-native-vector-icons react-native-modal react-native-paper

# Images
npm install react-native-fast-image react-native-image-picker react-native-image-crop-picker

# Payments
npm install react-native-razorpay

# Forms
npm install react-hook-form

# Animations
npm install react-native-reanimated lottie-react-native

# Charts
npm install react-native-chart-kit react-native-svg

# Utilities
npm install date-fns react-native-device-info

# File Download
npm install rn-fetch-blob

# Supabase
npm install @supabase/supabase-js

# Toast
npm install react-native-toast-message

# iOS specific (run in ios/ directory)
cd ios && pod install && cd ..
```

---

## Platform-Specific Configuration

### Android Configuration

#### android/app/build.gradle

```gradle
android {
    compileSdkVersion 34

    defaultConfig {
        applicationId "com.jomobit.mobile"
        minSdkVersion 24
        targetSdkVersion 34
        versionCode 1
        versionName "1.0"
    }

    buildTypes {
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}

dependencies {
    // ... other dependencies

    // For Razorpay
    implementation 'com.razorpay:checkout:1.6.33'

    // For image handling
    implementation 'com.github.bumptech.glide:glide:4.15.1'
}
```

#### android/app/src/main/AndroidManifest.xml

```xml
<manifest>
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />

    <application>
        <!-- Auth0 Deep Linking -->
        <activity
            android:name="com.auth0.android.provider.RedirectActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data
                    android:host="your-domain.auth0.com"
                    android:pathPrefix="/android/com.jomobit.mobile/callback"
                    android:scheme="https" />
            </intent-filter>
        </activity>

        <!-- Razorpay -->
        <activity
            android:name="com.razorpay.CheckoutActivity"
            android:configChanges="keyboard|keyboardHidden|orientation|screenSize"
            android:exported="true"
            android:theme="@style/CheckoutTheme">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

### iOS Configuration

#### ios/Podfile

```ruby
platform :ios, '13.0'

target 'JomobitMobile' do
  use_react_native!

  # Pods for JomobitMobile
  pod 'RNVectorIcons', :path => '../node_modules/react-native-vector-icons'
  pod 'react-native-razorpay', :path => '../node_modules/react-native-razorpay'

  # For image handling
  pod 'RNFastImage', :path => '../node_modules/react-native-fast-image'

  # For Auth0
  pod 'Auth0', '~> 2.0'
end
```

#### ios/JomobitMobile/Info.plist

```xml
<dict>
    <!-- Camera Permission -->
    <key>NSCameraUsageDescription</key>
    <string>We need access to your camera to upload photos</string>

    <!-- Photo Library Permission -->
    <key>NSPhotoLibraryUsageDescription</key>
    <string>We need access to your photo library to upload images</string>

    <!-- Auth0 Deep Linking -->
    <key>CFBundleURLTypes</key>
    <array>
        <dict>
            <key>CFBundleTypeRole</key>
            <string>Editor</string>
            <key>CFBundleURLName</key>
            <string>auth0</string>
            <key>CFBundleURLSchemes</key>
            <array>
                <string>com.jomobit.mobile</string>
            </array>
        </dict>
    </array>
</dict>
```

---

## Environment Configuration

### .env File

```bash
# API
API_BASE_URL=https://api.jomobit.com

# Auth0
AUTH0_DOMAIN=your-domain.auth0.com
AUTH0_CLIENT_ID=your-client-id
AUTH0_AUDIENCE=https://your-api-audience.example.com

# Razorpay
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key

# ImageKit (if used)
IMAGEKIT_PUBLIC_KEY=your-imagekit-public-key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your-id
```

### react-native-config Setup

```bash
npm install react-native-config
```

```typescript
// src/config/env.ts
import Config from 'react-native-config';

export const ENV = {
  API_BASE_URL: Config.API_BASE_URL || 'http://localhost:3000',
  AUTH0_DOMAIN: Config.AUTH0_DOMAIN || '',
  AUTH0_CLIENT_ID: Config.AUTH0_CLIENT_ID || '',
  AUTH0_AUDIENCE: Config.AUTH0_AUDIENCE || '',
  RAZORPAY_KEY_ID: Config.RAZORPAY_KEY_ID || '',
  SUPABASE_URL: Config.SUPABASE_URL || '',
  SUPABASE_ANON_KEY: Config.SUPABASE_ANON_KEY || '',
};
```

---

## TypeScript Configuration

### tsconfig.json

```json
{
  "extends": "@react-native/typescript-config/tsconfig.json",
  "compilerOptions": {
    "target": "esnext",
    "module": "commonjs",
    "lib": ["es2017"],
    "allowJs": true,
    "jsx": "react-native",
    "noEmit": true,
    "isolatedModules": true,
    "strict": true,
    "moduleResolution": "node",
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "baseUrl": "./src",
    "paths": {
      "@components/*": ["components/*"],
      "@screens/*": ["screens/*"],
      "@services/*": ["services/*"],
      "@hooks/*": ["hooks/*"],
      "@utils/*": ["utils/*"],
      "@types/*": ["types/*"],
      "@state/*": ["state/*"],
      "@navigation/*": ["navigation/*"],
      "@theme/*": ["theme/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": [
    "node_modules",
    "babel.config.js",
    "metro.config.js",
    "jest.config.js"
  ]
}
```

---

## Testing Setup

### Jest Configuration

```bash
npm install --save-dev @testing-library/react-native @testing-library/jest-native jest
```

### jest.config.js

```javascript
module.exports = {
  preset: 'react-native',
  setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-vector-icons|react-native-reanimated)/)',
  ],
  moduleNameMapper: {
    '^@components/(.*)$': '<rootDir>/src/components/$1',
    '^@screens/(.*)$': '<rootDir>/src/screens/$1',
    '^@services/(.*)$': '<rootDir>/src/services/$1',
    '^@hooks/(.*)$': '<rootDir>/src/hooks/$1',
    '^@utils/(.*)$': '<rootDir>/src/utils/$1',
    '^@types/(.*)$': '<rootDir>/src/types/$1',
    '^@state/(.*)$': '<rootDir>/src/state/$1',
    '^@navigation/(.*)$': '<rootDir>/src/navigation/$1',
    '^@theme/(.*)$': '<rootDir>/src/theme/$1',
  },
};
```

---

## Performance Optimization

### 1. Image Optimization

```typescript
// Use FastImage for better performance
import FastImage from 'react-native-fast-image';

<FastImage
  source={{
    uri: imageUrl,
    priority: FastImage.priority.normal,
    cache: FastImage.cacheControl.immutable,
  }}
  resizeMode={FastImage.resizeMode.cover}
  style={styles.image}
/>
```

### 2. List Optimization

```typescript
// Use FlatList with proper optimization
<FlatList
  data={items}
  renderItem={renderItem}
  keyExtractor={(item) => item.id}
  getItemLayout={(data, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
  removeClippedSubviews={true}
  maxToRenderPerBatch={10}
  updateCellsBatchingPeriod={50}
  initialNumToRender={10}
  windowSize={10}
/>
```

### 3. Memoization

```typescript
import React, { useMemo, useCallback } from 'react';

const MyComponent = ({ data }) => {
  const processedData = useMemo(() => {
    return data.map(item => /* expensive operation */);
  }, [data]);

  const handlePress = useCallback(() => {
    // Handle press
  }, []);

  return <View>{/* Render */}</View>;
};

export default React.memo(MyComponent);
```

### 4. Code Splitting

```typescript
// Lazy load screens
const HomeScreen = React.lazy(() => import('./screens/HomeScreen'));
const TemplatesScreen = React.lazy(() => import('./screens/TemplatesScreen'));

// Use with Suspense
<Suspense fallback={<LoadingScreen />}>
  <HomeScreen />
</Suspense>
```

---

## Debugging Tools

### React Native Debugger

```bash
# Install React Native Debugger
brew install --cask react-native-debugger

# Or download from: https://github.com/jhen0409/react-native-debugger/releases
```

### Flipper

```bash
# Flipper is included by default in React Native 0.62+
# Access it at: http://localhost:8081/debugger-ui
```

### Reactotron

```bash
npm install --save-dev reactotron-react-native reactotron-recoil

# Setup in App.tsx
if (__DEV__) {
  import('./ReactotronConfig').then(() => console.log('Reactotron Configured'));
}
```

---

**Document Version:** 1.0
**Last Updated:** January 2026
