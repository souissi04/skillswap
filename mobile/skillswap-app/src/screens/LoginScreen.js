import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useAuth } from '../AuthContext';
import { getErrorMessage } from '../api';
import { formStyles as s } from '../theme';

export default function LoginScreen({ navigation }) {
  const { signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!username.trim() || !password) {
      Alert.alert('Erreur', 'Remplissez tous les champs.');
      return;
    }
    setLoading(true);
    try {
      await signIn(username.trim(), password);
    } catch (err) {
      Alert.alert('Connexion impossible', getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={s.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={s.title}>SkillSwap</Text>
      <Text style={s.subtitle}>Echange de competences</Text>

      <TextInput
        style={s.input}
        placeholder="Nom d'utilisateur"
        autoCapitalize="none"
        autoCorrect={false}
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={s.input}
        placeholder="Mot de passe"
        secureTextEntry
        autoCapitalize="none"
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity
        style={s.button}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={s.buttonText}>Se connecter</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={s.link}>Pas de compte ? S'inscrire</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}