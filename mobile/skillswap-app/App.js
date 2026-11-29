import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { AuthProvider, useAuth } from './src/AuthContext';
import { colors } from './src/theme';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import RechercheScreen from './src/screens/RechercheScreen';
import ProfilUtilisateurScreen from './src/screens/ProfilUtilisateurScreen';
import ConversationsScreen from './src/screens/ConversationsScreen';
import ChatScreen from './src/screens/ChatScreen';
import EchangesScreen from './src/screens/EchangesScreen';
import EchangeDetailScreen from './src/screens/EchangeDetailScreen';
import MesCompetencesScreen from './src/screens/MesCompetencesScreen';
import AjouterCompetenceScreen from './src/screens/AjouterCompetenceScreen';
import ProfileScreen from './src/screens/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: colors.primary,
        tabBarIcon: ({ color, size, focused }) => {
          const icones = {
            Recherche: focused ? 'search' : 'search-outline',
            Messages: focused ? 'chatbubbles' : 'chatbubbles-outline',
            Echanges: focused ? 'swap-horizontal' : 'swap-horizontal-outline',
            Competences: focused ? 'school' : 'school-outline',
            Profil: focused ? 'person' : 'person-outline',
          };
          return (
            <Ionicons name={icones[route.name]} size={size} color={color} />
          );
        },
      })}
    >
      <Tab.Screen
        name="Recherche"
        component={RechercheScreen}
        options={{ title: 'Recherche' }}
      />
      <Tab.Screen
        name="Messages"
        component={ConversationsScreen}
        options={{ title: 'Messages' }}
      />
      <Tab.Screen
        name="Echanges"
        component={EchangesScreen}
        options={{ title: 'Mes echanges', tabBarLabel: 'Echanges' }}
      />
      <Tab.Screen
        name="Competences"
        component={MesCompetencesScreen}
        options={{ title: 'Mes competences', tabBarLabel: 'Competences' }}
      />
      <Tab.Screen
        name="Profil"
        component={ProfileScreen}
        options={{ title: 'Mon profil', tabBarLabel: 'Profil' }}
      />
    </Tab.Navigator>
  );
}

function Navigation() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user ? (
          <>
            <Stack.Screen
              name="Main"
              component={MainTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AjouterCompetence"
              component={AjouterCompetenceScreen}
              options={{ title: 'Ajouter une competence' }}
            />
            <Stack.Screen
              name="ProfilUtilisateur"
              component={ProfilUtilisateurScreen}
              options={{ title: 'Profil' }}
            />
            <Stack.Screen
              name="Chat"
              component={ChatScreen}
              options={({ route }) => ({ title: route.params.username })}
            />
            <Stack.Screen
              name="EchangeDetail"
              component={EchangeDetailScreen}
              options={{ title: 'Echange' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: 'Inscription' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Navigation />
      <StatusBar style="auto" />
    </AuthProvider>
  );
}