import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const STATUTS = {
  en_attente: { label: 'En attente', bg: '#fef3c7', fg: '#92400e' },
  accepte: { label: 'Accepte', bg: '#dbeafe', fg: '#1e40af' },
  refuse: { label: 'Refuse', bg: '#fee2e2', fg: '#991b1b' },
  termine: { label: 'Termine', bg: '#d1fae5', fg: '#065f46' },
};

export function StatutBadge({ statut }) {
  const s = STATUTS[statut] || { label: statut, bg: '#e5e7eb', fg: '#374151' };
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.badgeText, { color: s.fg }]}>{s.label}</Text>
    </View>
  );
}

export function Etoiles({ note, size = 18, onChange }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const icone = (
          <Ionicons
            name={n <= note ? 'star' : 'star-outline'}
            size={size}
            color="#f59e0b"
          />
        );
        if (!onChange) {
          return (
            <View key={n} style={{ marginRight: 2 }}>
              {icone}
            </View>
          );
        }
        return (
          <TouchableOpacity
            key={n}
            style={{ marginRight: 8 }}
            onPress={() => onChange(n)}
          >
            {icone}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 12, paddingVertical: 4, paddingHorizontal: 10 },
  badgeText: { fontSize: 12, fontWeight: '600' },
});