import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors } from '../theme';
import { OUTCOMES, type Outcome } from '../types';

type Props = {
  onSave: (shopName: string, outcome: Outcome, note: string) => Promise<void>;
  onCancel: () => void;
};

export function LogVisitScreen({ onSave, onCancel }: Props) {
  const [shopName, setShopName] = useState('');
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const canSave = shopName.trim() !== '' && outcome !== null && !saving;

  async function save() {
    if (!canSave || outcome === null) return;
    setSaving(true);
    await onSave(shopName, outcome, note);
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Pressable onPress={onCancel} accessibilityRole="button" hitSlop={12}>
          <Text style={styles.cancel}>Cancel</Text>
        </Pressable>
        <Text style={styles.title}>Log a visit</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Shop name</Text>
        <TextInput
          style={styles.input}
          value={shopName}
          onChangeText={setShopName}
          placeholder="e.g. Rehman General Store"
          placeholderTextColor={colors.muted}
          autoFocus
          accessibilityLabel="Shop name"
        />

        <Text style={styles.label}>Outcome</Text>
        <View style={styles.outcomes}>
          {OUTCOMES.map((option) => {
            const selected = option === outcome;
            return (
              <Pressable
                key={option}
                onPress={() => setOutcome(option)}
                style={[styles.chip, selected && styles.chipSelected]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Note (optional)</Text>
        <TextInput
          style={[styles.input, styles.noteInput]}
          value={note}
          onChangeText={setNote}
          placeholder="Anything worth remembering"
          placeholderTextColor={colors.muted}
          multiline
          accessibilityLabel="Note"
        />

        <Pressable
          onPress={save}
          disabled={!canSave}
          style={[styles.save, !canSave && styles.saveDisabled]}
          accessibilityRole="button"
        >
          <Text style={styles.saveText}>{saving ? 'Saving…' : 'Save visit'}</Text>
        </Pressable>
        <Text style={styles.hint}>
          Saved on this phone straight away. It syncs when there is signal.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  cancel: { fontSize: 16, color: colors.primary, width: 64 },
  spacer: { width: 64 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  form: { paddingHorizontal: 16, paddingBottom: 32 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginTop: 18,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  noteInput: { minHeight: 96, textAlignVertical: 'top' },
  outcomes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 15, color: colors.text },
  chipTextSelected: { color: colors.primaryText, fontWeight: '600' },
  save: {
    marginTop: 28,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveDisabled: { opacity: 0.4 },
  saveText: { color: colors.primaryText, fontSize: 17, fontWeight: '600' },
  hint: { textAlign: 'center', color: colors.muted, fontSize: 13, marginTop: 12 },
});
