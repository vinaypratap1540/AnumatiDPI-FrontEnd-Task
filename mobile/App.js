import { useReducer, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { CONNECTION, RESOURCES, createInitialState } from './src/mockData';
import { connectionReducer, otherRole, readyToSave } from './src/connectionReducer';

// Consent Artefact review screen.

const C = {
  bg: '#f3f5f9', surface: '#fff', ink: '#14213d', muted: '#5b6579', line: '#dde2ec',
  brand: '#1d4ed8', brandSoft: '#eaf0ff', green: '#146c43', greenSoft: '#def5e8',
  amber: '#8a5300', amberSoft: '#fff0cc', red: '#b42318', redSoft: '#fde5e3',
};

const BADGES = {
  established: ['● Established', C.green, C.greenSoft],
  revoked: ['⊘ Revoked', C.red, C.redSoft],
  pending: ['◷ Pending', C.amber, C.amberSoft],
  approved: ['✓ Approved', C.green, C.greenSoft],
  rejected: ['✕ Rejected', C.red, C.redSoft],
};

function Badge({ status }) {
  const [label, color, backgroundColor] = BADGES[status];
  return <Text style={[s.badge, { color, backgroundColor }]}>{label}</Text>;
}

function Button({ label, onPress, disabled, selected, color = C.brand, solid, style }) {
  const filled = solid || selected;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, selected: !!selected }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        { borderColor: color, backgroundColor: filled ? color : C.surface },
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.7 },
        style,
      ]}
    >
      <Text style={[s.buttonText, { color: filled ? '#fff' : color }]}>{label}</Text>
    </Pressable>
  );
}

function Sheet({ visible, title, onClose, children }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <SafeAreaView edges={['bottom']} style={s.sheet}>
          <ScrollView contentContainerStyle={s.sheetBody}>
            <Text style={s.title}>{title}</Text>
            {children}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function ReviewScreen() {
  const [state, dispatch] = useReducer(connectionReducer, undefined, createInitialState);
  const [role, setRole] = useState('guest');
  const [viewId, setViewId] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState('');

  const revoked = state.status === 'revoked';
  const sharer = otherRole(role); // I review what the other party shares.
  const me = CONNECTION.parties[role];
  const them = CONNECTION.parties[sharer];
  const items = state.obligations.filter((o) => o.sharer === sharer);
  const pending = readyToSave(state, role).length;
  const viewed = state.obligations.find((o) => o.id === viewId);
  const resourceName = (o) =>
    RESOURCES[o.sharer].find((r) => r.id === o.submitted?.resourceId)?.name ?? 'Not submitted yet';

  const save = () => {
    dispatch({ type: 'SAVE_DECISIONS', role });
    setNotice(`Saved ${pending} decision${pending === 1 ? '' : 's'}.`);
  };

  const revoke = () => {
    dispatch({ type: 'REVOKE', role, at: new Date().toDateString() });
    setConfirming(false);
    setNotice('');
  };

  return (
    <SafeAreaView style={s.screen}>
      <StatusBar style="light" />
      <View style={s.header}>
        <View style={s.flex}>
          <Text style={s.brand}>AnumatiDPI</Text>
          <Text style={s.headerSub}>Signed in as {me.name}</Text>
        </View>
        <View style={s.switch}>
          {['host', 'guest'].map((r) => (
            <Pressable
              key={r}
              accessibilityRole="button"
              accessibilityState={{ selected: role === r }}
              onPress={() => {
                setRole(r);
                setNotice('');
              }}
              style={[s.switchItem, role === r && s.switchOn]}
            >
              <Text style={{ color: role === r ? C.ink : '#fff', fontWeight: '600' }}>
                {r === 'host' ? 'Host' : 'Guest'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <ScrollView style={s.body} contentContainerStyle={s.content}>
        <View style={s.card}>
          <Text style={s.title}>{CONNECTION.name}</Text>
          <Badge status={state.status} />
          <Text style={s.muted}>
            Guest: {CONNECTION.parties.guest.name} → Host: {CONNECTION.parties.host.name}
          </Text>
          <Button
            label={revoked ? 'Connection revoked' : 'Revoke connection'}
            color={C.red}
            disabled={revoked}
            onPress={() => setConfirming(true)}
          />
        </View>

        {revoked && <Text style={s.banner}>This connection is revoked. All actions are disabled.</Text>}

        <Text style={s.title}>Consent artefacts from {them.name}</Text>

        {items.map((o) => {
          const choice = o.draftDecision ?? o.decision;
          const locked = revoked || !o.submitted;
          const choose = (decision) => {
            setNotice('');
            dispatch({ type: 'CHOOSE_DECISION', role, id: o.id, decision });
          };
          return (
            <View key={o.id} style={s.card}>
              <View style={s.row}>
                <Text style={[s.cardTitle, s.flex]}>{o.name}</Text>
                <Badge status={o.decision} />
              </View>
              <Text style={s.text}>{o.purpose}</Text>
              <Text style={s.muted}>Data element: {resourceName(o)}</Text>
              <Button label="View consent artefact" disabled={revoked} onPress={() => setViewId(o.id)} />
              <View style={s.row}>
                <Button
                  label="Approve" color={C.green} style={s.flex} disabled={locked}
                  selected={choice === 'approved'} onPress={() => choose('approved')}
                />
                <Button
                  label="Reject" color={C.red} style={s.flex} disabled={locked}
                  selected={choice === 'rejected'} onPress={() => choose('rejected')}
                />
              </View>
              {o.draftDecision && <Text style={s.hint}>Unsaved change. Press Save.</Text>}
            </View>
          );
        })}
      </ScrollView>

      <View style={s.footer}>
        {!!notice && <Text style={s.muted}>{notice}</Text>}
        <Button label="Save" solid disabled={revoked || !pending} onPress={save} />
      </View>

      <Sheet visible={!!viewed} title="Consent artefact" onClose={() => setViewId(null)}>
        {viewed && (
          <>
            <Badge status={viewed.decision} />
            <View style={s.token}>
              <Text style={s.muted}>DATA TOKEN</Text>
              <Text selectable style={s.tokenText}>{viewed.submitted?.token ?? 'Issued after submission'}</Text>
              <Text style={s.muted}>The data itself is never shown or exchanged here.</Text>
            </View>
            {[
              ['Data owner', CONNECTION.parties[viewed.sharer].name],
              ['Receiver', CONNECTION.parties[otherRole(viewed.sharer)].name],
              ['Data element', resourceName(viewed)],
              ['Purpose', viewed.purpose],
              ['Transaction type', viewed.transaction],
              ['Valid till', viewed.validTill],
              ['Conditions', viewed.conditions.join('\n')],
            ].map(([term, value]) => (
              <View key={term} style={s.detail}>
                <Text style={s.muted}>{term}</Text>
                <Text style={s.text}>{value}</Text>
              </View>
            ))}
            <Button label="Done" solid onPress={() => setViewId(null)} />
          </>
        )}
      </Sheet>

      <Sheet visible={confirming} title="Revoke this connection?" onClose={() => setConfirming(false)}>
        <Text style={s.text}>
          This ends the connection with {them.name} for both parties. All actions will be disabled.
          This cannot be undone.
        </Text>
        <Button label="Yes, revoke" color={C.red} solid onPress={revoke} />
        <Button label="Keep connection" onPress={() => setConfirming(false)} />
      </Sheet>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ReviewScreen />
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.ink },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  brand: { color: '#fff', fontWeight: '700', fontSize: 17 },
  headerSub: { color: '#c9d1e4', fontSize: 12 },
  switch: { flexDirection: 'row', backgroundColor: '#ffffff24', borderRadius: 999, padding: 3 },
  switchItem: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 999 },
  switchOn: { backgroundColor: '#fff' },
  body: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, gap: 12 },
  card: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 16, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 18, fontWeight: '700', color: C.ink },
  cardTitle: { fontSize: 16, fontWeight: '700', color: C.ink },
  text: { fontSize: 14, color: C.ink },
  muted: { fontSize: 13, color: C.muted },
  hint: { fontSize: 12, color: C.amber },
  badge: { alignSelf: 'flex-start', overflow: 'hidden', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, fontSize: 12, fontWeight: '700' },
  banner: { color: C.red, backgroundColor: C.redSoft, padding: 12, borderRadius: 10, fontWeight: '600' },
  button: { minHeight: 44, borderWidth: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  buttonText: { fontWeight: '600', fontSize: 14 },
  footer: { padding: 12, gap: 8, backgroundColor: C.surface, borderTopWidth: 1, borderColor: C.line },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#0a12248c' },
  sheet: { maxHeight: '90%', backgroundColor: C.surface, borderTopLeftRadius: 18, borderTopRightRadius: 18 },
  sheetBody: { padding: 16, gap: 10 },
  token: { backgroundColor: C.brandSoft, borderRadius: 10, padding: 12, gap: 4 },
  tokenText: { fontSize: 17, fontWeight: '700', color: C.ink },
  detail: { borderBottomWidth: 1, borderColor: C.line, paddingBottom: 8, gap: 2 },
});
