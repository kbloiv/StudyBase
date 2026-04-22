// ── NAVIGATION ──
function showPanel(id, btn) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.getElementById('panel-' + id).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  if (btn) {
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(b => { if (b.getAttribute('onclick') && b.getAttribute('onclick').includes(id)) b.classList.add('active'); });
  }
  document.getElementById('sidebar').classList.remove('open');
}

// ── TOAST ──
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2000);
}

// ── NOTES ──
let notes = JSON.parse(localStorage.getItem('sb_notes') || '[]');
let currentNote = null;

function renderNotesList() {
  const el = document.getElementById('notes-list');
  el.innerHTML = '';
  notes.forEach((n, i) => {
    const div = document.createElement('div');
    div.className = 'note-item' + (currentNote === i ? ' active' : '');
    div.innerHTML = `<div class="note-item-title">${n.title || 'Sem título'}</div><div class="note-item-date">${n.date || ''}</div>`;
    div.onclick = () => loadNote(i);
    el.appendChild(div);
  });
}

function loadNote(i) {
  currentNote = i;
  document.getElementById('note-title-input').value = notes[i].title || '';
  document.getElementById('note-body').value = notes[i].body || '';
  renderNotesList();
}

function newNote() {
  const n = { title: '', body: '', date: new Date().toLocaleDateString('pt-BR') };
  notes.unshift(n);
  saveNotes();
  loadNote(0);
}

function saveCurrentNote() {
  if (currentNote === null) return;
  notes[currentNote].title = document.getElementById('note-title-input').value;
  notes[currentNote].body = document.getElementById('note-body').value;
  notes[currentNote].date = new Date().toLocaleDateString('pt-BR');
  saveNotes();
  document.getElementById('save-info').textContent = 'Salvo em ' + new Date().toLocaleTimeString('pt-BR');
}

function deleteNote() {
  if (currentNote === null) return;
  if (!confirm('Deletar esta nota?')) return;
  notes.splice(currentNote, 1);
  currentNote = null;
  document.getElementById('note-title-input').value = '';
  document.getElementById('note-body').value = '';
  saveNotes();
}

function saveNotes() {
  localStorage.setItem('sb_notes', JSON.stringify(notes));
  renderNotesList();
}

renderNotesList();
if (notes.length === 0) newNote();
else loadNote(0);

// ── TIMER ──
const modeTimes = { pomo: 25*60, short: 5*60, long: 20*60, custom: 25*60 };
let timerMode = 'pomo', timerTotal = 25*60, timerLeft = 25*60;
let timerInterval = null, timerRunning = false;
let pomoCount = 0, focusSeconds = 0;
const circumference = 2 * Math.PI * 135;

function setMode(m) {
  timerMode = m;
  document.querySelectorAll('.timer-mode-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('mode-' + m).classList.add('active');
  if (m === 'custom') {
    const min = parseInt(prompt('Quantos minutos?', '25')) || 25;
    modeTimes.custom = min * 60;
  }
  resetTimer();
}

function updateDisplay() {
  const m = String(Math.floor(timerLeft / 60)).padStart(2, '0');
  const s = String(timerLeft % 60).padStart(2, '0');
  document.getElementById('timer-display').textContent = m + ':' + s;
  const prog = (timerLeft / timerTotal) * circumference;
  document.getElementById('timer-circle').style.strokeDashoffset = circumference - prog;
}

function toggleTimer() {
  if (timerRunning) {
    clearInterval(timerInterval); timerRunning = false;
    document.getElementById('timer-start-btn').textContent = '▶ Continuar';
  } else {
    timerRunning = true;
    document.getElementById('timer-start-btn').textContent = '⏸ Pausar';
    timerInterval = setInterval(() => {
      if (timerLeft <= 0) {
        clearInterval(timerInterval); timerRunning = false;
        document.getElementById('timer-start-btn').textContent = '▶ Iniciar';
        if (timerMode === 'pomo') {
          pomoCount++;
          focusSeconds += timerTotal;
          document.getElementById('pomo-count').textContent = pomoCount;
          document.getElementById('focus-time').textContent = Math.floor(focusSeconds/60) + 'min';
        }
        toast(timerMode === 'pomo' ? '🍅 Pomodoro concluído! Faça uma pausa.' : '⏰ Pausa encerrada! Hora de focar.');
        try { const a = new AudioContext(); const o = a.createOscillator(); o.connect(a.destination); o.frequency.value=880; o.start(); o.stop(a.currentTime+0.3); } catch(e){}
        return;
      }
      timerLeft--;
      updateDisplay();
    }, 1000);
  }
}

function resetTimer() {
  clearInterval(timerInterval); timerRunning = false;
  timerTotal = modeTimes[timerMode]; timerLeft = timerTotal;
  document.getElementById('timer-start-btn').textContent = '▶ Iniciar';
  updateDisplay();
}

resetTimer();

// ── CALCULATOR ──
let calcExpr = '';

function calcKey(v) { calcExpr += v; document.getElementById('calc-expr').textContent = calcExpr; try { const r = eval(calcExpr.replace(/sin/g,'Math.sin').replace(/cos/g,'Math.cos').replace(/tan/g,'Math.tan')); document.getElementById('calc-result').textContent = isNaN(r) ? '' : +r.toFixed(10); } catch(e){} }
function calcClear() { calcExpr = ''; document.getElementById('calc-expr').textContent = ''; document.getElementById('calc-result').textContent = '0'; }
function calcEqual() { try { let r = eval(calcExpr.replace(/sin/g,'Math.sin').replace(/cos/g,'Math.cos').replace(/tan/g,'Math.tan')); r = +r.toFixed(10); document.getElementById('calc-result').textContent = r; calcExpr = String(r); document.getElementById('calc-expr').textContent = ''; } catch(e) { document.getElementById('calc-result').textContent = 'Erro'; calcExpr = ''; } }

// ── CONVERTER ──
const convData = {
  length: { units: ['m','km','cm','mm','mi','ft','in'], factors: { m:1, km:1000, cm:0.01, mm:0.001, mi:1609.34, ft:0.3048, in:0.0254 } },
  weight: { units: ['kg','g','mg','t','lb','oz'], factors: { kg:1, g:0.001, mg:0.000001, t:1000, lb:0.453592, oz:0.0283495 } },
  area:   { units: ['m²','km²','cm²','ha','ft²','mi²'], factors: { 'm²':1,'km²':1e6,'cm²':0.0001,'ha':10000,'ft²':0.092903,'mi²':2.59e6 } },
  temp: null
};
let convType = 'length';

function setConvType(t, btn) {
  convType = t;
  document.querySelectorAll('.conv-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const from = document.getElementById('conv-from');
  const to = document.getElementById('conv-to');
  from.innerHTML = to.innerHTML = '';
  if (t === 'temp') {
    ['°C','°F','K'].forEach(u => { from.add(new Option(u,u)); to.add(new Option(u,u)); });
    to.value = '°F';
  } else {
    convData[t].units.forEach(u => { from.add(new Option(u,u)); to.add(new Option(u,u)); });
    to.value = convData[t].units[1];
  }
  doConvert();
}

function doConvert() {
  const val = parseFloat(document.getElementById('conv-in').value);
  const from = document.getElementById('conv-from').value;
  const to = document.getElementById('conv-to').value;
  if (isNaN(val)) { document.getElementById('conv-out').textContent = '—'; return; }
  let result;
  if (convType === 'temp') {
    let c;
    if (from === '°C') c = val;
    else if (from === '°F') c = (val-32)*5/9;
    else c = val - 273.15;
    if (to === '°C') result = c;
    else if (to === '°F') result = c*9/5+32;
    else result = c + 273.15;
  } else {
    const f = convData[convType].factors;
    result = val * f[from] / f[to];
  }
  document.getElementById('conv-out').textContent = +result.toFixed(6) + ' ' + to;
}

setConvType('length', document.querySelector('.conv-tab'));

// ── PASSWORD ──
function genPassword() {
  const len = parseInt(document.getElementById('pass-len').value);
  let chars = '';
  if (document.getElementById('p-upper').checked) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (document.getElementById('p-lower').checked) chars += 'abcdefghijklmnopqrstuvwxyz';
  if (document.getElementById('p-num').checked) chars += '0123456789';
  if (document.getElementById('p-sym').checked) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
  if (!chars) { toast('Selecione ao menos um tipo!'); return; }
  let pass = '';
  for (let i = 0; i < len; i++) pass += chars[Math.floor(Math.random()*chars.length)];
  document.getElementById('pass-out').textContent = pass;
}

function copyPass() {
  const t = document.getElementById('pass-out').textContent;
  if (t === 'Clique em Gerar') return;
  navigator.clipboard.writeText(t).then(() => toast('✅ Senha copiada!')).catch(() => {});
}

// ── CHEATSHEETS ──
function setCheat(id, btn) {
  document.querySelectorAll('.cheat-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('cheat-' + id).classList.add('active');
  document.querySelectorAll('.cheat-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function copyCode(btn) {
  const code = btn.closest('.cheat-card').querySelector('.cheat-code').textContent;
  navigator.clipboard.writeText(code).then(() => { btn.textContent = '✓ copiado'; setTimeout(() => btn.textContent = 'copiar', 1500); }).catch(() => {});
}

// ── MODELS ──
const modelData = {
  relatorio: {
    title: '📋 Modelo — Relatório Técnico',
    body: `Estrutura padrão para relatórios técnicos do IFPI:`,
    template: `INSTITUTO FEDERAL DO PIAUÍ
Curso Técnico em Informática Integrado ao Médio

RELATÓRIO TÉCNICO
[Título do Projeto/Experimento]

1. IDENTIFICAÇÃO
   Aluno(s):
   Disciplina:
   Professor:
   Data:

2. OBJETIVO
   [Descreva o que o trabalho pretende alcançar]

3. INTRODUÇÃO
   [Contextualização do tema. 1-2 parágrafos]

4. FUNDAMENTAÇÃO TEÓRICA
   [Conceitos e teorias que embasam o trabalho]

5. MATERIAIS E MÉTODOS
   [O que foi utilizado e como foi desenvolvido]

6. RESULTADOS E DISCUSSÃO
   [Apresente os resultados obtidos e análise]

7. CONCLUSÃO
   [Síntese dos aprendizados e resultados]

8. REFERÊNCIAS
   [SOBRENOME, Nome. Título. Local: Editora, Ano.]`
  },
  fichamento: {
    title: '📚 Modelo — Fichamento Bibliográfico',
    body: `Estrutura para fichamento de obras acadêmicas:`,
    template: `FICHAMENTO BIBLIOGRÁFICO

REFERÊNCIA COMPLETA (ABNT):
SOBRENOME, Nome. Título da obra: subtítulo. Edição.
Local: Editora, Ano. Nº p.

PALAVRAS-CHAVE:
[3 a 5 termos relacionados ao conteúdo]

RESUMO DO AUTOR:
[Síntese dos principais argumentos e ideias
defendidas pelo autor. 1-3 parágrafos.]

CITAÇÕES RELEVANTES:
1. "Citação literal" (p. XX)
2. "Outra citação importante" (p. XX)

COMENTÁRIOS E CRÍTICA:
[Sua análise pessoal sobre a obra.
Pontos fortes, fracos e relevância.]

FICHADO POR: ___________________
DATA: ___________________________`
  },
  resenha: {
    title: '✍️ Modelo — Resenha Crítica',
    body: `Estrutura para resenha crítica acadêmica:`,
    template: `RESENHA CRÍTICA

REFERÊNCIA:
[Referência completa em ABNT]

APRESENTAÇÃO DA OBRA:
[Quem é o autor, qual a área de atuação,
contexto de publicação da obra]

SÍNTESE DO CONTEÚDO:
[Resumo dos principais pontos e argumentos
apresentados na obra. Seja objetivo.]

AVALIAÇÃO CRÍTICA:
[Analise: a obra atinge seu objetivo?
Os argumentos são sólidos? A metodologia é adequada?
Quais as contribuições para a área?]

CONCLUSÃO:
[Para quem a obra é indicada?
Qual sua relevância acadêmica?]

Autor da resenha: ________________
Data: ____________________________`
  },
  slides: {
    title: '🖼️ Roteiro de Slides para Apresentação',
    body: `Estrutura recomendada para apresentações acadêmicas:`,
    template: `ROTEIRO DE APRESENTAÇÃO

SLIDE 1 — CAPA
  • Título do trabalho
  • Nome dos integrantes
  • Instituição, disciplina e data

SLIDE 2 — SUMÁRIO
  • Lista dos tópicos que serão abordados

SLIDES 3-4 — INTRODUÇÃO
  • Contextualização do tema
  • Problema/questão central
  • Objetivos

SLIDES 5-8 — DESENVOLVIMENTO
  • Fundamentação teórica (2-3 slides)
  • Metodologia ou resultados

SLIDE 9 — RESULTADOS/DISCUSSÃO
  • Use gráficos, tabelas ou imagens
  • Seja visual e direto

SLIDE 10 — CONCLUSÃO
  • Síntese dos resultados
  • Respostas aos objetivos

SLIDE 11 — REFERÊNCIAS
  • Fontes consultadas em ABNT

DICA: Máximo 7 linhas por slide. Use imagens.`
  },
  plano: {
    title: '🗓️ Plano de Estudos Semanal',
    body: `Template para organização semanal de estudos:`,
    template: `PLANO DE ESTUDOS — SEMANA: ___/___/2026

          SEG   TER   QUA   QUI   SEX   SAB
07-09h   [   ] [   ] [   ] [   ] [   ] [   ]
09-11h   [   ] [   ] [   ] [   ] [   ] [   ]
14-16h   [   ] [   ] [   ] [   ] [   ] [   ]
16-18h   [   ] [   ] [   ] [   ] [   ] [   ]
19-21h   [   ] [   ] [   ] [   ] [   ] [   ]

METAS DA SEMANA:
□ ______________________________
□ ______________________________
□ ______________________________

PRIORIDADES:
1. _____________________________
2. _____________________________
3. _____________________________

REVISÃO DO FIM DE SEMANA:
O que cumpri: _________________
O que ficou pendente: __________
Ajuste para próxima semana: ____`
  },
  ata: {
    title: '📎 Modelo — Ata de Reunião',
    body: `Registro formal de reuniões de grupo:`,
    template: `ATA DE REUNIÃO

DATA: ___/___/2026    HORA INÍCIO: ___:___    FIM: ___:___
LOCAL: __________________________

PARTICIPANTES:
1. _____________________________
2. _____________________________
3. _____________________________

PAUTA:
1. ___________________________
2. ___________________________
3. ___________________________

DISCUSSÕES E DECISÕES:
—————————————————————————
Ponto 1: [Resumo da discussão]
Decisão: [O que foi decidido]
Responsável: ___  Prazo: ___/__

Ponto 2: [Resumo da discussão]
Decisão: [O que foi decidido]
Responsável: ___  Prazo: ___/__
—————————————————————————

PRÓXIMA REUNIÃO:
Data: ___/___    Local: _________
Pauta prévia: __________________

Secretário(a): _________________`
  }
};

function openModel(id) {
  const d = modelData[id];
  document.getElementById('modal-title').textContent = d.title;
  document.getElementById('modal-body').innerHTML = `
    <p>${d.body}</p>
    <pre class="model-template">${d.template}</pre>
    <button class="btn-download-tpl" onclick="downloadTemplate('${id}')">⬇ Baixar como .txt</button>
  `;
  document.getElementById('modal-overlay').classList.add('open');
}

function closeModal() { document.getElementById('modal-overlay').classList.remove('open'); }

function downloadTemplate(id) {
  const d = modelData[id];
  const blob = new Blob([d.template], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = id + '_template.txt';
  a.click();
  toast('✅ Download iniciado!');
}

// ── KEYBOARD ──
document.addEventListener('keydown', e => {
  if (document.getElementById('panel-tools').classList.contains('active')) {
    if (e.key >= '0' && e.key <= '9') calcKey(e.key);
    if (e.key === 'Enter') calcEqual();
    if (e.key === 'Backspace') { calcExpr = calcExpr.slice(0,-1); document.getElementById('calc-expr').textContent = calcExpr; }
    if (e.key === 'Escape') calcClear();
  }
});