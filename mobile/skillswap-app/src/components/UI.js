import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../theme';

export function Segmented({ options, value, onChange }) {
  return (
    <View style={styles.segmented}>
      {options.map((opt) => {
        const actif = opt.value === value;
        return (
          <TouchableOpacity
            key={opt.value}
            style={[styles.segment, actif && styles.segmentActif]}
            onPress={() => onChange(opt.value)}
          >
            <Text
              style={[styles.segmentText, actif && styles.segmentTextActif]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function Chip({ label, actif, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, actif && styles.chipActif]}
      onPress={onPress}
    >
      <Text style={[styles.chipText, actif && styles.chipTextActif]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  segmented: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: colors.bg,
  },
  segmentActif: { backgroundColor: colors.primary },
  segmentText: { color: colors.primary, fontWeight: '600' },
  segmentTextActif: { color: '#ffffff' },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: colors.bg,
  },
  chipActif: {
    backgroundColor: '#eef2ff',
    borderColor: colors.primary,
  },
  chipText: { color: colors.text },
  chipTextActif: { color: colors.primary, fontWeight: '600' },
});