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

export default function RegisterScreen({ navigation }) {
  const { signUp } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!username.trim() || !password) {
      Alert.alert('Erreur', "Le nom d'utilisateur et le mot de passe sont obligatoires.");
      return;
    }
    if (password.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caracteres.');
      return;
    }
    setLoading(true);
    try {
      await signUp({
        username: username.trim(),
        email: email.trim(),
        password,
        bio: bio.trim(),
      });
    } catch (err) {
      Alert.alert('Inscription impossible', getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={s.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={s.title}>Creer un compte</Text>
      <Text style={s.subtitle}>Rejoignez SkillSwap</Text>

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
        placeholder="Email (facultatif)"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={s.input}
        placeholder="Mot de passe (6 caracteres minimum)"
        secureTextEntry
        autoCapitalize="none"
        value={password}
        onChangeText={setPassword}
      />
      <TextInput
        style={s.input}
        placeholder="Bio (facultatif)"
        multiline
        value={bio}
        onChangeText={setBio}
      />

      <TouchableOpacity
        style={s.button}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={s.buttonText}>S'inscrire</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={s.link}>Deja un compte ? Se connecter</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}