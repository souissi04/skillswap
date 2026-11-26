import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useAuth } from '../AuthContext';
import api, { getErrorMessage } from '../api';
import { colors, formStyles as s } from '../theme';

export default function ProfileScreen() {
  const { user, setUser, signOut } = useAuth();
  const [firstName, setFirstName] = useState(user.first_name || '');
  const [lastName, setLastName] = useState(user.last_name || '');
  const [email, setEmail] = useState(user.email || '');
  const [bio, setBio] = useState(user.bio || '');
  const [saving, setSaving] = useState(false);

  async function enregistrer() {
    setSaving(true);
    try {
      const res = await api.patch('/profile/', {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        bio: bio.trim(),
      });
      setUser(res.data);
      Alert.alert('Profil mis a jour', 'Vos informations ont ete enregistrees.');
    } catch (err) {
      Alert.alert('Erreur', getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.username}>@{user.username}</Text>

      <Text style={styles.label}>Prenom</Text>
      <TextInput
        style={s.input}
        value={firstName}
        onChangeText={setFirstName}
        placeholder="Prenom"
      />

      <Text style={styles.label}>Nom</Text>
      <TextInput
        style={s.input}
        value={lastName}
        onChangeText={setLastName}
        placeholder="Nom"
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={s.input}
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Text style={styles.label}>Bio</Text>
      <TextInput
        style={[s.input, styles.bioInput]}
        value={bio}
        onChangeText={setBio}
        placeholder="Parlez de vous, de vos competences..."
        multiline
      />

      <TouchableOpacity
        style={s.button}
        onPress={enregistrer}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={s.buttonText}>Enregistrer</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.logout} onPress={signOut}>
        <Text style={styles.logoutText}>Se deconnecter</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, backgroundColor: colors.bg, flexGrow: 1 },
  username: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 20,
  },
  label: { fontSize: 14, color: colors.muted, marginBottom: 6 },
  bioInput: { minHeight: 90, textAlignVertical: 'top' },
  logout: { alignItems: 'center', marginTop: 24 },
  logoutText: { color: '#dc2626', fontSize: 16, fontWeight: '600' },
});