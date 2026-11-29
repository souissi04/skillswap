import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../AuthContext';
import api, { getErrorMessage } from '../api';
import { colors } from '../theme';
import { formatHeure } from '../dates';

export default function ChatScreen({ route }) {
  const { userId } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [texte, setTexte] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  async function charger(silencieux) {
    try {
      const res = await api.get('/messages/', { params: { avec: userId } });
      // Ne change l'etat que s'il y a du nouveau
      setMessages((prev) => {
        const dernierPrev = prev[prev.length - 1];
        const dernierNouveau = res.data[res.data.length - 1];
        if (
          prev.length === res.data.length &&
          dernierPrev?.id === dernierNouveau?.id
        ) {
          return prev;
        }
        return res.data;
      });
    } catch (err) {
      if (!silencieux) {
        Alert.alert('Erreur', getErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  }

  // Charge a l'ouverture, puis toutes les 4 secondes.
  // Le timer s'arrete quand on quitte l'ecran.
  useFocusEffect(
    useCallback(() => {
      charger(false);
      const timer = setInterval(() => charger(true), 4000);
      return () => clearInterval(timer);
    }, [userId])
  );

  async function envoyer() {
    const contenu = texte.trim();
    if (!contenu || sending) return;
    setSending(true);
    try {
      const res = await api.post('/messages/', {
        destinataire: userId,
        contenu,
      });
      setMessages((prev) => [...prev, res.data]);
      setTexte('');
    } catch (err) {
      Alert.alert('Erreur', getErrorMessage(err));
    } finally {
      setSending(false);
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.liste}
        onContentSizeChange={() =>
          listRef.current?.scrollToEnd({ animated: false })
        }
        renderItem={({ item }) => {
          const moi = item.expediteur === user.id;
          return (
            <View style={[styles.bulle, moi ? styles.moi : styles.autre]}>
              <Text style={moi ? styles.texteMoi : styles.texteAutre}>
                {item.contenu}
              </Text>
              <Text style={moi ? styles.heureMoi : styles.heureAutre}>
                {formatHeure(item.date_envoi)}
              </Text>
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.empty}>Aucun message. Ecrivez le premier !</Text>
        }
      />

      <View style={styles.barre}>
        <TextInput
          style={styles.input}
          placeholder="Votre message..."
          value={texte}
          onChangeText={setTexte}
          multiline
        />
        <TouchableOpacity
          style={styles.envoyer}
          onPress={envoyer}
          disabled={sending}
        >
          {sending ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Ionicons name="send" size={20} color="#ffffff" />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  liste: { padding: 12, flexGrow: 1 },
  bulle: {
    maxWidth: '78%',
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  moi: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  autre: {
    alignSelf: 'flex-start',
    backgroundColor: '#e5e7eb',
    borderBottomLeftRadius: 4,
  },
  texteMoi: { color: '#ffffff', fontSize: 16 },
  texteAutre: { color: colors.text, fontSize: 16 },
  heureMoi: { color: '#c7d2fe', fontSize: 11, alignSelf: 'flex-end', marginTop: 2 },
  heureAutre: { color: colors.muted, fontSize: 11, alignSelf: 'flex-end', marginTop: 2 },
  empty: {
    color: colors.muted,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 40,
  },
  barre: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 10,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  input: {
    flex: 1,
    maxHeight: 110,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.text,
  },
  envoyer: {
    backgroundColor: colors.primary,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
});