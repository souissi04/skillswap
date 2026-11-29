import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../AuthContext';
import api, { getErrorMessage } from '../api';
import { colors } from '../theme';
import { Chip, Segmented } from '../components/UI';
import { Etoiles, StatutBadge } from '../components/Badges';
import { formatDate } from '../dates';

const MODES = [
  { value: 'echanges', label: 'Echanges' },
  { value: 'avis', label: 'Avis recus' },
];
const FILTRES = [
  { value: 'tous', label: 'Tous' },
  { value: 'en_attente', label: 'En attente' },
  { value: 'accepte', label: 'Acceptes' },
  { value: 'termine', label: 'Termines' },
  { value: 'refuse', label: 'Refuses' },
];

export default function EchangesScreen({ navigation }) {
  const { user } = useAuth();
  const [mode, setMode] = useState('echanges');
  const [filtre, setFiltre] = useState('tous');
  const [echanges, setEchanges] = useState([]);
  const [avis, setAvis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function charger() {
    try {
      if (mode === 'echanges') {
        const params = filtre === 'tous' ? {} : { statut: filtre };
        const res = await api.get('/exchanges/', { params });
        setEchanges(res.data);
      } else {
        const res = await api.get('/evaluations/');
        setAvis(res.data);
      }
    } catch (err) {
      Alert.alert('Erreur', getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  // Recharge au changement de mode / filtre et quand l'onglet
  // redevient visible
  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      charger();
    }, [mode, filtre])
  );

  function renderEchange({ item }) {
    const jeSuisDemandeur = item.demandeur === user.id;
    const autre = jeSuisDemandeur
      ? item.receveur_username
      : item.demandeur_username;
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('EchangeDetail', { id: item.id })}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.titre}>@{autre}</Text>
          <Text style={styles.sub}>
            {jeSuisDemandeur ? 'Demande envoyee' : 'Demande recue'} -{' '}
            {formatDate(item.date)}
          </Text>
        </View>
        <StatutBadge statut={item.statut} />
      </TouchableOpacity>
    );
  }

  function renderAvis({ item }) {
    return (
      <View style={styles.avisCard}>
        <View style={styles.avisHeader}>
          <Text style={styles.titre}>@{item.evaluateur_username}</Text>
          <Etoiles note={item.note} />
        </View>
        {item.commentaire ? (
          <Text style={styles.commentaire}>{item.commentaire}</Text>
        ) : null}
      </View>
    );
  }

  const moyenne =
    avis.length > 0
      ? (avis.reduce((total, a) => total + a.note, 0) / avis.length).toFixed(1)
      : null;

  return (
    <View style={styles.container}>
      <Segmented options={MODES} value={mode} onChange={setMode} />

      {mode === 'echanges' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtres}
        >
          {FILTRES.map((f) => (
            <Chip
              key={f.value}
              label={f.label}
              actif={f.value === filtre}
              onPress={() => setFiltre(f.value)}
            />
          ))}
        </ScrollView>
      ) : null}

      {loading ? (
        <ActivityIndicator
          style={{ marginTop: 30 }}
          size="large"
          color={colors.primary}
        />
      ) : (
        <FlatList
          style={{ marginTop: 4 }}
          data={mode === 'echanges' ? echanges : avis}
          keyExtractor={(item) => String(item.id)}
          renderItem={mode === 'echanges' ? renderEchange : renderAvis}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                charger();
              }}
            />
          }
          ListHeaderComponent={
            mode === 'avis' && moyenne ? (
              <Text style={styles.moyenne}>
                Note moyenne : {moyenne} / 5 ({avis.length} avis)
              </Text>
            ) : null
          }
          ListEmptyComponent={
            <Text style={styles.empty}>
              {mode === 'echanges'
                ? 'Aucun echange. Cherchez un profil et touchez "Demander un echange".'
                : "Aucun avis recu pour l'instant."}
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 16 },
  filtres: { flexGrow: 0, marginTop: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  titre: { fontSize: 16, fontWeight: '600', color: colors.text },
  sub: { color: colors.muted, marginTop: 2 },
  avisCard: {
    backgroundColor: colors.bg,
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  avisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  commentaire: { color: colors.text, marginTop: 8 },
  moyenne: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginTop: 12,
    marginBottom: 12,
  },
  empty: {
    color: colors.muted,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 40,
    paddingHorizontal: 20,
  },
});