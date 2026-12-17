import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { LogVisitScreen } from './src/screens/LogVisitScreen';
import { VisitListScreen } from './src/screens/VisitListScreen';
import { colors } from './src/theme';
import { useVisits } from './src/useVisits';

type Screen = 'list' | 'log';

export default function App() {
  const [screen, setScreen] = useState<Screen>('list');
  const { visits, loaded, syncing, online, addVisit, toggleOnline, retryNow } = useVisits();

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <View style={styles.phone}>
        {!loaded ? (
          <ActivityIndicator style={styles.loading} color={colors.primary} />
        ) : screen === 'list' ? (
          <VisitListScreen
            visits={visits}
            syncing={syncing}
            online={online}
            onToggleOnline={toggleOnline}
            onRetry={retryNow}
            onAdd={() => setScreen('log')}
          />
        ) : (
          <LogVisitScreen
            onCancel={() => setScreen('list')}
            onSave={async (shopName, outcome, note) => {
              await addVisit(shopName, outcome, note);
              setScreen('list');
            }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    paddingTop: Platform.OS === 'web' ? 0 : 52,
  },
  // On the web the app is shown at phone width so it reads like the real thing.
  phone: { flex: 1, width: '100%', maxWidth: 480 },
  loading: { marginTop: 80 },
});
