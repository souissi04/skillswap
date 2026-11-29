import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api, { getErrorMessage } from '../api';
import { colors } from '../theme';

function Bloc({ titre, items }) {
  if (items.length === 0) return null;
  return (
    <View style={styles.bloc}>
      <Text style={styles.blocTitre}>{titre}</Text>
      {items.map((it, i) => (
        <Text key={i} style={styles.item}>
          - {it}
        </Text>
      ))}
    </View>
  );
}

export default function ProfilUtilisateurScreen({ route, navigation }) {
  const { profil } = route.params;
  const [envoi, setEnvoi] = useState(false);

  function demanderEchange() {
    Alert.alert(
      'Demander un echange',
      `Envoyer une demande d'echange a @${profil.username} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Envoyer', onPress: envoyerDemande },
      ]
    );
  }

  async function envoyerDemande() {
    setEnvoi(true);
    try {
      const res = await api.post('/exchanges/', { receveur: profil.id });
      navigation.navigate('EchangeDetail', { id: res.data.id });
    } catch (err) {
      Alert.alert('Erreur', getErrorMessage(err));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.username}>@{profil.username}</Text>

      {profil.compatible ? (
        <View style={styles.badge}>
          <Ionicons name="swap-horizontal" size={16} color="#065f46" />
          <Text style={styles.badgeText}>
            Echange possible : vous vous apprenez mutuellement
          </Text>
        </View>
      ) : null}

      {profil.bio ? (
        <Text style={styles.bio}>{profil.bio}</Text>
      ) : (
        <Text style={styles.bioVide}>Pas de bio.</Text>
      )}

      <Bloc titre="Peut enseigner" items={profil.enseigne} />
      <Bloc titre="Veut apprendre" items={profil.veutApprendre} />

      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          navigation.navigate('Chat', {
            userId: profil.id,
            username: profil.username,
          })
        }
      >
        <Text style={styles.buttonText}>Contacter</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.button, styles.buttonOutline]}
        onPress={demanderEchange}
        disabled={envoi}
      >
        <Text style={[styles.buttonText, { color: colors.primary }]}>
          Demander un echange
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, backgroundColor: colors.bg, flexGrow: 1 },
  username: { fontSize: 26, fontWeight: 'bold', color: colors.primary },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    borderRadius: 10,
    padding: 10,
    marginTop: 12,
  },
  badgeText: { color: '#065f46', marginLeft: 6, flex: 1, fontWeight: '600' },
  bio: { fontSize: 16, color: colors.text, marginTop: 16 },
  bioVide: { color: colors.muted, fontStyle: 'italic', marginTop: 16 },
  bloc: { marginTop: 20 },
  blocTitre: { fontSize: 17, fontWeight: 'bold', color: colors.text, marginBottom: 6 },
  item: { fontSize: 16, color: colors.text, marginBottom: 2 },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonOutline: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.primary,
    marginTop: 10,
  },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
});