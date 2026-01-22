# Component Mapping - Web to React Native

## UI Components (src/components/ui/)

### Base Components

| Web Component | React Native Equivalent | Notes                                                          |
| ------------- | ----------------------- | -------------------------------------------------------------- |
| Button        | TouchableOpacity + Text | Use Pressable for advanced interactions                        |
| Card          | View + Shadow           | Use elevation for Android, shadowProps for iOS                 |
| Input         | TextInput               | Add keyboard type, autoCapitalize props                        |
| Textarea      | TextInput (multiline)   | Set multiline={true}, numberOfLines                            |
| Select        | Picker or Modal         | Use @react-native-picker/picker                                |
| Modal         | Modal                   | Use React Native Modal component                               |
| Spinner       | ActivityIndicator       | Native loading indicator                                       |
| Skeleton      | Custom View             | Animate with Animated API or react-native-skeleton-placeholder |
| Logo          | Image                   | Use react-native-svg for SVG logos                             |
| Mascot        | Image or Lottie         | Consider react-native-lottie for animations                    |

### Complex UI Components

#### ModalPortal

**Web:** Uses ReactDOM.createPortal
**React Native:** Not needed, Modal component handles this

```typescript
// Web
<ModalPortal>
  <Modal />
</ModalPortal>

// React Native
<Modal visible={isVisible} animationType="slide">
  {/* Content */}
</Modal>
```

#### ProgressiveImage

**Web:** Custom lazy loading
**React Native:** Use react-native-fast-image

```typescript
import FastImage from 'react-native-fast-image';

<FastImage
  source={{ uri: imageUrl, priority: FastImage.priority.normal }}
  resizeMode={FastImage.resizeMode.cover}
/>
```

#### ColorPicker

**Web:** Custom HTML5 color input
**React Native:** Use react-native-color-picker or react-native-wheel-color-picker

```typescript
import ColorPicker from 'react-native-wheel-color-picker';

<ColorPicker
  color={color}
  onColorChange={setColor}
  thumbSize={30}
  sliderSize={30}
/>
```

#### ImageUpload

**Web:** File input + drag-and-drop
**React Native:** react-native-image-picker

```typescript
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';

const selectImage = async () => {
  const result = await launchImageLibrary({
    mediaType: 'photo',
    quality: 0.8,
    maxWidth: 1200,
    maxHeight: 1200,
  });

  if (result.assets && result.assets[0]) {
    const image = result.assets[0];
    // Upload image
  }
};
```

---

## Layout Components (src/components/layout/)

### Sidebar

**Web:** Fixed sidebar with overlay
**React Native:** Drawer Navigator or custom drawer

```typescript
import { createDrawerNavigator } from '@react-navigation/drawer';

const Drawer = createDrawerNavigator();

<Drawer.Navigator>
  <Drawer.Screen name="Home" component={HomeScreen} />
  <Drawer.Screen name="Templates" component={TemplatesScreen} />
  {/* ... */}
</Drawer.Navigator>
```

### MobileBottomNav

**Web:** Fixed bottom navigation
**React Native:** Tab Navigator

```typescript
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

const Tab = createBottomTabNavigator();

<Tab.Navigator>
  <Tab.Screen name="Home" component={HomeScreen} />
  <Tab.Screen name="Templates" component={TemplatesScreen} />
  <Tab.Screen name="Gallery" component={GalleryScreen} />
  <Tab.Screen name="Brands" component={BrandsScreen} />
</Tab.Navigator>
```

### Layout

**Web:** Wrapper with sidebar and content area
**React Native:** Stack Navigator with custom header

```typescript
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();

<Stack.Navigator
  screenOptions={{
    headerStyle: { backgroundColor: '#0d9488' },
    headerTintColor: '#fff',
  }}
>
  <Stack.Screen name="Home" component={HomeScreen} />
</Stack.Navigator>
```

---

## Page Components (src/pages/)

### HomePage

**Conversion Notes:**

- Replace horizontal scrolling with FlatList horizontal
- Use ScrollView for main content
- Implement pull-to-refresh with RefreshControl
- Optimize image loading with FastImage
- Use Dimensions API for responsive layout

**Key Changes:**

```typescript
// Web: CSS Grid
<div className="grid grid-cols-2 md:grid-cols-3">

// React Native: FlatList
<FlatList
  data={categories}
  numColumns={2}
  renderItem={({ item }) => <CategoryCard item={item} />}
  keyExtractor={(item) => item.id}
/>
```

### TemplatesPage

**Conversion Notes:**

- Replace Masonry layout with FlatList (staggered)
- Implement infinite scroll with onEndReached
- Use react-native-reanimated for animations
- Implement search with debouncing
- Add filter modal instead of expandable section

**Key Changes:**

```typescript
// Web: Masonry CSS
<Masonry breakpointCols={breakpointColumnsObj}>

// React Native: FlatList with staggered layout
<FlatList
  data={templates}
  numColumns={2}
  renderItem={({ item, index }) => (
    <View style={{ marginTop: index % 2 === 0 ? 0 : 20 }}>
      <TemplateCard template={item} />
    </View>
  )}
  onEndReached={loadMore}
  onEndReachedThreshold={0.5}
/>
```

### GalleryPage

**Conversion Notes:**

- Similar to TemplatesPage
- Implement status filter as bottom sheet
- Use FlatList for gallery items
- Add swipe gestures for delete/retry
- Implement image viewer modal

**Key Changes:**

```typescript
// Web: Intersection Observer for infinite scroll
const observerRef = useRef<IntersectionObserver>();

// React Native: FlatList onEndReached
<FlatList
  data={galleryItems}
  onEndReached={() => loadGalleryItems(currentPage + 1)}
  onEndReachedThreshold={0.5}
  ListFooterComponent={loadingMore ? <ActivityIndicator /> : null}
/>
```

### BrandFlowPage

**Conversion Notes:**

- Use Stack Navigator for multi-step flow
- Implement progress indicator at top
- Use KeyboardAvoidingView for forms
- Add back button handling
- Implement draft saving with AsyncStorage

**Key Changes:**

```typescript
// Web: Step-based rendering
{currentStep === 1 && <Step1 />}
{currentStep === 2 && <Step2 />}

// React Native: Stack Navigator
<Stack.Navigator>
  <Stack.Screen name="Step1" component={Step1Screen} />
  <Stack.Screen name="Step2" component={Step2Screen} />
  {/* ... */}
</Stack.Navigator>
```

### SubscriptionPage

**Conversion Notes:**

- Use Tab Navigator for Plans/Manage tabs
- Implement Razorpay native checkout
- Add payment success/failure screens
- Handle deep links for payment callbacks
- Show loading states during payment

**Key Changes:**

```typescript
// Web: Razorpay web checkout
const razorpayInstance = new Razorpay(options);
razorpayInstance.open();

// React Native: Native Razorpay
import RazorpayCheckout from 'react-native-razorpay';

const options = {
  key: RAZORPAY_KEY_ID,
  subscription_id: subscriptionId,
  name: 'Jomobit',
  prefill: { email, contact },
};

RazorpayCheckout.open(options)
  .then(data => {
    // Payment success
    verifyPayment(data);
  })
  .catch(error => {
    // Payment failed
    console.error(error);
  });
```

### TrialPage

**Conversion Notes:**

- Use Stack Navigator for trial flow
- Implement carousel with react-native-snap-carousel
- Add gesture handlers for swipe
- Show loading states for generation
- Handle guest user state with AsyncStorage

**Key Changes:**

```typescript
// Web: Custom carousel with scroll
<div ref={carouselRef} className="overflow-x-auto">

// React Native: Snap Carousel
import Carousel from 'react-native-snap-carousel';

<Carousel
  data={templates}
  renderItem={({ item }) => <TemplateCard template={item} />}
  sliderWidth={screenWidth}
  itemWidth={screenWidth * 0.8}
  onSnapToItem={(index) => setActiveIndex(index)}
/>
```

---

## Brand Components (src/components/brands/)

### BrandFlowContainer

**Conversion Notes:**

- Use Stack Navigator for steps
- Implement progress bar at top
- Add back button handling
- Save draft to AsyncStorage on each step
- Validate before navigation

### Step Components (Step0-Step12)

**Common Conversions:**

#### Text Input Steps

```typescript
// Web
<input type="text" className="..." />

// React Native
<TextInput
  style={styles.input}
  value={value}
  onChangeText={setValue}
  placeholder="Enter text"
  autoCapitalize="words"
  returnKeyType="next"
/>
```

#### Selection Steps

```typescript
// Web
<button onClick={() => setSelected(item)}>

// React Native
<TouchableOpacity onPress={() => setSelected(item)}>
  <View style={styles.option}>
    <Text>{item.name}</Text>
  </View>
</TouchableOpacity>
```

#### Image Upload Steps

```typescript
// Web
<input type="file" accept="image/*" />

// React Native
import { launchImageLibrary } from 'react-native-image-picker';

<TouchableOpacity onPress={selectImage}>
  <Text>Upload Logo</Text>
</TouchableOpacity>

const selectImage = async () => {
  const result = await launchImageLibrary({
    mediaType: 'photo',
    quality: 0.8,
  });
  // Handle result
};
```

---

## Modal Components (src/components/modals/)

### ProcessingModal

**Conversion Notes:**

- Use React Native Modal
- Implement Lottie animations for processing
- Add gesture handlers for dismissal
- Show progress with ProgressBar

```typescript
import Modal from 'react-native-modal';
import LottieView from 'lottie-react-native';

<Modal
  isVisible={isVisible}
  onBackdropPress={onClose}
  animationIn="slideInUp"
  animationOut="slideOutDown"
>
  <View style={styles.modalContent}>
    <LottieView
      source={require('./processing-animation.json')}
      autoPlay
      loop
      style={styles.animation}
    />
    <Text>Processing...</Text>
  </View>
</Modal>
```

### QueuedModal

**Conversion Notes:**

- Similar to ProcessingModal
- Show queue position
- Add cancel button
- Poll for status updates

### CreativeStudioModal

**Conversion Notes:**

- Full-screen modal
- Implement image selection grid
- Add zoom/pan gestures with react-native-gesture-handler
- Show enhancement options

---

## Dashboard Components (src/components/dashboard/)

### Charts (UsageChart, CreditUsageChart)

**Web:** Recharts
**React Native:** react-native-chart-kit or react-native-svg-charts

```typescript
import { LineChart } from 'react-native-chart-kit';

<LineChart
  data={{
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    datasets: [{ data: [20, 45, 28, 80, 99] }],
  }}
  width={screenWidth - 32}
  height={220}
  chartConfig={{
    backgroundColor: '#0d9488',
    backgroundGradientFrom: '#0d9488',
    backgroundGradientTo: '#14b8a6',
    color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
  }}
/>
```

### AnalyticsCard

**Conversion Notes:**

- Use View with shadow
- Implement icon with react-native-vector-icons
- Add press animation with Pressable

### ActivityFeed

**Conversion Notes:**

- Use FlatList for items
- Implement pull-to-refresh
- Add swipe actions with react-native-swipeable

---

## Landing Components (src/components/landing/)

### HeroSection

**Conversion Notes:**

- Use ScrollView for parallax effect
- Implement animations with react-native-reanimated
- Optimize images with FastImage
- Add CTA buttons with proper touch feedback

### FeaturesSection

**Conversion Notes:**

- Use FlatList for feature cards
- Implement horizontal scroll
- Add icons with react-native-vector-icons

### PricingSection

**Conversion Notes:**

- Use FlatList horizontal for plans
- Implement card selection
- Add subscribe button with loading state

---

## Styling Strategy

### Design System

Create a centralized design system:

```typescript
// src/theme/index.ts
export const colors = {
  primary: '#0d9488',
  secondary: '#64748b',
  accent: '#f59e0b',
  background: '#ffffff',
  foreground: '#1f2937',
  muted: '#f3f4f6',
  // ...
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  // ...
};

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 40,
  },
  h2: {
    fontSize: 24,
    fontWeight: 'bold',
    lineHeight: 32,
  },
  // ...
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
  },
  // ...
};
```

### Component Styles

```typescript
import { StyleSheet } from 'react-native';
import { colors, spacing, typography, shadows } from '../theme';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.md,
  },
  card: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: spacing.md,
    ...shadows.md,
  },
  title: {
    ...typography.h2,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
});
```

---

## Animation Strategy

### Use react-native-reanimated for complex animations

```typescript
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

const scale = useSharedValue(1);

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: scale.value }],
}));

const onPress = () => {
  scale.value = withSpring(1.2, {}, () => {
    scale.value = withSpring(1);
  });
};

<Animated.View style={[styles.button, animatedStyle]}>
  <TouchableOpacity onPress={onPress}>
    <Text>Press Me</Text>
  </TouchableOpacity>
</Animated.View>
```

---

## Performance Optimization

### 1. List Optimization

- Use FlatList with proper keyExtractor
- Implement getItemLayout for fixed-height items
- Use windowSize prop to limit rendered items
- Implement shouldComponentUpdate or React.memo

### 2. Image Optimization

- Use FastImage for caching
- Implement progressive loading
- Resize images before upload
- Use appropriate image formats (WebP)

### 3. State Management

- Use Recoil selectors for derived state
- Implement proper memoization
- Avoid unnecessary re-renders

### 4. Navigation

- Use lazy loading for screens
- Implement proper screen options
- Handle deep linking efficiently

---

**Document Version:** 1.0
**Last Updated:** January 2026
