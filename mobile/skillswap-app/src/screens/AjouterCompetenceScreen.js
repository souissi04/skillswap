import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import api, { getErrorMessage } from '../api';
import { colors, formStyles as s } from '../theme';
import { Chip, Segmented } from '../components/UI';

const TYPES = [
  { value: 'enseigner', label: 'Enseigner' },
  { value: 'apprendre', label: 'Apprendre' },
];
const NIVEAUX = [
  { value: 'debutant', label: 'Debutant' },
  { value: 'intermediaire', label: 'Intermediaire' },
  { value: 'avance', label: 'Avance' },
];

export default function AjouterCompetenceScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [competences, setCompetences] = useState([]);
  const [categorieId, setCategorieId] = useState(null);
  const [competenceId, setCompetenceId] = useState(null);
  const [nouvelle, setNouvelle] = useState('');
  const [type, setType] = useState('enseigner');
  const [niveau, setNiveau] = useState('debutant');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function charger() {
      try {
        const [cats, comps] = await Promise.all([
          api.get('/categories/'),
          api.get('/skills/'),
        ]);
        setCategories(cats.data);
        setCompetences(comps.data);
        if (cats.data.length > 0) {
          setCategorieId(cats.data[0].id);
        }
      } catch (err) {
        Alert.alert('Erreur', getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    charger();
  }, []);

  const competencesDeLaCategorie = competences.filter(
    (c) => c.categorie === categorieId
  );

  async function creerCompetence() {
    const nom = nouvelle.trim();
    if (!nom || !categorieId) return;

    // Evite les doublons : si elle existe deja, on la selectionne
    const existante = competencesDeLaCategorie.find(
      (c) => c.nom.toLowerCase() === nom.toLowerCase()
    );
    if (existante) {
      setCompetenceId(existante.id);
      setNouvelle('');
      return;
    }

    try {
      const res = await api.post('/skills/', {
        nom,
        categorie: categorieId,
      });
      setCompetences((prev) => [...prev, res.data]);
      setCompetenceId(res.data.id);
      setNouvelle('');
    } catch (err) {
      Alert.alert('Erreur', getErrorMessage(err));
    }
  }

  async function ajouter() {
    if (!competenceId) {
      Alert.alert('Erreur', 'Choisissez une competence.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/my-skills/', {
        competence: competenceId,
        type,
        niveau,
      });
      navigation.goBack();
    } catch (err) {
      if (err.response && err.response.status === 400) {
        Alert.alert(
          'Deja ajoutee',
          'Vous avez deja cette competence avec ce type.'
        );
      } else {
        Alert.alert('Erreur', getErrorMessage(err));
      }
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.label}>Je veux...</Text>
      <Segmented options={TYPES} value={type} onChange={setType} />

      <Text style={styles.label}>Niveau</Text>
      <Segmented options={NIVEAUX} value={niveau} onChange={setNiveau} />

      <Text style={styles.label}>Categorie</Text>
      <View style={styles.chips}>
        {categories.map((c) => (
          <Chip
            key={c.id}
            label={c.nom}
            actif={c.id === categorieId}
            onPress={() => {
              setCategorieId(c.id);
              setCompetenceId(null);
            }}
          />
        ))}
      </View>

      <Text style={styles.label}>Competence</Text>
      <View style={styles.chips}>
        {competencesDeLaCategorie.length === 0 ? (
          <Text style={styles.hint}>
            Aucune competence dans cette categorie. Creez-la ci-dessous.
          </Text>
        ) : (
          competencesDeLaCategorie.map((c) => (
            <Chip
              key={c.id}
              label={c.nom}
              actif={c.id === competenceId}
              onPress={() => setCompetenceId(c.id)}
            />
          ))
        )}
      </View>

      <Text style={styles.label}>Nouvelle competence dans cette categorie</Text>
      <View style={styles.row}>
        <TextInput
          style={[s.input, { flex: 1, marginBottom: 0 }]}
          placeholder="Ex : Guitare"
          value={nouvelle}
          onChangeText={setNouvelle}
        />
        <TouchableOpacity style={styles.createButton} onPress={creerCompetence}>
          <Text style={styles.createText}>Creer</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[s.button, { marginTop: 28 }]}
        onPress={ajouter}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={s.buttonText}>Ajouter a mon profil</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: colors.bg, flexGrow: 1 },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginTop: 20,
    marginBottom: 8,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  hint: { color: colors.muted, fontStyle: 'italic' },
  row: { flexDirection: 'row', alignItems: 'center' },
  createButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginLeft: 8,
  },
  createText: { color: '#ffffff', fontWeight: '600' },
});