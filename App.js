import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet,
  Alert, Linking, Platform, StatusBar, Switch,
} from 'react-native';

/* ============================ CORES ============================ */
const C = {
  bg: '#0A0A0B',
  surface: '#141416',
  surface2: '#1C1C20',
  border: '#2A2A30',
  text: '#FFFFFF',
  muted: '#A1A1AA',
  green: '#39FF14',
  greenDim: 'rgba(57,255,20,0.12)',
  pink: '#FF2E93',
  pinkDim: 'rgba(255,46,147,0.14)',
  onGreen: '#0A0A0B',
};

/* ============================ DADOS DE DEMONSTRAÇÃO ============================ */
const ACCOUNTS = {
  student: 'aluno@demo.com',
  company: 'empresa@demo.com',
  gym: 'academia@demo.com',
};
const ROLE_NAMES = { student: 'Aluno', company: 'Empresa', gym: 'Academia parceira' };
const STUDENT_EMAIL = ACCOUNTS.student;
const MODS = ['Musculação', 'Funcional', 'Crossfit', 'Yoga', 'Pilates', 'Natação', 'Lutas', 'Spinning'];

const mk = (id, name, city, nb, address, rating, mods, lat, lng, phone) => ({
  id, name, city, nb, address, rating, mods, lat, lng, phone,
  general: { wd: [5, 23], sat: [7, 18], sun: [8, 12] },
  allowed: { wd: [6, 21], sat: [8, 15], sun: null },
  rules: 'Apresente o check-in na entrada. Use toalha e calçado adequado.',
});

const GYMS = [
  mk('1', 'Iron Core Academia', 'Serra', 'Laranjeiras', 'Av. Eldes Scherrer Souza, 1200', 4.8, ['Musculação', 'Funcional', 'Crossfit'], -20.175, -40.274, '2733331001'),
  mk('2', 'Pulse Fitness', 'Serra', 'Colina de Laranjeiras', 'Rua das Palmeiras, 340', 4.6, ['Musculação', 'Spinning'], -20.169, -40.266, '2733331002'),
  mk('3', 'Zen Studio', 'Vitória', 'Jardim da Penha', 'Av. Dante Michelini, 800', 4.9, ['Yoga', 'Pilates'], -20.296, -40.293, '2733331003'),
  mk('4', 'Aqua Vida', 'Vila Velha', 'Praia da Costa', 'Av. Estudante José Júlio de Souza, 55', 4.5, ['Natação', 'Funcional'], -20.335, -40.292, '2733331004'),
  mk('5', 'Fight House', 'Cariacica', 'Campo Grande', 'Rua Pará, 210', 4.7, ['Lutas', 'Funcional'], -20.263, -40.416, '2733331005'),
  mk('6', 'Power Gym', 'Vitória', 'Praia do Canto', 'Rua Joaquim Lírio, 450', 4.4, ['Musculação', 'Funcional'], -20.298, -40.29, '2733331006'),
  mk('7', 'Move Cross', 'Serra', 'Jacaraípe', 'Av. Guarapari, 1020', 4.3, ['Crossfit', 'Funcional'], -20.15, -40.2, '2733331007'),
  mk('8', 'Bem Estar Plus', 'Vila Velha', 'Itaparica', 'Rua Jerônimo Monteiro, 90', 4.2, ['Pilates', 'Yoga'], -20.368, -40.312, '2733331008'),
  mk('9', 'Spin Club', 'Vitória', 'Enseada do Suá', 'Av. Nossa Senhora dos Navegantes, 700', 4.6, ['Spinning', 'Musculação'], -20.309, -40.287, '2733331009'),
  mk('10', 'Titan Training', 'Serra', 'Parque Residencial Laranjeiras', 'Rua A, 15', 4.7, ['Musculação', 'Lutas'], -20.18, -40.28, '2733331010'),
];

/* ============================ FUNÇÕES AUXILIARES ============================ */
const slotText = (s) => (s ? `${s[0]}h às ${s[1]}h` : 'Não permitido');

const isAllowedNow = (g) => {
  const d = new Date();
  const day = d.getDay();
  const slot = day === 0 ? g.allowed.sun : day === 6 ? g.allowed.sat : g.allowed.wd;
  const h = d.getHours() + d.getMinutes() / 60;
  return !!slot && h >= slot[0] && h < slot[1];
};

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());

/* ============================ COMPONENTES ============================ */
function Btn({ title, onPress, kind, style }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[
        s.btn,
        kind === 'outline' && s.btnOutline,
        kind === 'danger' && s.btnDanger,
        style,
      ]}
    >
      <Text
        style={[
          s.btnText,
          kind === 'outline' && { color: C.text },
          kind === 'danger' && { color: C.pink },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={[s.chip, active && s.chipActive]}>
      <Text style={[s.chipText, active && { color: C.onGreen }]}>{label}</Text>
    </TouchableOpacity>
  );
}

function Section({ title, children }) {
  return (
    <View>
      <Text style={s.h3}>{title}</Text>
      {children}
    </View>
  );
}

function Header({ role, onLogout }) {
  return (
    <View style={s.header}>
      <View style={s.row}>
        <Text style={s.brand}>Fit<Text style={{ color: C.green }}>Pass</Text></Text>
        <View style={s.rolePill}>
          <Text style={s.rolePillText}>{ROLE_NAMES[role]}</Text>
        </View>
      </View>
      <TouchableOpacity onPress={onLogout} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Text style={{ color: C.pink, fontWeight: '700', fontSize: 14 }}>Sair</Text>
      </TouchableOpacity>
    </View>
  );
}

function TabBar({ tabs, current, onChange }) {
  return (
    <View style={s.tabBar}>
      {tabs.map((t) => {
        const on = t.key === current;
        return (
          <TouchableOpacity key={t.key} style={s.tabItem} onPress={() => onChange(t.key)}>
            <View style={[s.tabLine, on && { backgroundColor: C.green }]} />
            <Text style={[s.tabLabel, on && { color: C.green, fontWeight: '700' }]}>{t.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function GymCard({ gym, fav, onFav, onPress }) {
  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={s.card}>
      <View style={s.row}>
        <View style={s.badge}>
          <Text style={s.badgeText}>{gym.name[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle} numberOfLines={1}>{gym.name}</Text>
          <Text style={s.muted} numberOfLines={1}>{gym.nb} · {gym.city}</Text>
        </View>
        <TouchableOpacity onPress={onFav} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={{ fontSize: 24, color: fav ? C.pink : C.muted }}>{fav ? '♥' : '♡'}</Text>
        </TouchableOpacity>
      </View>
      <View style={[s.row, { marginTop: 12, justifyContent: 'space-between' }]}>
        <Text style={{ color: C.text, fontWeight: '700' }}>
          <Text style={{ color: C.pink }}>★ </Text>{gym.rating.toFixed(1)}
        </Text>
        <View style={s.wrap}>
          {gym.mods.slice(0, 2).map((m) => (
            <View key={m} style={s.tagSmall}><Text style={s.tagSmallText}>{m}</Text></View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );
}

/* ============================ ENTRADA / LOGIN ============================ */
const ROLES = [
  { role: 'student', title: 'Entrar como aluno', text: 'Encontre academias e faça check-in' },
  { role: 'company', title: 'Entrar como empresa', text: 'Gerencie os benefícios dos funcionários' },
  { role: 'gym', title: 'Entrar como academia parceira', text: 'Gerencie horários, regras e acessos' },
];

function Welcome({ onPick }) {
  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={{ padding: 24, flexGrow: 1, justifyContent: 'center' }}>
        <Text style={s.logo}>Fit<Text style={{ color: C.green }}>Pass</Text></Text>
        <View style={s.logoLine} />
        <Text style={{ color: C.muted, fontSize: 16, marginTop: 14, marginBottom: 32, lineHeight: 24 }}>
          Benefícios fitness corporativos em uma única plataforma.
        </Text>
        {ROLES.map((r, i) => (
          <TouchableOpacity key={r.role} style={s.roleCard} onPress={() => onPick(r.role)} activeOpacity={0.85}>
            <View style={[s.roleDot, { backgroundColor: i === 1 ? C.pink : C.green }]} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', fontSize: 16, color: C.text }}>{r.title}</Text>
              <Text style={[s.muted, { marginTop: 2 }]}>{r.text}</Text>
            </View>
            <Text style={{ color: C.green, fontSize: 22 }}>›</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

function Login({ role, onBack, onLogin }) {
  const demo = ACCOUNTS[role];
  const [email, setEmail] = useState(demo);
  const [pass, setPass] = useState('123456');
  const [err, setErr] = useState('');

  const submit = () => {
    if (!isEmail(email)) return setErr('E-mail inválido.');
    if (pass.length < 6) return setErr('A senha deve ter ao menos 6 caracteres.');
    if (email.trim().toLowerCase() !== demo || pass !== '123456') return setErr('E-mail ou senha incorretos.');
    setErr('');
    onLogin(role);
  };

  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={onBack}><Text style={s.link}>‹ Voltar</Text></TouchableOpacity>
        <Text style={[s.h1, { marginTop: 20 }]}>Entrar</Text>
        <Text style={[s.muted, { marginTop: 4, marginBottom: 20 }]}>
          Acesso: {ROLE_NAMES[role]}. Conta de demonstração já preenchida (senha 123456).
        </Text>
        <Text style={s.label}>E-mail</Text>
        <TextInput
          style={s.input} value={email} onChangeText={setEmail}
          autoCapitalize="none" keyboardType="email-address"
          placeholderTextColor={C.muted} selectionColor={C.green}
        />
        <Text style={s.label}>Senha</Text>
        <TextInput
          style={s.input} value={pass} onChangeText={setPass}
          secureTextEntry autoCapitalize="none"
          placeholderTextColor={C.muted} selectionColor={C.green}
        />
        {err ? <Text style={s.error}>{err}</Text> : null}
        <Btn title="Entrar" onPress={submit} style={{ marginTop: 20 }} />
      </ScrollView>
    </View>
  );
}

/* ============================ ÁREA DO ALUNO ============================ */
const STUDENT_TABS = [
  { key: 'home', label: 'Início' },
  { key: 'explore', label: 'Explorar' },
  { key: 'favs', label: 'Favoritos' },
  { key: 'checkin', label: 'Check-in' },
];

function GymDetail({ gym, fav, onFav, onBack, onCheckin }) {
  const maps = () => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${gym.lat},${gym.lng}`);
  const call = () => Linking.openURL(`tel:${gym.phone}`);
  const now = isAllowedNow(gym);
  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View style={[s.row, { justifyContent: 'space-between' }]}>
          <TouchableOpacity onPress={onBack}><Text style={s.link}>‹ Voltar</Text></TouchableOpacity>
          <TouchableOpacity onPress={onFav}>
            <Text style={{ fontSize: 28, color: fav ? C.pink : C.muted }}>{fav ? '♥' : '♡'}</Text>
          </TouchableOpacity>
        </View>
        <Text style={[s.h1, { marginTop: 12 }]}>{gym.name}</Text>
        <Text style={{ marginTop: 6, color: C.text, fontWeight: '700' }}>
          <Text style={{ color: C.pink }}>★ </Text>{gym.rating.toFixed(1)}
        </Text>

        <Section title="Endereço">
          <Text style={s.body}>{gym.address}</Text>
          <Text style={s.muted}>{gym.nb} · {gym.city}</Text>
          <View style={[s.row, { marginTop: 12 }]}>
            <Btn title="Rotas" kind="outline" onPress={maps} style={{ flex: 1, marginRight: 8 }} />
            <Btn title="Ligar" kind="outline" onPress={call} style={{ flex: 1 }} />
          </View>
        </Section>

        <Section title="Funcionamento da academia">
          <View style={s.box}>
            <Text style={s.body}>Seg a sex: {slotText(gym.general.wd)}</Text>
            <Text style={s.body}>Sábado: {slotText(gym.general.sat)}</Text>
            <Text style={s.body}>Domingo: {slotText(gym.general.sun)}</Text>
          </View>
        </Section>

        <Section title="Horário permitido para conveniados">
          <View style={[s.box, { borderColor: C.green }]}>
            <Text style={s.body}>Seg a sex: {slotText(gym.allowed.wd)}</Text>
            <Text style={s.body}>Sábado: {slotText(gym.allowed.sat)}</Text>
            <Text style={s.body}>Domingo: {slotText(gym.allowed.sun)}</Text>
            <Text style={{ marginTop: 8, fontWeight: '700', color: now ? C.green : C.pink }}>
              {now ? 'Liberado agora' : 'Fora do horário de conveniados'}
            </Text>
          </View>
        </Section>

        <Section title="Modalidades">
          <View style={s.wrap}>
            {gym.mods.map((m) => <View key={m} style={s.tag}><Text style={s.tagText}>{m}</Text></View>)}
          </View>
        </Section>

        <Section title="Regras de utilização">
          <Text style={s.body}>{gym.rules}</Text>
        </Section>

        <Btn title="Fazer check-in" onPress={onCheckin} style={{ marginTop: 28 }} />
      </ScrollView>
    </View>
  );
}

function Student({ gyms, checkins, setCheckins, employees, favs, setFavs }) {
  const [tab, setTab] = useState('home');
  const [openId, setOpenId] = useState(null);
  const [q, setQ] = useState('');
  const [mod, setMod] = useState(null);
  const [ignoreHours, setIgnoreHours] = useState(false);

  const myCheckins = checkins.filter((c) => c.email === STUDENT_EMAIL);
  const benefit = employees.find((e) => e.email === STUDENT_EMAIL && e.active);

  const toggleFav = (id) => setFavs(favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id]);

  const doCheckin = (g) => {
    if (!benefit) return Alert.alert('Acesso negado', 'Seu benefício não está ativo. Fale com sua empresa.');
    if (!ignoreHours && !isAllowedNow(g)) {
      return Alert.alert('Fora do horário', 'Neste momento a entrada de conveniados não é permitida nesta academia.');
    }
    const entry = { id: String(Date.now()), gymId: g.id, gymName: g.name, email: STUDENT_EMAIL, name: 'Aluno Demo', at: new Date().toLocaleString('pt-BR') };
    setCheckins([entry, ...checkins]);
    Alert.alert('Check-in confirmado', `Bom treino em ${g.name}!`);
  };

  const card = (g) => (
    <GymCard key={g.id} gym={g} fav={favs.includes(g.id)} onFav={() => toggleFav(g.id)} onPress={() => setOpenId(g.id)} />
  );

  const openGym = gyms.find((g) => g.id === openId);
  if (openGym) {
    return (
      <GymDetail
        gym={openGym} fav={favs.includes(openGym.id)} onFav={() => toggleFav(openGym.id)}
        onBack={() => setOpenId(null)} onCheckin={() => doCheckin(openGym)}
      />
    );
  }

  const filtered = gyms.filter((g) => {
    const t = q.trim().toLowerCase();
    if (t && !`${g.name} ${g.city} ${g.nb}`.toLowerCase().includes(t)) return false;
    if (mod && !g.mods.includes(mod)) return false;
    return true;
  });

  return (
    <View style={s.screen}>
      <View style={{ flex: 1 }}>
        {tab === 'home' && (
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={s.h1}>Olá, Aluno</Text>
            <Text style={[s.muted, { marginTop: 4 }]}>Bom treino hoje.</Text>
            <View style={s.planCard}>
              <Text style={{ color: C.green, fontWeight: '800', letterSpacing: 1, fontSize: 12 }}>SEU PLANO</Text>
              <Text style={{ color: C.text, fontSize: 20, fontWeight: '800', marginTop: 8 }}>
                {benefit ? 'Benefício corporativo ativo' : 'Sem benefício ativo'}
              </Text>
              <View style={s.planDivider} />
              <Text style={{ color: C.muted }}>
                <Text style={{ color: C.pink, fontWeight: '800' }}>{myCheckins.length}</Text> check-ins realizados
              </Text>
            </View>
            <Section title="Melhor avaliadas">
              {[...gyms].sort((a, b) => b.rating - a.rating).slice(0, 3).map(card)}
            </Section>
          </ScrollView>
        )}

        {tab === 'explore' && (
          <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
            <Text style={s.h1}>Explorar</Text>
            <TextInput
              style={[s.input, { marginTop: 14 }]} placeholder="Buscar por nome, bairro ou cidade"
              placeholderTextColor={C.muted} selectionColor={C.green} value={q} onChangeText={setQ}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 14 }}>
              <Chip label="Todas" active={!mod} onPress={() => setMod(null)} />
              {MODS.map((m) => <Chip key={m} label={m} active={mod === m} onPress={() => setMod(mod === m ? null : m)} />)}
            </ScrollView>
            {filtered.length
              ? filtered.map(card)
              : <Text style={[s.muted, { textAlign: 'center', marginTop: 24 }]}>Nenhuma academia encontrada.</Text>}
          </ScrollView>
        )}

        {tab === 'favs' && (
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={[s.h1, { marginBottom: 16 }]}>Favoritos</Text>
            {favs.length
              ? gyms.filter((g) => favs.includes(g.id)).map(card)
              : <Text style={[s.muted, { textAlign: 'center', marginTop: 24 }]}>Toque no coração de uma academia para salvar.</Text>}
          </ScrollView>
        )}

        {tab === 'checkin' && (
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={s.h1}>Check-in</Text>
            <View style={[s.box, s.row, { justifyContent: 'space-between', marginTop: 14 }]}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={{ fontWeight: '700', color: C.text }}>Ignorar horário (teste)</Text>
                <Text style={s.muted}>Use para testar fora do horário de conveniados.</Text>
              </View>
              <Switch
                value={ignoreHours} onValueChange={setIgnoreHours}
                trackColor={{ false: C.border, true: C.green }}
                thumbColor={ignoreHours ? C.onGreen : '#FFFFFF'}
              />
            </View>

            <Section title="Escolha a academia">
              {gyms.map((g) => (
                <View key={g.id} style={[s.box, s.row, { justifyContent: 'space-between', marginBottom: 8 }]}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={{ fontWeight: '700', color: C.text }}>{g.name}</Text>
                    <Text style={{ color: isAllowedNow(g) ? C.green : C.pink, fontSize: 13, marginTop: 2 }}>
                      {isAllowedNow(g) ? 'Liberado agora' : 'Fora do horário'}
                    </Text>
                  </View>
                  <Btn title="Check-in" onPress={() => doCheckin(g)} style={{ paddingVertical: 10, paddingHorizontal: 14 }} />
                </View>
              ))}
            </Section>

            <Section title="Histórico">
              {myCheckins.length ? myCheckins.map((c) => (
                <View key={c.id} style={[s.box, { marginBottom: 8 }]}>
                  <Text style={{ fontWeight: '700', color: C.text }}>{c.gymName}</Text>
                  <Text style={s.muted}>{c.at}</Text>
                </View>
              )) : <Text style={s.muted}>Nenhum check-in ainda.</Text>}
            </Section>
          </ScrollView>
        )}
      </View>
      <TabBar tabs={STUDENT_TABS} current={tab} onChange={setTab} />
    </View>
  );
}

/* ============================ PAINEL DA EMPRESA ============================ */
function Company({ employees, setEmployees, checkins }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const emails = employees.map((e) => e.email);
  const history = checkins.filter((c) => emails.includes(c.email));

  const add = () => {
    const em = email.trim().toLowerCase();
    if (name.trim().length < 3) return setErr('Informe o nome do funcionário.');
    if (!isEmail(em)) return setErr('E-mail inválido.');
    if (emails.includes(em)) return setErr('Funcionário já cadastrado.');
    setErr('');
    setEmployees([...employees, { id: String(Date.now()), name: name.trim(), email: em, active: true }]);
    setName('');
    setEmail('');
  };
  const toggle = (id) => setEmployees(employees.map((e) => (e.id === id ? { ...e, active: !e.active } : e)));
  const remove = (id) => setEmployees(employees.filter((e) => e.id !== id));

  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Text style={s.h1}>Painel da empresa</Text>

        <View style={[s.row, { marginTop: 16 }]}>
          <View style={[s.stat, { marginRight: 8 }]}>
            <Text style={s.statNum}>{employees.length}</Text>
            <Text style={s.muted}>Funcionários</Text>
          </View>
          <View style={[s.stat, { marginRight: 8 }]}>
            <Text style={[s.statNum, { color: C.green }]}>{employees.filter((e) => e.active).length}</Text>
            <Text style={s.muted}>Ativos</Text>
          </View>
          <View style={s.stat}>
            <Text style={[s.statNum, { color: C.pink }]}>{history.length}</Text>
            <Text style={s.muted}>Check-ins</Text>
          </View>
        </View>

        <Section title="Cadastrar funcionário">
          <View style={s.box}>
            <Text style={s.label}>Nome</Text>
            <TextInput style={s.input} value={name} onChangeText={setName} placeholderTextColor={C.muted} selectionColor={C.green} />
            <Text style={s.label}>E-mail</Text>
            <TextInput
              style={s.input} value={email} onChangeText={setEmail}
              autoCapitalize="none" keyboardType="email-address"
              placeholderTextColor={C.muted} selectionColor={C.green}
            />
            {err ? <Text style={s.error}>{err}</Text> : null}
            <Btn title="Cadastrar funcionário" onPress={add} style={{ marginTop: 14 }} />
          </View>
        </Section>

        <Section title="Funcionários">
          {employees.map((e) => (
            <View key={e.id} style={[s.box, { marginBottom: 8 }]}>
              <Text style={{ fontWeight: '700', color: C.text }}>{e.name}</Text>
              <Text style={s.muted}>{e.email}</Text>
              <Text style={{ fontWeight: '700', color: e.active ? C.green : C.pink, marginTop: 6 }}>
                {e.active ? 'Benefício ativo' : 'Benefício desativado'}
              </Text>
              <View style={[s.row, { marginTop: 10 }]}>
                <Btn title={e.active ? 'Desativar' : 'Ativar'} kind="outline" onPress={() => toggle(e.id)} style={{ flex: 1, marginRight: 8, paddingVertical: 10 }} />
                <Btn title="Remover" kind="danger" onPress={() => remove(e.id)} style={{ flex: 1, paddingVertical: 10 }} />
              </View>
            </View>
          ))}
        </Section>

        <Section title="Histórico de check-ins">
          {history.length ? history.map((c) => (
            <View key={c.id} style={[s.box, { marginBottom: 8 }]}>
              <Text style={{ fontWeight: '700', color: C.text }}>{c.name} · {c.gymName}</Text>
              <Text style={s.muted}>{c.at}</Text>
            </View>
          )) : <Text style={s.muted}>Nenhum check-in dos funcionários ainda.</Text>}
        </Section>
      </ScrollView>
    </View>
  );
}

/* ============================ PAINEL DA ACADEMIA ============================ */
function GymPanel({ gyms, setGyms, checkins }) {
  const gym = gyms.find((g) => g.id === '1');
  const [open, setOpen] = useState(String(gym.allowed.wd ? gym.allowed.wd[0] : ''));
  const [close, setClose] = useState(String(gym.allowed.wd ? gym.allowed.wd[1] : ''));
  const mine = checkins.filter((c) => c.gymId === gym.id);

  const saveHours = () => {
    const a = Number(open);
    const b = Number(close);
    if (open === '' || close === '' || Number.isNaN(a) || Number.isNaN(b) || a < 0 || b > 24 || a >= b) {
      return Alert.alert('Horário inválido', 'Use horas de 0 a 24, com abertura menor que fechamento.');
    }
    setGyms(gyms.map((g) => (g.id === gym.id ? { ...g, allowed: { ...g.allowed, wd: [a, b] } } : g)));
    Alert.alert('Salvo', 'Horário de conveniados (segunda a sexta) atualizado.');
  };

  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Text style={s.h1}>{gym.name}</Text>
        <Text style={[s.muted, { marginTop: 4 }]}>{gym.address} · {gym.city}</Text>

        <View style={[s.row, { marginTop: 16 }]}>
          <View style={[s.stat, { marginRight: 8 }]}>
            <Text style={[s.statNum, { color: C.green }]}>{mine.length}</Text>
            <Text style={s.muted}>Check-ins</Text>
          </View>
          <View style={s.stat}>
            <Text style={[s.statNum, { color: C.pink }]}>{gym.rating.toFixed(1)}</Text>
            <Text style={s.muted}>Avaliação</Text>
          </View>
        </View>

        <Section title="Horário de conveniados (seg a sex)">
          <View style={s.box}>
            <View style={s.row}>
              <TextInput
                style={[s.input, { flex: 1, marginRight: 8 }]} value={open}
                onChangeText={(t) => setOpen(t.replace(/\D/g, ''))}
                keyboardType="numeric" placeholder="abre" placeholderTextColor={C.muted} selectionColor={C.green}
              />
              <TextInput
                style={[s.input, { flex: 1 }]} value={close}
                onChangeText={(t) => setClose(t.replace(/\D/g, ''))}
                keyboardType="numeric" placeholder="fecha" placeholderTextColor={C.muted} selectionColor={C.green}
              />
            </View>
            <Btn title="Salvar horário" onPress={saveHours} style={{ marginTop: 14 }} />
          </View>
        </Section>

        <Section title="Check-ins recebidos">
          {mine.length ? mine.map((c) => (
            <View key={c.id} style={[s.box, { marginBottom: 8 }]}>
              <Text style={{ fontWeight: '700', color: C.text }}>{c.name}</Text>
              <Text style={s.muted}>{c.at}</Text>
            </View>
          )) : <Text style={s.muted}>Nenhum aluno fez check-in ainda.</Text>}
        </Section>
      </ScrollView>
    </View>
  );
}

/* ============================ APP ============================ */
export default function App() {
  const [role, setRole] = useState(null);
  const [logged, setLogged] = useState(null);
  const [gyms, setGyms] = useState(GYMS);
  const [checkins, setCheckins] = useState([]);
  const [favs, setFavs] = useState([]);
  const [employees, setEmployees] = useState([
    { id: '1', name: 'Aluno Demo', email: STUDENT_EMAIL, active: true },
  ]);

  const logout = () => { setLogged(null); setRole(null); };

  let content;
  if (logged === 'student') {
    content = <Student gyms={gyms} checkins={checkins} setCheckins={setCheckins} employees={employees} favs={favs} setFavs={setFavs} />;
  } else if (logged === 'company') {
    content = <Company employees={employees} setEmployees={setEmployees} checkins={checkins} />;
  } else if (logged === 'gym') {
    content = <GymPanel gyms={gyms} setGyms={setGyms} checkins={checkins} />;
  } else if (role) {
    content = <Login role={role} onBack={() => setRole(null)} onLogin={setLogged} />;
  } else {
    content = <Welcome onPick={setRole} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 44 }}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      {logged ? <Header role={logged} onLogout={logout} /> : null}
      {content}
    </View>
  );
}

/* ============================ ESTILOS ============================ */
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },

  logo: { fontSize: 44, fontWeight: '900', color: C.text, letterSpacing: -1 },
  logoLine: { width: 56, height: 4, borderRadius: 2, backgroundColor: C.pink, marginTop: 8 },

  h1: { fontSize: 26, fontWeight: '800', color: C.text, letterSpacing: -0.3 },
  h3: { fontSize: 17, fontWeight: '700', color: C.text, marginTop: 26, marginBottom: 10 },
  body: { fontSize: 15, color: C.text, lineHeight: 22 },
  muted: { fontSize: 13, color: C.muted },
  label: { fontSize: 13, fontWeight: '600', color: C.muted, marginTop: 12, marginBottom: 6 },
  error: { color: C.pink, fontSize: 13, marginTop: 10, fontWeight: '600' },
  link: { color: C.green, fontWeight: '700', fontSize: 15 },

  input: {
    backgroundColor: C.surface2, borderWidth: 1, borderColor: C.border, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: C.text,
  },

  btn: { backgroundColor: C.green, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  btnOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.border },
  btnDanger: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.pink },
  btnText: { fontSize: 15, fontWeight: '800', color: C.onGreen, letterSpacing: 0.2 },

  chip: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, marginRight: 8 },
  chipActive: { backgroundColor: C.green, borderColor: C.green },
  chipText: { fontSize: 13, fontWeight: '600', color: C.text },

  tag: { backgroundColor: C.greenDim, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, marginRight: 8, marginBottom: 8 },
  tagText: { fontSize: 13, fontWeight: '600', color: C.green },
  tagSmall: { backgroundColor: C.pinkDim, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginLeft: 6 },
  tagSmallText: { fontSize: 11, fontWeight: '600', color: C.pink },

  box: { backgroundColor: C.surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: C.border },
  card: { backgroundColor: C.surface, borderRadius: 18, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.border },
  cardTitle: { fontSize: 16, fontWeight: '700', color: C.text },
  badge: { width: 46, height: 46, borderRadius: 14, backgroundColor: C.greenDim, borderWidth: 1, borderColor: C.green, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  badgeText: { color: C.green, fontSize: 20, fontWeight: '900' },

  planCard: { backgroundColor: C.surface, borderRadius: 18, padding: 18, marginTop: 18, borderWidth: 1, borderColor: C.green },
  planDivider: { height: 1, backgroundColor: C.border, marginVertical: 12 },

  stat: { flex: 1, backgroundColor: C.surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: C.border },
  statNum: { fontSize: 26, fontWeight: '900', color: C.text },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: C.bg,
  },
  brand: { fontSize: 20, fontWeight: '900', color: C.text, letterSpacing: -0.5 },
  rolePill: { marginLeft: 10, backgroundColor: C.pinkDim, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  rolePillText: { color: C.pink, fontSize: 11, fontWeight: '800' },

  tabBar: { flexDirection: 'row', backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.border, paddingBottom: 12 },
  tabItem: { flex: 1, alignItems: 'center' },
  tabLine: { width: 28, height: 3, borderRadius: 2, backgroundColor: 'transparent', marginBottom: 10 },
  tabLabel: { fontSize: 12, color: C.muted, paddingBottom: 2 },

  roleCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface,
    borderRadius: 16, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: C.border,
  },
  roleDot: { width: 10, height: 10, borderRadius: 5, marginRight: 14 },
});