import { groups, outcomes, underworld, calculate, leaders } from './scoring.mjs?v=18';

const $ = id => document.getElementById(id);
const colors = ['#7bd9ec', '#f4ad70', '#96d78a', '#f3d37b', '#c4a0ff', '#f69eaa'];
const key = 'clank-catacombs-v1';
const makePlayer = i => ({ name: 'Игрок ' + (i + 1), color: colors[i], outcome: '', values: {} });
const freshGame = () => ({ id: null, players: [makePlayer(0), makePlayer(1)] });
let data = { game: freshGame(), history: [] };
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved?.game?.players?.length && Array.isArray(saved.history)) data = saved;
} catch {}
let selected = 0;
const allPlayers = () => data.entryMode === 'all';
const activeGroups = () => data.game.underworld ? [...groups, underworld] : groups;
const scoreFor = (p, game = data.game) => calculate(p, game.underworld);
let imageUrl;
let imageFile;
const player = () => data.game.players[selected];
const save = () => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    $('notice').textContent = 'Хранилище недоступно. Данные могут пропасть после закрытия страницы.';
    return false;
  }
};
const el = (tag, content, className) => {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
};
const button = (label, action) => {
  const node = el('button', label);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
};
const playerName = (p, i) => p.name.trim() || 'Игрок ' + (i + 1);
const populated = game => game.players.some(p => p.outcome || Object.values(p.values).some(Boolean));
const fmt = date => new Date(date).toLocaleString('ru-RU', {dateStyle:'short', timeStyle:'short'});
const pendingOutcome = (p, score) => !p.outcome || (p.outcome === 'escaped' && !score.artifact);
const displayTotal = (p, s) => pendingOutcome(p, s) ? '—' : s.total;
const pointsBadge = (p, s) => {
  const badge = el('span', displayTotal(p, s), 'vp');
  if (badge.textContent.length > 4) badge.classList.add('long-score');
  badge.setAttribute('aria-label', 'Победные очки: ' + badge.textContent);
  return badge;
};
const scoreArtwork = new Image();
scoreArtwork.src = 'points.svg';
const fieldTokens = {
  artifact: 'artifact', extra: 'artifact', gold: 'coin', small: 'small', large: 'large',
  idols: 'idols', egg: 'egg', map: 'map', cup: 'cup', crowns: 'crowns',
  backpacks: 'backpacks', kits: 'kits', amulets: 'amulets'
};
const rowTokens = { loot: 'coin', market: 'crowns', prisoners: 'prisoners', mastery: 'mastery' };
const token = (id, className = 'token') => {
  const image = el('img', undefined, className);
  image.dataset.token = id;
  image.src = id + '.webp';
  image.alt = '';
  return image;
};

function playerTag(p, i) {
  const name = el('span', playerName(p, i), 'player-tag');
  const dot = el('i', '', 'player-dot');
  dot.style.setProperty('--player', p.color);
  dot.setAttribute('aria-hidden', 'true');
  name.prepend(dot);
  return name;
}

function paintPlayers() {
  $('players').replaceChildren(...data.game.players.map((p, i) => {
    const b = button('', () => {
      selected = i;
      paint();
      $('players').children[i].focus();
    });
    b.append(playerTag(p, i));
    b.setAttribute('aria-pressed', String(i === selected));
    return b;
  }));
  if (data.game.players.length < 6) {
    $('players').append(button('+ Игрок', () => {
      const ps = data.game.players;
      const slot = colors.findIndex(color => !ps.some(p => p.color === color));
      ps.push(makePlayer(slot));
      selected = ps.length - 1;
      save();
      paint();
    }));
  }
  $('remove').hidden = data.game.players.length <= 1;
}

function outcomeMessage(p, score) {
  if (!p.outcome) return 'Укажите исход вылазки, чтобы засчитать очки.';
  if (p.outcome === 'deep') return 'Потеря сознания в недрах — 0 очков.';
  if (p.outcome === 'underworld') return 'Потеря сознания в преисподней — 0 очков.';
  if (!score.artifact) return 'Без артефакта добыча не засчитывается.';
  return score.scores.mastery ? 'Жетон мастерства · +20 очков.' : 'Добыча засчитывается. Жетона мастерства нет.';
}

function paintScores() {
  const ps = data.game.players;
  const scores = ps.map(p => scoreFor(p)), wins = leaders(scores);
  const editors = editedPlayers();
  for (const i of editors) $('outcome-hint-' + i).textContent = outcomeMessage(ps[i], scores[i]);
  // Keep the bottom bar in the same order as the form and the results.
  $('current').replaceChildren(...editors.map(i => {
    const item = el('span', undefined, 'dock-score');
    item.append(playerTag(ps[i], i), pointsBadge(ps[i], scores[i]));
    return item;
  }));
  const pending = ps.some((p, i) => pendingOutcome(p, scores[i]));
  $('winner').textContent = pending ? 'Укажите исходы вылазок и артефакты выбравшихся игроков.'
    : !wins.length ? 'Никто не набрал очков.'
    : wins.length > 1 ? 'Ничья · ' + wins.map(i => playerName(ps[i], i)).join(', ')
    : 'Величайший вор · ' + playerName(ps[wins[0]], wins[0]);
  $('head').replaceChildren();
  const header = $('head').insertRow();
  header.append(el('th', 'Категория'), ...ps.map(playerName).map(name => el('th', name)));
  $('results').replaceChildren();
  const scoreRows = [...activeGroups().map(({ id, label }) => [id, label]), ['mastery', 'Мастерство']];
  for (const [id, label] of [...scoreRows, ['total', 'Всего']]) {
    const row = $('results').insertRow();
    const th = el('th', label);
    th.scope = 'row';
    if (rowTokens[id]) th.prepend(token(rowTokens[id], 'token row-icon'));
    row.append(th);
    scores.forEach((s, i) => {
      const cell = el('td');
      if (id === 'total') cell.append(pointsBadge(ps[i], s));
      else cell.textContent = s.eligible ? s.scores[id] : '—';
      row.append(cell);
    });
  }
  for (const group of activeGroups()) {
    $(group.id + '-subtotal').textContent = allPlayers() ? '' : scores[selected].scores[group.id] + ' очк.';
  }
}

const editedPlayers = () => allPlayers() ? data.game.players.map((_, i) => i) : [selected];

function outcomeEditor(p, i) {
  const item = el('div', undefined, 'outcome-editor');
  const select = el('select');
  select.id = 'outcome-' + i;
  select.append(new Option('Выберите исход', ''), ...outcomes.map(([value, name]) => new Option(name, value)));
  if (data.game.underworld || p.outcome === 'underworld') {
    select.append(new Option('Потерял сознание в преисподней', 'underworld'));
  }
  select.value = p.outcome;
  select.setAttribute('aria-label', 'Исход вылазки · ' + playerName(p, i));
  select.addEventListener('change', () => {
    p.outcome = select.value;
    save();
    paintScores();
  });
  const hint = el('p', '', 'hint');
  hint.id = 'outcome-hint-' + i;
  select.setAttribute('aria-describedby', hint.id);
  if (allPlayers()) item.append(playerTag(p, i));
  item.append(select, hint);
  return item;
}

function pointEditor(p, i, id, name, choices) {
  const item = el('div', undefined, 'point-editor');
  const accessibleName = name + ' · ' + playerName(p, i);
  if (allPlayers()) item.append(playerTag(p, i));
  if (choices) {
    const select = el('select', undefined, 'point-choice');
    select.append(...choices.map(([value, label]) => new Option(label, value)));
    select.value = p.values[id] || 0;
    select.setAttribute('aria-label', accessibleName);
    select.setAttribute('aria-describedby', id + '-help');
    select.addEventListener('change', () => {
      p.values[id] = Number(select.value);
      save();
      paintScores();
    });
    item.append(select);
    return item;
  }
  const input = el('input');
  input.type = 'number';
  input.inputMode = 'numeric';
  input.min = 0;
  input.max = 9999;
  input.placeholder = '0';
  input.value = p.values[id] || '';
  input.setAttribute('aria-label', accessibleName);
  input.setAttribute('aria-describedby', id + '-help');
  const change = value => {
    p.values[id] = Math.min(9999, Math.max(0, Math.trunc(Number(value)) || 0));
    save();
    paintScores();
  };
  input.addEventListener('input', () => change(input.value));
  input.addEventListener('change', () => { input.value = p.values[id] || ''; });
  const step = (symbol, delta, verb) => {
    const b = button(symbol, () => {
      change((p.values[id] || 0) + delta);
      input.value = p.values[id] || '';
    });
    b.setAttribute('aria-label', verb + ' · ' + accessibleName);
    return b;
  };
  const stepper = el('div', undefined, 'stepper');
  stepper.append(step('−', -1, 'Уменьшить'), input, step('+', 1, 'Увеличить'));
  item.append(stepper);
  return item;
}

function buildFields() {
  const fields = $('fields');
  const openGroups = new Map([...fields.querySelectorAll('details')].map(d => [d.dataset.group, d.open]));
  fields.replaceChildren();
  fields.classList.toggle('all-players', allPlayers());
  const editors = editedPlayers();
  const ps = data.game.players;
  const outcome = el('div', undefined, 'outcome');
  const outcomesGrid = el('div', undefined, 'outcomes-grid');
  outcomesGrid.append(...editors.map(i => outcomeEditor(ps[i], i)));
  outcome.append(el('h3', 'Исход вылазки'), outcomesGrid);
  fields.append(outcome);
  for (const group of activeGroups()) {
    const details = el('details');
    details.dataset.group = group.id;
    details.open = openGroups.get(group.id) ?? Boolean(group.open);
    const summary = el('summary', group.label);
    const subtotal = el('span');
    subtotal.id = group.id + '-subtotal';
    summary.append(subtotal);
    const body = el('div', undefined, 'group-body');
    group.fields.forEach(([id, name, help, , choices]) => {
      const row = el('div', undefined, 'field');
      const label = el('div', name, 'field-caption');
      const description = el('small', help);
      description.id = id + '-help';
      label.append(description);
      const heading = el('div', undefined, 'field-heading');
      if (fieldTokens[id]) heading.append(token(fieldTokens[id]));
      heading.append(label);
      const inputs = el('div', undefined, 'points-grid');
      inputs.append(...editors.map(i => pointEditor(ps[i], i, id, name, choices)));
      row.append(heading, inputs);
      body.append(row);
    });
    details.append(summary, body);
    $('fields').append(details);
  }
}

function paint() {
  $('mode-single').setAttribute('aria-pressed', String(!allPlayers()));
  $('mode-all').setAttribute('aria-pressed', String(allPlayers()));
  $('underworld').checked = Boolean(data.game.underworld);
  paintPlayers();
  $('name').value = player().name;
  buildFields();
  paintScores();
}

$('underworld').addEventListener('change', event => {
  data.game.underworld = event.target.checked;
  save();
  paint();
});

for (const mode of ['single', 'all']) {
  $('mode-' + mode).addEventListener('click', () => {
    if (allPlayers() === (mode === 'all')) return;
    data.entryMode = mode;
    save();
    paint();
  });
}

function archive() {
  const game = data.game;
  const existing = data.history.find(entry => entry.game.id === game.id);
  game.id ||= String(Date.now()) + '-' + Math.random().toString(36).slice(2);
  const entry = { date: existing?.date || Date.now(), game: structuredClone(game) };
  if (existing) data.history[data.history.indexOf(existing)] = entry;
  else data.history.unshift(entry);
  data.history.length = Math.min(data.history.length, 60);
  return save();
}

$('sheet').addEventListener('submit', event => event.preventDefault());
$('name').addEventListener('input', () => {
  player().name = $('name').value;
  save();
  paintPlayers();
  buildFields();
  paintScores();
});
$('remove').addEventListener('click', () => {
  if (populated(data.game) && !confirm('Убрать игрока из текущего листа? Чтобы сохранить полный состав, сначала сохраните партию в историю.')) return;
  data.game.players.splice(selected, 1);
  selected = Math.min(selected, data.game.players.length - 1);
  save();
  paint();
});
$('save-game').addEventListener('click', () => {
  if (!populated(data.game)) return;
  if (archive()) $('notice').textContent = 'Партия сохранена.';
});
$('new-game').addEventListener('click', () => {
  if (!confirm('Начать новую партию? Заполненный лист сохранится в истории.')) return;
  if (populated(data.game) && !archive()) return;
  data.game = {
    id: null, underworld: data.game.underworld,
    players: data.game.players.map(p => ({ ...p, outcome: '', values: {} }))
  };
  $('notice').textContent = '';
  save();
  paint();
  window.scrollTo(0, 0);
});

function paintHistory() {
  const list = $('history-list');
  list.replaceChildren();
  if (!data.history.length) list.append(el('p', 'Сохранённых партий пока нет.'));
  for (const entry of data.history) {
    const item = el('article', undefined, 'history-entry');
    item.append(el('h3', fmt(entry.date)), el('p', entry.game.players.map(
      (p, i) => playerName(p, i) + ' · ' + displayTotal(p, scoreFor(p, entry.game))
    ).join('   /   ')));
    const actions = el('div', undefined, 'actions');
    actions.append(button('Открыть', () => {
      if (populated(data.game) && !confirm('Открыть этот лист вместо текущего? Несохранённые изменения будут потеряны.')) return;
      data.game = structuredClone(entry.game);
      selected = 0;
      save();
      paint();
      $('history-dialog').close();
      window.scrollTo(0, 0);
    }), button('Удалить', () => {
      if (!confirm('Удалить запись из истории?')) return;
      data.history.splice(data.history.indexOf(entry), 1);
      save();
      paintHistory();
    }));
    item.append(actions);
    list.append(item);
  }
}

$('history').addEventListener('click', () => {
  paintHistory();
  $('history-dialog').showModal();
});

$('export').addEventListener('click', async () => {
  const logo = document.querySelector('.game-logo');
  await Promise.all([logo, scoreArtwork].map(image => image.decode().catch(() => {})));
  const canvas = el('canvas');
  canvas.width = 1080;
  const ps = data.game.players, scores = ps.map(p => scoreFor(p)), wins = leaders(scores);
  const finished = !ps.some((p, i) => pendingOutcome(p, scores[i]));
  canvas.height = 215 + ps.length * 140;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#171122';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ffd181';
  ctx.fillRect(0, 0, 1080, 9);
  if (logo.naturalWidth) ctx.drawImage(logo, 54, 19, 305, 305 * logo.naturalHeight / logo.naturalWidth);
  else {
    ctx.font = 'bold 64px Georgia';
    ctx.fillText('КЛАНК! Катакомбы', 54, 91);
  }
  ctx.fillStyle = '#90e2d2';
  ctx.font = '30px system-ui';
  ctx.fillText('Итоги партии · ' + fmt(Date.now()), 400, 91);
  ps.forEach((p, i) => {
    const y = 174 + i * 140;
    ctx.fillStyle = '#2c2340';
    ctx.fillRect(54, y, 972, 120);
    ctx.fillStyle = p.color;
    ctx.fillRect(54, y, 6, 120);
    ctx.font = 'bold 36px system-ui';
    ctx.fillText(playerName(p, i) + (finished && wins.includes(i) ? ' ★' : ''), 80, y + 49, 780);
    if (scoreArtwork.naturalWidth) ctx.drawImage(scoreArtwork, 919, y + 5, 76, 76);
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px Georgia';
    ctx.fillStyle = '#fff8df';
    ctx.fillText(displayTotal(p, scores[i]), 957, y + 55, 59);
    ctx.textAlign = 'left';
    ctx.font = '24px system-ui';
    ctx.fillStyle = '#fbefd8';
    const line = scores[i].eligible
      ? 'Добыча ' + scores[i].scores.loot + '   ·   Рынок ' + scores[i].scores.market
        + '   ·   Пленники ' + scores[i].scores.prisoners + '   ·   Карты ' + scores[i].scores.cards
        + '   ·   Мастерство ' + scores[i].scores.mastery
        + (data.game.underworld ? '   ·   Преисподняя ' + scores[i].scores.underworld : '')
      : outcomeMessage(p, scores[i]);
    ctx.fillText(line, 80, y + 91, 910);
  });
  const image = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!image) {
    $('notice').textContent = 'Не удалось создать картинку.';
    return;
  }
  if (imageUrl) URL.revokeObjectURL(imageUrl);
  imageUrl = URL.createObjectURL(image);
  imageFile = new File([image], 'clank-catacombs.png', {type:'image/png'});
  $('preview').src = $('download').href = imageUrl;
  $('share').hidden = !navigator.canShare?.({files:[imageFile]});
  if (!$('image-dialog').open) $('image-dialog').showModal();
});
$('share').addEventListener('click', () => navigator.share({files:[imageFile]}).catch(() => {}));

paint();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../../sw.js').catch(() => {});
