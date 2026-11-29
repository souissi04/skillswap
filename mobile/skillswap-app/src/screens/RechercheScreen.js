import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import api, { getErrorMessage } from '../api';
import { colors } from '../theme';
import { Segmented } from '../components/UI';
import ProfilCard from '../components/ProfilCard';

const MODES = [
  { value: 'recherche', label: 'Recherche' },
  { value: 'suggestions', label: 'Suggestions' },
];
const NIVEAUX = {
  debutant: 'Debutant',
  intermediaire: 'Intermediaire',
  avance: 'Avance',
};

// Format de /search/
function depuisRecherche(r) {
  return {
    id: r.id,
    username: r.username,
    bio: r.bio,
    compatible: r.compatible,
    enseigne: r.competences_enseignees.map(
      (c) => `${c.competence} (${NIVEAUX[c.niveau]})`
    ),
    veutApprendre: [],
  };
}

// Format de /matches/ (toujours compatibles)
function depuisMatch(m) {
  return {
    id: m.id,
    username: m.username,
    bio: m.bio,
    compatible: true,
    enseigne: m.ils_enseignent,
    veutApprendre: m.ils_veulent_apprendre,
  };
}

export default function RechercheScreen({ navigation }) {
  const [mode, setMode] = useState('recherche');
  const [q, setQ] = useState('');
  const [resultats, setResultats] = useState([]);
  const [dejaCherche, setDejaCherche] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  async function chercher() {
    const mot = q.trim();
    if (!mot) {
      Alert.alert('Recherche', 'Ecrivez un mot-cle (ex : python).');
      return;
    }
    Keyboard.dismiss();
    setLoading(true);
    try {
      const res = await api.get('/search/', { params: { q: mot } });
      setResultats(res.data.map(depuisRecherche));
      setDejaCherche(true);
    } catch (err) {
      Alert.alert('Erreur', getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function chargerSuggestions() {
    setLoading(true);
    try {
      const res = await api.get('/matches/');
      setSuggestions(res.data.map(depuisMatch));
    } catch (err) {
      Alert.alert('Erreur', getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  // Recharge les suggestions quand on ouvre le mode "Suggestions"
  // ou quand on revient sur l'onglet
  useFocusEffect(
    useCallback(() => {
      if (mode === 'suggestions') {
        chargerSuggestions();
      }
    }, [mode])
  );

  function ouvrirProfil(profil) {
    navigation.navigate('ProfilUtilisateur', { profil });
  }

  const donnees = mode === 'recherche' ? resultats : suggestions;

  let messageVide = null;
  if (!loading) {
    if (mode === 'recherche' && !dejaCherche) {
      messageVide = 'Cherchez une competence (ex : Python, Photoshop, Musique).';
    } else if (donnees.length === 0) {
      messageVide =
        mode === 'recherche'
          ? 'Aucun resultat.'
          : "Aucune suggestion. Ajoutez des competences a enseigner ET a apprendre dans l'onglet \"Mes competences\".";
    }
  }

  return (
    <View style={styles.container}>
      <Segmented options={MODES} value={mode} onChange={setMode} />

      {mode === 'recherche' ? (
        <View style={styles.searchRow}>
          <TextInput
            style={styles.input}
            placeholder="Ex : python"
            autoCapitalize="none"
            autoCorrect={false}
            value={q}
            onChangeText={setQ}
            onSubmitEditing={chercher}
            returnKeyType="search"
          />
          <TouchableOpacity style={styles.searchButton} onPress={chercher}>
            <Ionicons name="search" size={22} color="#ffffff" />
          </TouchableOpacity>
        </View>
      ) : null}

      {loading ? (
        <ActivityIndicator
          style={{ marginTop: 30 }}
          size="large"
          color={colors.primary}
        />
      ) : (
        <FlatList
          style={{ marginTop: 12 }}
          data={donnees}
          keyExtractor={(item) => String(item.id)}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <ProfilCard profil={item} onPress={() => ouvrirProfil(item)} />
          )}
          ListEmptyComponent={
            messageVide ? <Text style={styles.empty}>{messageVide}</Text> : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 16 },
  searchRow: { flexDirection: 'row', marginTop: 12 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: colors.bg,
    color: colors.text,
  },
  searchButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginLeft: 8,
  },
  empty: {
    color: colors.muted,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 30,
    paddingHorizontal: 20,
  },
});