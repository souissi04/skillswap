import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

export default function ProfilCard({ profil, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <Text style={styles.username}>@{profil.username}</Text>
        {profil.compatible ? (
          <View style={styles.badge}>
            <Ionicons name="swap-horizontal" size={14} color="#065f46" />
            <Text style={styles.badgeText}>Compatible</Text>
          </View>
        ) : null}
      </View>

      {profil.bio ? (
        <Text style={styles.bio} numberOfLines={2}>
          {profil.bio}
        </Text>
      ) : null}

      {profil.enseigne.length > 0 ? (
        <Text style={styles.line}>
          <Text style={styles.bold}>Enseigne : </Text>
          {profil.enseigne.join(', ')}
        </Text>
      ) : null}

      {profil.veutApprendre.length > 0 ? (
        <Text style={styles.line}>
          <Text style={styles.bold}>Veut apprendre : </Text>
          {profil.veutApprendre.join(', ')}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bg,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  username: { fontSize: 17, fontWeight: 'bold', color: colors.text },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    borderRadius: 12,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  badgeText: {
    color: '#065f46',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  bio: { color: colors.muted, marginTop: 6 },
  line: { color: colors.text, marginTop: 6 },
  bold: { fontWeight: '600' },
});