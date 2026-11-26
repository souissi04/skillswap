import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import api, { getErrorMessage } from '../api';
import { colors } from '../theme';

const NIVEAUX = {
  debutant: 'Debutant',
  intermediaire: 'Intermediaire',
  avance: 'Avance',
};

export default function MesCompetencesScreen({ navigation }) {
  const [competences, setCompetences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function charger() {
    try {
      const res = await api.get('/my-skills/');
      setCompetences(res.data);
    } catch (err) {
      Alert.alert('Erreur', getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  // Recharge la liste chaque fois que l'ecran redevient visible
  useFocusEffect(
    useCallback(() => {
      charger();
    }, [])
  );

  function confirmerSuppression(item) {
    Alert.alert(
      'Supprimer',
      `Retirer "${item.competence_nom}" de votre profil ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/my-skills/${item.id}/`);
              setCompetences((prev) =>
                prev.filter((c) => c.id !== item.id)
              );
            } catch (err) {
              Alert.alert('Erreur', getErrorMessage(err));
            }
          },
        },
      ]
    );
  }

  const sections = [
    {
      title: 'Je peux enseigner',
      data: competences.filter((c) => c.type === 'enseigner'),
    },
    {
      title: 'Je veux apprendre',
      data: competences.filter((c) => c.type === 'apprendre'),
    },
  ];

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AjouterCompetence')}
      >
        <Ionicons name="add" size={22} color="#ffffff" />
        <Text style={styles.addText}>Ajouter une competence</Text>
      </TouchableOpacity>

      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              charger();
            }}
          />
        }
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionTitle}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{item.competence_nom}</Text>
              <Text style={styles.cardSub}>
                {item.categorie_nom} - {NIVEAUX[item.niveau]}
              </Text>
            </View>
            <TouchableOpacity onPress={() => confirmerSuppression(item)}>
              <Ionicons name="trash-outline" size={22} color="#dc2626" />
            </TouchableOpacity>
          </View>
        )}
        renderSectionFooter={({ section }) =>
          section.data.length === 0 ? (
            <Text style={styles.empty}>Aucune competence</Text>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 16 },
  center: { flex: 1, justifyContent: 'center' },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
  },
  addText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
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
  cardTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  cardSub: { fontSize: 14, color: colors.muted, marginTop: 2 },
  empty: { color: colors.muted, fontStyle: 'italic', marginBottom: 8 },
});