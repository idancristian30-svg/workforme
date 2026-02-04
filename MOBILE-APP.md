# 📱 WorkforMe Mobile App - React Native

## Quick Start

```bash
# Creează proiectul
npx create-expo-app workforme-mobile --template blank-typescript

# Sau cu React Native CLI
npx react-native init WorkforMeMobile --template react-native-template-typescript
```

## Structura Proiectului

```
workforme-mobile/
├── src/
│   ├── components/
│   │   ├── JobCard.tsx
│   │   ├── StarRating.tsx
│   │   └── Button.tsx
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── JobsScreen.tsx
│   │   ├── JobDetailScreen.tsx
│   │   ├── CreateJobScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── ChatScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   └── AuthScreen.tsx
│   ├── navigation/
│   │   └── AppNavigator.tsx
│   ├── context/
│   │   └── AppContext.tsx
│   ├── services/
│   │   └── api.ts
│   ├── hooks/
│   │   └── useAuth.ts
│   ├── types/
│   │   └── index.ts
│   └── theme/
│       └── colors.ts
├── App.tsx
└── package.json
```

## Dependențe Principale

```json
{
  "dependencies": {
    "@react-navigation/native": "^6.x",
    "@react-navigation/bottom-tabs": "^6.x",
    "@react-navigation/stack": "^6.x",
    "react-native-screens": "^3.x",
    "react-native-safe-area-context": "^4.x",
    "axios": "^1.x",
    "@react-native-async-storage/async-storage": "^1.x",
    "react-native-vector-icons": "^10.x",
    "react-native-reanimated": "^3.x",
    "expo-notifications": "^0.x"
  }
}
```

## Culori și Teme

```typescript
// src/theme/colors.ts
export const colors = {
  primary: '#6366f1',
  primaryDark: '#4f46e5',
  secondary: '#8b5cf6',
  accent: '#f59e0b',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    500: '#6b7280',
    700: '#374151',
    900: '#111827',
  },
};

export const fonts = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
};
```

## Exemplu Component: JobCard

```typescript
// src/components/JobCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { colors } from '../theme/colors';

interface Job {
  id: number;
  title: string;
  category: string;
  price: number;
  location: string;
  urgent: boolean;
  createdBy: {
    name: string;
    avatar: string;
    rating: number;
  };
}

interface JobCardProps {
  job: Job;
  onPress: () => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {job.urgent && (
        <View style={styles.urgentBadge}>
          <Text style={styles.urgentText}>🔥 Urgent</Text>
        </View>
      )}
      
      <View style={styles.header}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{job.category}</Text>
        </View>
      </View>
      
      <Text style={styles.title}>{job.title}</Text>
      
      <View style={styles.meta}>
        <Text style={styles.metaText}>📍 {job.location}</Text>
      </View>
      
      <View style={styles.footer}>
        <Text style={styles.price}>{job.price} RON</Text>
        <View style={styles.creator}>
          <Image source={{ uri: job.createdBy.avatar }} style={styles.avatar} />
          <Text style={styles.creatorName}>{job.createdBy.name}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  urgentBadge: {
    position: 'absolute',
    top: -8,
    right: 16,
    backgroundColor: colors.warning,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  urgentText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: `${colors.primary}20`,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  categoryText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.gray[900],
    marginBottom: 8,
  },
  meta: {
    marginBottom: 12,
  },
  metaText: {
    fontSize: 14,
    color: colors.gray[500],
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
    paddingTop: 12,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.success,
  },
  creator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  creatorName: {
    fontSize: 14,
    color: colors.gray[700],
  },
});
```

## API Service

```typescript
// src/services/api.ts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://api.workforme.ro';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/api/auth/login', { email, password }),
  register: (data: any) =>
    api.post('/api/auth/register', data),
  getMe: () =>
    api.get('/api/auth/me'),
};

export const jobsAPI = {
  getAll: (params?: any) =>
    api.get('/api/jobs', { params }),
  getOne: (id: number) =>
    api.get(`/api/jobs/${id}`),
  create: (data: any) =>
    api.post('/api/jobs', data),
  apply: (id: number, message: string) =>
    api.post(`/api/jobs/${id}/apply`, { message }),
};

export const notificationsAPI = {
  getAll: () =>
    api.get('/api/notifications'),
  markRead: (id: number) =>
    api.patch(`/api/notifications/${id}/read`),
};

export default api;
```

## Navigation Setup

```typescript
// src/navigation/AppNavigator.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';

import HomeScreen from '../screens/HomeScreen';
import JobsScreen from '../screens/JobsScreen';
import CreateJobScreen from '../screens/CreateJobScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ProfileScreen from '../screens/ProfileScreen';
import JobDetailScreen from '../screens/JobDetailScreen';
import AuthScreen from '../screens/AuthScreen';

import { colors } from '../theme/colors';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;
        switch (route.name) {
          case 'Home': iconName = focused ? 'home' : 'home-outline'; break;
          case 'Jobs': iconName = focused ? 'briefcase' : 'briefcase-outline'; break;
          case 'Create': iconName = focused ? 'add-circle' : 'add-circle-outline'; break;
          case 'Dashboard': iconName = focused ? 'stats-chart' : 'stats-chart-outline'; break;
          case 'Profile': iconName = focused ? 'person' : 'person-outline'; break;
          default: iconName = 'help-outline';
        }
        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.gray[500],
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Acasă' }} />
    <Tab.Screen name="Jobs" component={JobsScreen} options={{ title: 'Joburi' }} />
    <Tab.Screen name="Create" component={CreateJobScreen} options={{ title: 'Creează' }} />
    <Tab.Screen name="Dashboard" component={DashboardScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
  </Tab.Navigator>
);

export const AppNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator>
      <Stack.Screen name="Main" component={TabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="JobDetail" component={JobDetailScreen} options={{ title: 'Detalii Job' }} />
      <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  </NavigationContainer>
);
```

## Build & Release

### Android
```bash
# Debug APK
cd android && ./gradlew assembleDebug

# Release APK
./gradlew assembleRelease

# AAB pentru Play Store
./gradlew bundleRelease
```

### iOS
```bash
# Xcode
cd ios && pod install
open WorkforMe.xcworkspace
# Build pentru TestFlight din Xcode
```

## Comenzi Expo

```bash
# Start dev
npx expo start

# Build pentru stores
eas build --platform android
eas build --platform ios

# Submit to stores
eas submit --platform android
eas submit --platform ios
```

---

**Notă:** PWA-ul funcționează deja ca aplicație mobilă! React Native este pentru funcții native avansate (notificări push, acces la cameră, etc.)
