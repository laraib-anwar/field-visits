import { FlatList, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { colors } from '../theme';
import type { Visit } from '../types';
import { todaysVisits } from '../visits';

type Props = {
  visits: Visit[];
  syncing: boolean;
  online: boolean;
  onToggleOnline: () => void;
  onRetry: () => void;
  onAdd: () => void;
};

export function VisitListScreen({
  visits,
  syncing,
  online,
  onToggleOnline,
  onRetry,
  onAdd,
}: Props) {
  const today = todaysVisits(visits, Date.now());
  const waiting = visits.filter((v) => v.syncStatus === 'pending').length;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Today's visits</Text>
          <Text style={styles.subtitle}>
            {today.length} logged ·{' '}
            {waiting === 0 ? 'all synced' : `${waiting} waiting to sync`}
          </Text>
        </View>
        <View style={styles.signal}>
          <Text style={styles.signalLabel}>{online ? 'Signal on' : 'No signal'}</Text>
          <Switch
            value={online}
            onValueChange={onToggleOnline}
            accessibilityLabel="Simulated network signal"
          />
        </View>
      </View>

      {waiting > 0 && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            {syncing
              ? 'Syncing…'
              : online
                ? 'Some visits have not synced yet. They are saved on this phone and will retry on their own.'
                : 'No signal. Visits are saved on this phone and will sync when signal returns.'}
          </Text>
          <Pressable
            onPress={onRetry}
            disabled={syncing}
            style={[styles.retry, syncing && styles.disabled]}
            accessibilityRole="button"
          >
            <Text style={styles.retryText}>Retry now</Text>
          </Pressable>
        </View>
      )}

      <FlatList
        data={today}
        keyExtractor={(v) => v.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No visits logged today. Tap "Log a visit" to add one.</Text>
        }
        renderItem={({ item }) => <VisitRow visit={item} />}
      />

      <Pressable style={styles.add} onPress={onAdd} accessibilityRole="button">
        <Text style={styles.addText}>Log a visit</Text>
      </Pressable>
    </View>
  );
}

function VisitRow({ visit }: { visit: Visit }) {
  const synced = visit.syncStatus === 'synced';
  const time = new Date(visit.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Text style={styles.shop} numberOfLines={1}>
          {visit.shopName}
        </Text>
        <View style={[styles.badge, synced ? styles.badgeSynced : styles.badgePending]}>
          <Text style={[styles.badgeText, { color: synced ? colors.synced : colors.pending }]}>
            {synced ? 'Synced' : 'Not synced'}
          </Text>
        </View>
      </View>
      <Text style={styles.meta}>
        {time} · {visit.outcome}
      </Text>
      {visit.note !== '' && <Text style={styles.note}>{visit.note}</Text>}
      {!synced && visit.attempts > 0 && (
        <Text style={styles.error}>
          {visit.lastError} · tried {visit.attempts}×, will retry
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 14, color: colors.muted, marginTop: 2 },
  signal: { alignItems: 'flex-end', gap: 4 },
  signalLabel: { fontSize: 12, color: colors.muted },
  banner: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: colors.pendingBg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bannerText: { flex: 1, fontSize: 13, color: colors.pending },
  retry: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.pending,
  },
  retryText: { fontSize: 13, fontWeight: '600', color: colors.pending },
  disabled: { opacity: 0.4 },
  list: { paddingHorizontal: 16, paddingBottom: 96, gap: 10 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 48, fontSize: 15 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  shop: { flex: 1, fontSize: 17, fontWeight: '600', color: colors.text },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeSynced: { backgroundColor: colors.syncedBg },
  badgePending: { backgroundColor: colors.pendingBg },
  badgeText: { fontSize: 12, fontWeight: '600' },
  meta: { fontSize: 14, color: colors.muted, marginTop: 4 },
  note: { fontSize: 15, color: colors.text, marginTop: 8 },
  error: { fontSize: 12, color: colors.danger, marginTop: 8 },
  add: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 20,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  addText: { color: colors.primaryText, fontSize: 17, fontWeight: '600' },
});
