import { useCallback, useState } from 'react';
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
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../AuthContext';
import api, { getErrorMessage } from '../api';
import { colors, formStyles as s } from '../theme';
import { Etoiles, StatutBadge } from '../components/Badges';
import { formatDate } from '../dates';

export default function EchangeDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { user } = useAuth();
  const [echange, setEchange] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(0);
  const [commentaire, setCommentaire] = useState('');
  const [avisEnvoye, setAvisEnvoye] = useState(false);

  async function charger() {
    try {
      const res = await api.get(`/exchanges/${id}/`);
      setEchange(res.data);
    } catch (err) {
      Alert.alert('Erreur', getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      charger();
    }, [id])
  );

  async function action(nom) {
    setBusy(true);
    try {
      const res = await api.post(`/exchanges/${id}/${nom}/`);
      setEchange(res.data);
    } catch (err) {
      Alert.alert('Erreur', getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function confirmer(titre, message, nom) {
    Alert.alert(titre, message, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Confirmer', onPress: () => action(nom) },
    ]);
  }

  async function envoyerAvis() {
    if (note < 1) {
      Alert.alert('Evaluation', 'Choisissez une note de 1 a 5 etoiles.');
      return;
    }
    setBusy(true);
    try {
      await api.post('/evaluations/', {
        echange: id,
        note,
        commentaire: commentaire.trim(),
      });
      setAvisEnvoye(true);
    } catch (err) {
      const message = getErrorMessage(err);
      // Le backend refuse une 2e evaluation du meme echange
      if (message.includes('deja evalue')) {
        setAvisEnvoye(true);
      } else {
        Alert.alert('Erreur', message);
      }
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!echange) {
    return <Text style={styles.info}>Echange introuvable.</Text>;
  }

  const jeSuisDemandeur = echange.demandeur === user.id;
  const autre = jeSuisDemandeur
    ? { id: echange.receveur, username: echange.receveur_username }
    : { id: echange.demandeur, username: echange.demandeur_username };
  const dejaEvalue = avisEnvoye || echange.deja_evalue;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.titre}>Echange avec @{autre.username}</Text>
      <View style={styles.ligne}>
        <StatutBadge statut={echange.statut} />
        <Text style={styles.date}>{formatDate(echange.date)}</Text>
      </View>
      <Text style={styles.role}>
        {jeSuisDemandeur
          ? 'Vous avez envoye la demande.'
          : 'Vous avez recu la demande.'}
      </Text>

      {echange.statut === 'en_attente' && !jeSuisDemandeur ? (
        <View>
          <Text style={styles.info}>
            @{autre.username} vous propose un echange de competences.
          </Text>
          <TouchableOpacity
            style={s.button}
            onPress={() => action('accepter')}
            disabled={busy}
          >
            <Text style={s.buttonText}>Accepter</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.boutonRouge}
            onPress={() =>
              confirmer('Refuser', 'Refuser cette demande ?', 'refuser')
            }
            disabled={busy}
          >
            <Text style={styles.boutonRougeTexte}>Refuser</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {echange.statut === 'en_attente' && jeSuisDemandeur ? (
        <Text style={styles.info}>
          En attente de la reponse de @{autre.username}.
        </Text>
      ) : null}

      {echange.statut === 'accepte' ? (
        <View>
          <Text style={styles.info}>
            Echange accepte. Quand il est realise, marquez-le comme
            termine pour pouvoir l'evaluer.
          </Text>
          <TouchableOpacity
            style={s.button}
            onPress={() =>
              confirmer(
                'Terminer',
                "Marquer cet echange comme termine ?",
                'terminer'
              )
            }
            disabled={busy}
          >
            <Text style={s.buttonText}>Marquer comme termine</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {echange.statut === 'refuse' ? (
        <Text style={styles.info}>Cet echange a ete refuse.</Text>
      ) : null}

      {echange.statut === 'termine' ? (
        <View style={styles.avisBloc}>
          <Text style={styles.sousTitre}>
            Evaluer @{autre.username}
          </Text>
            {dejaEvalue ? (
            <Text style={styles.merci}>
              Merci ! Votre avis est enregistre.
            </Text>
          ) : (
            <View>
              <Etoiles note={note} size={34} onChange={setNote} />
              <TextInput
                style={[s.input, styles.commentaire]}
                placeholder="Commentaire (facultatif)"
                multiline
                value={commentaire}
                onChangeText={setCommentaire}
              />
              <TouchableOpacity
                style={s.button}
                onPress={envoyerAvis}
                disabled={busy}
              >
                {busy ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={s.buttonText}>Envoyer mon avis</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      ) : null}

      <TouchableOpacity
        style={styles.boutonContour}
        onPress={() =>
          navigation.navigate('Chat', {
            userId: autre.id,
            username: autre.username,
          })
        }
      >
        <Text style={styles.boutonContourTexte}>
          Ecrire a @{autre.username}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, backgroundColor: colors.bg, flexGrow: 1 },
  titre: { fontSize: 24, fontWeight: 'bold', color: colors.primary },
  ligne: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  date: { color: colors.muted, marginLeft: 10 },
  role: { color: colors.muted, marginTop: 8 },
  info: { fontSize: 16, color: colors.text, marginTop: 20, marginBottom: 8 },
  boutonRouge: {
    borderWidth: 1,
    borderColor: '#dc2626',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  boutonRougeTexte: { color: '#dc2626', fontSize: 16, fontWeight: '600' },
  boutonContour: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 28,
  },
  boutonContourTexte: { color: colors.primary, fontSize: 16, fontWeight: '600' },
  avisBloc: { marginTop: 24 },
  sousTitre: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  commentaire: { minHeight: 80, textAlignVertical: 'top', marginTop: 16 },
  merci: { fontSize: 16, color: '#065f46', fontWeight: '600' },
});