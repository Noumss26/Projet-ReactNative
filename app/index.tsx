import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  StatusBar,
  Dimensions,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import axios from "axios";

const { width } = Dimensions.get("window");

interface Enseignant {
  matricule: string;
  nom: string;
  tauxhoraire: number;
  nombre_heures: number;
}

const API = "http://192.168.0.110:3000/enseignants";

// ─── Thèmes ────────────────────────────────────────────────────────────────────
const DARK = {
  bg: "#111318",
  surface: "#1C1F2A",
  elevated: "#242837",
  border: "#2C3048",
  borderLight: "#363B56",
  accent: "#3B7BFF",
  accentSoft: "#3B7BFF18",
  accentText: "#6B9FFF",
  success: "#22C55E",
  successSoft: "#22C55E14",
  warning: "#F59E0B",
  warningSoft: "#F59E0B14",
  danger: "#EF4444",
  dangerSoft: "#EF444414",
  text: "#F1F3FA",
  textSec: "#8B91A8",
  textMuted: "#545870",
  white: "#FFFFFF",
};

const LIGHT = {
  bg: "#F4F6FB",
  surface: "#FFFFFF",
  elevated: "#F8F9FC",
  border: "#E3E6F0",
  borderLight: "#ECEEF5",
  accent: "#2563EB",
  accentSoft: "#2563EB10",
  accentText: "#1D4ED8",
  success: "#16A34A",
  successSoft: "#16A34A10",
  warning: "#D97706",
  warningSoft: "#D9770610",
  danger: "#DC2626",
  dangerSoft: "#DC262610",
  text: "#0F1117",
  textSec: "#5A5F7A",
  textMuted: "#9499B0",
  white: "#FFFFFF",
};

const PALETTE = [
  "#3B7BFF","#22C55E","#F59E0B","#EF4444",
  "#8B5CF6","#06B6D4","#F97316","#EC4899",
  "#10B981","#6366F1",
];

// ─── KPI ───────────────────────────────────────────────────────────────────────
function KpiCard({
  label, value, unit, color, T,
}: { label: string; value: string; unit: string; color: string; T: typeof DARK }) {
  return (
    <View style={{ flex: 1, alignItems: "center", paddingVertical: 12 }}>
      <Text style={{ fontSize: 16, fontWeight: "800", color, letterSpacing: -0.3 }}>
        {value}
      </Text>
      <Text style={{ fontSize: 9, color: T.textMuted, marginTop: 1 }}>{unit}</Text>
      <Text style={{ fontSize: 9, color: T.textMuted, marginTop: 2, textTransform: "uppercase", letterSpacing: 0.4 }}>
        {label}
      </Text>
    </View>
  );
}

function Divider({ T }: { T: typeof DARK }) {
  return (
    <View style={{ width: 1, height: 28, backgroundColor: T.border, alignSelf: "center" }} />
  );
}

// ─── Histogramme ───────────────────────────────────────────────────────────────
function BarChart({ data, T }: { data: Enseignant[]; T: typeof DARK }) {
  if (!data.length) { return null; }
  const vals = data.map((e) => e.nombre_heures * e.tauxhoraire);
  const maxVal = Math.max(...vals);
  const BAR_MAX = 110;

  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={[cs.sectionTitle, { color: T.text }]}>Prestations individuelles</Text>
      <View style={[cs.card, { backgroundColor: T.surface, borderColor: T.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "flex-end", height: BAR_MAX + 56, gap: 10, paddingBottom: 0 }}>
            {data.map((e, i) => {
              const val = e.nombre_heures * e.tauxhoraire;
              const h = maxVal > 0 ? Math.max((val / maxVal) * BAR_MAX, 6) : 6;
              const col = PALETTE[i % PALETTE.length];
              return (
                <View key={e.matricule} style={{ alignItems: "center", width: 54 }}>
                  <Text style={{ fontSize: 10, fontWeight: "700", color: col }}>
                    {val >= 1000 ? (val / 1000).toFixed(0) + "k" : String(val)}
                  </Text>
                  <View style={{ marginTop: 3, width: 34, height: h, backgroundColor: col, borderRadius: 6 }} />
                  <Text style={{ fontSize: 10, color: T.textSec, marginTop: 6, fontWeight: "600", textAlign: "center" }} numberOfLines={1}>
                    {e.nom.split(" ")[0]}
                  </Text>
                  <Text style={{ fontSize: 9, color: T.textMuted, marginTop: 1, textAlign: "center" }}>
                    {e.matricule}
                  </Text>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

// ─── Camembert (barres) ────────────────────────────────────────────────────────
function PieChart({ data, T }: { data: Enseignant[]; T: typeof DARK }) {
  if (!data.length) { return null; }
  const vals = data.map((e) => e.nombre_heures * e.tauxhoraire);
  const total = vals.reduce((a, b) => a + b, 0);

  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={[cs.sectionTitle, { color: T.text }]}>Répartition des prestations</Text>
      <View style={[cs.card, { backgroundColor: T.surface, borderColor: T.border }]}>
        {data.map((e, i) => {
          const val = e.nombre_heures * e.tauxhoraire;
          const pct = total > 0 ? (val / total) * 100 : 0;
          const col = PALETTE[i % PALETTE.length];
          const barW = (pct / 100) * (width - 100);
          return (
            <View key={e.matricule} style={{ marginBottom: 14 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 7, flex: 1 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: col }} />
                  <Text style={{ fontSize: 13, fontWeight: "600", color: T.text, flex: 1 }} numberOfLines={1}>
                    {e.nom}
                  </Text>
                  <Text style={{ fontSize: 11, color: T.textMuted }}>{e.matricule}</Text>
                </View>
                <Text style={{ fontSize: 13, fontWeight: "700", color: col, marginLeft: 8 }}>
                  {pct.toFixed(1)}
                  <Text style={{ fontSize: 11, fontWeight: "400" }}>%</Text>
                </Text>
              </View>
              <View style={{ height: 6, backgroundColor: T.border, borderRadius: 3 }}>
                <View style={{ height: 6, width: barW, backgroundColor: col, borderRadius: 3 }} />
              </View>
              <Text style={{ fontSize: 11, color: T.textMuted, marginTop: 3 }}>
                {val.toLocaleString()} Ar
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// ─── Champ formulaire ──────────────────────────────────────────────────────────
function Field({
  label, value, onChangeText, placeholder, keyboard, editable = true, T,
}: {
  label: string; value: string; onChangeText: (t: string) => void;
  placeholder?: string; keyboard?: "numeric"; editable?: boolean; T: typeof DARK;
}) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontSize: 11, fontWeight: "700", color: T.textSec, marginBottom: 6, letterSpacing: 0.6, textTransform: "uppercase" }}>
        {label}
      </Text>
      <TextInput
        style={{
          backgroundColor: T.bg,
          borderWidth: 1.5,
          borderColor: T.border,
          borderRadius: 10,
          paddingHorizontal: 14,
          paddingVertical: 12,
          color: T.text,
          fontSize: 15,
          fontWeight: "500",
          opacity: editable ? 1 : 0.45,
        }}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={T.textMuted}
        keyboardType={keyboard || "default"}
        editable={editable}
      />
    </View>
  );
}

// ─── App principale ────────────────────────────────────────────────────────────
export default function App() {
  const [isDark, setIsDark] = useState(true);
  const T = isDark ? DARK : LIGHT;

  const [data, setData] = useState<Enseignant[]>([]);
  const [tab, setTab] = useState<"list" | "charts">("list");
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Enseignant | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [matricule, setMatricule] = useState("");
  const [nom, setNom] = useState("");
  const [taux, setTaux] = useState("");
  const [heure, setHeure] = useState("");

  useEffect(() => { charger(); }, []);

  const charger = async () => {
    try {
      const res = await axios.get<Enseignant[]>(API);
      setData(res.data);
    } catch {
      Alert.alert("Connexion", "Impossible de joindre le serveur.");
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    await charger();
    setRefreshing(false);
  };

  const resetForm = () => {
    setMatricule(""); setNom(""); setTaux(""); setHeure(""); setEditTarget(null);
  };

  const openAdd = () => { resetForm(); setShowForm(true); };

  const openEdit = (e: Enseignant) => {
    setEditTarget(e);
    setMatricule(e.matricule);
    setNom(e.nom);
    setTaux(String(e.tauxhoraire));
    setHeure(String(e.nombre_heures));
    setShowForm(true);
  };

  const valider = async () => {
    if (!matricule || !nom || !taux || !heure) {
      Alert.alert("Champs requis", "Merci de remplir tous les champs.");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        matricule, nom,
        tauxhoraire: Number(taux),
        nombre_heures: Number(heure),
      };
      if (editTarget) {
        await axios.put(API + "/" + editTarget.matricule, payload);
      } else {
        await axios.post(API, payload);
      }
      await charger();
      setShowForm(false);
      resetForm();
    } catch {
      Alert.alert("Erreur", "Opération échouée.");
    } finally {
      setLoading(false);
    }
  };

  const supprimer = (id: string, nomE: string) => {
    Alert.alert("Supprimer", "Retirer " + nomE + " de la liste ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer", style: "destructive",
        onPress: async () => {
          await axios.delete(API + "/" + id);
          charger();
        },
      },
    ]);
  };

  const prestations = data.map((e) => e.nombre_heures * e.tauxhoraire);
  const total = prestations.reduce((a, b) => a + b, 0);
  const min = prestations.length ? Math.min(...prestations) : 0;
  const max = prestations.length ? Math.max(...prestations) : 0;
  const estimPrestation = taux && heure ? Number(taux) * Number(heure) : null;

  return (
    <View style={{ flex: 1, backgroundColor: T.bg }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={T.bg} />

      {/* ── HEADER ── */}
      <View style={[s.header, { backgroundColor: T.surface, borderBottomColor: T.border }]}>
        <View style={{ flex: 1 }}>
          <Text style={[s.eyebrow, { color: T.textMuted }]}>UNIVERSITÉ</Text>
          <Text style={[s.title, { color: T.text }]}>Enseignants</Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <TouchableOpacity
            style={[s.iconBtn, { backgroundColor: T.elevated, borderColor: T.border }]}
            onPress={() => setIsDark(!isDark)}
          >
            <Text style={{ fontSize: 17 }}>{isDark ? "☀️" : "🌙"}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.newBtn, { backgroundColor: T.accent }]}
            onPress={openAdd}
          >
            <Text style={s.newBtnText}>+ Nouveau</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── TABS ── */}
      <View style={[s.tabs, { backgroundColor: T.surface, borderBottomColor: T.border }]}>
        {(["list", "charts"] as const).map((t) => (
          <TouchableOpacity
            key={t}
            style={[s.tabItem, tab === t && { borderBottomColor: T.accent }]}
            onPress={() => setTab(t)}
          >
            <Text style={[s.tabLabel, { color: tab === t ? T.accent : T.textSec }]}>
              {t === "list" ? "Liste" : "Statistiques"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── KPI BAR ── */}
      <View style={[s.kpiBar, { backgroundColor: T.surface, borderBottomColor: T.border }]}>
        <KpiCard label="Total" value={total.toLocaleString()} unit="Ar" color={T.accent} T={T} />
        <Divider T={T} />
        <KpiCard label="Minimum" value={min.toLocaleString()} unit="Ar" color={T.success} T={T} />
        <Divider T={T} />
        <KpiCard label="Maximum" value={max.toLocaleString()} unit="Ar" color={T.warning} T={T} />
        <Divider T={T} />
        <KpiCard label="Effectif" value={String(data.length)} unit="ens." color={T.textSec} T={T} />
      </View>

      {/* ── CONTENU ── */}
      {tab === "list" ? (
        <FlatList
          data={data}
          keyExtractor={(item) => item.matricule}
          onRefresh={refresh}
          refreshing={refreshing}
          contentContainerStyle={{ padding: 14, paddingBottom: 48, gap: 8 }}
          ListEmptyComponent={
            <View style={{ alignItems: "center", paddingTop: 72 }}>
              <Text style={{ fontSize: 38, marginBottom: 14 }}>📋</Text>
              <Text style={{ fontSize: 17, fontWeight: "700", color: T.text, marginBottom: 6 }}>
                Aucun enseignant
              </Text>
              <Text style={{ fontSize: 13, color: T.textMuted }}>
                Appuyez sur &quot;+ Nouveau&quot; pour commencer
              </Text>
            </View>
          }
          renderItem={({ item, index }) => {
            const prestation = item.nombre_heures * item.tauxhoraire;
            const dotColor = PALETTE[index % PALETTE.length];
            return (
              <View style={[s.row, { backgroundColor: T.surface, borderColor: T.border }]}>
                <View style={[s.rowAccent, { backgroundColor: dotColor }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[s.rowNom, { color: T.text }]}>{item.nom}</Text>
                  <Text style={[s.rowMatricule, { color: T.textMuted }]}>{item.matricule}</Text>
                  <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
                    <View style={[s.chip, { backgroundColor: T.elevated, borderColor: T.border }]}>
                      <Text style={[s.chipLabel, { color: T.textMuted }]}>Taux</Text>
                      <Text style={[s.chipVal, { color: T.textSec }]}>{item.tauxhoraire} Ar</Text>
                    </View>
                    <View style={[s.chip, { backgroundColor: T.elevated, borderColor: T.border }]}>
                      <Text style={[s.chipLabel, { color: T.textMuted }]}>Heures</Text>
                      <Text style={[s.chipVal, { color: T.textSec }]}>{item.nombre_heures} h</Text>
                    </View>
                    <View style={[s.chip, { backgroundColor: dotColor + "14", borderColor: dotColor + "30" }]}>
                      <Text style={[s.chipLabel, { color: dotColor + "CC" }]}>Prestation</Text>
                      <Text style={[s.chipVal, { color: dotColor, fontWeight: "800" }]}>
                        {prestation.toLocaleString()} Ar
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={{ flexDirection: "column", gap: 6, marginLeft: 10 }}>
                  <TouchableOpacity
                    style={[s.actionBtn, { backgroundColor: T.accentSoft }]}
                    onPress={() => openEdit(item)}
                  >
                    <Text style={{ fontSize: 13, color: T.accentText }}>✏</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.actionBtn, { backgroundColor: T.dangerSoft }]}
                    onPress={() => supprimer(item.matricule, item.nom)}
                  >
                    <Text style={{ fontSize: 13, color: T.danger }}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 48 }}>
          <BarChart data={data} T={T} />
          <PieChart data={data} T={T} />
        </ScrollView>
      )}

      {/* ── MODAL FORMULAIRE ── */}
      <Modal visible={showForm} animationType="slide" transparent statusBarTranslucent>
        <View style={s.backdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={{ width: "100%" }}
          >
            <View style={[s.sheet, { backgroundColor: T.surface, borderColor: T.border }]}>
              <View style={[s.sheetHandle, { backgroundColor: T.borderLight }]} />

              {/* Sheet header */}
              <View style={[s.sheetTop, { borderBottomColor: T.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[s.sheetTitle, { color: T.text }]}>
                    {editTarget ? "Modifier" : "Nouvel enseignant"}
                  </Text>
                  <Text style={{ fontSize: 12, color: T.textMuted, marginTop: 3 }}>
                    {editTarget
                      ? "Matricule : " + editTarget.matricule
                      : "Renseignez les informations ci-dessous"}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[s.closeBtn, { backgroundColor: T.elevated, borderColor: T.border }]}
                  onPress={() => { setShowForm(false); resetForm(); }}
                >
                  <Text style={{ fontSize: 13, fontWeight: "700", color: T.textSec }}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
                <Field label="Matricule" value={matricule} onChangeText={setMatricule}
                  placeholder="ENS001" editable={!editTarget} T={T} />
                <Field label="Nom complet" value={nom} onChangeText={setNom}
                  placeholder="Jean Rakoto" T={T} />
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Field label="Taux / heure (Ar)" value={taux} onChangeText={setTaux}
                      placeholder="5000" keyboard="numeric" T={T} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Field label="Nb heures" value={heure} onChangeText={setHeure}
                      placeholder="40" keyboard="numeric" T={T} />
                  </View>
                </View>

                {estimPrestation !== null && (
                  <View style={[s.preview, { backgroundColor: T.accentSoft, borderColor: T.accent + "30" }]}>
                    <Text style={{ fontSize: 12, fontWeight: "600", color: T.textSec }}>
                      Prestation estimée
                    </Text>
                    <Text style={{ fontSize: 22, fontWeight: "800", color: T.accent }}>
                      {estimPrestation.toLocaleString()}
                      <Text style={{ fontSize: 14, fontWeight: "400" }}> Ar</Text>
                    </Text>
                  </View>
                )}

                <View style={{ flexDirection: "row", gap: 10, marginTop: 20 }}>
                  <TouchableOpacity
                    style={[s.cancelBtn, { backgroundColor: T.elevated, borderColor: T.border }]}
                    onPress={() => { setShowForm(false); resetForm(); }}
                  >
                    <Text style={{ fontSize: 14, fontWeight: "700", color: T.textSec }}>Annuler</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.confirmBtn, { backgroundColor: T.accent, opacity: loading ? 0.6 : 1 }]}
                    onPress={valider}
                    disabled={loading}
                  >
                    <Text style={{ fontSize: 15, fontWeight: "800", color: "#fff" }}>
                      {loading ? "Enregistrement…" : editTarget ? "Enregistrer" : "Ajouter"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  header: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 18, paddingTop: 52, paddingBottom: 14,
    borderBottomWidth: 1,
  },
  eyebrow: { fontSize: 10, fontWeight: "700", letterSpacing: 1.6 },
  title: { fontSize: 23, fontWeight: "800", marginTop: 2, letterSpacing: -0.4 },
  iconBtn: {
    width: 38, height: 38, borderRadius: 10, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
  },
  newBtn: { paddingHorizontal: 15, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  newBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },

  tabs: { flexDirection: "row", borderBottomWidth: 1 },
  tabItem: { flex: 1, paddingVertical: 12, alignItems: "center", borderBottomWidth: 2.5, borderBottomColor: "transparent" },
  tabLabel: { fontSize: 13, fontWeight: "600", letterSpacing: 0.2 },

  kpiBar: { flexDirection: "row", borderBottomWidth: 1 },

  row: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 12, borderWidth: 1, padding: 14, overflow: "hidden",
  },
  rowAccent: { width: 3, height: 44, borderRadius: 2, marginRight: 12 },
  rowNom: { fontSize: 15, fontWeight: "700", letterSpacing: -0.2 },
  rowMatricule: { fontSize: 11, fontWeight: "500", letterSpacing: 0.4, marginTop: 2 },
  chip: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 8, borderWidth: 1, alignItems: "center" },
  chipLabel: { fontSize: 9, fontWeight: "600", letterSpacing: 0.3, textTransform: "uppercase" },
  chipVal: { fontSize: 12, fontWeight: "700", marginTop: 1 },
  actionBtn: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },

  backdrop: { flex: 1, backgroundColor: "#00000072", justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, borderWidth: 1, borderBottomWidth: 0, maxHeight: "92%" },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: "center", marginTop: 10 },
  sheetTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", padding: 20, paddingBottom: 16, borderBottomWidth: 1 },
  sheetTitle: { fontSize: 19, fontWeight: "800", letterSpacing: -0.3 },
  closeBtn: { width: 32, height: 32, borderRadius: 8, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  preview: { borderRadius: 10, padding: 14, borderWidth: 1, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: "center", borderWidth: 1.5 },
  confirmBtn: { flex: 2, paddingVertical: 14, borderRadius: 10, alignItems: "center" },
});

const cs = StyleSheet.create({
  sectionTitle: { fontSize: 13, fontWeight: "700", letterSpacing: 0.2, marginBottom: 10 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16 },
});