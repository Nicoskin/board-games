import { groups, outcomes, calculate, leaders } from './scoring.mjs';

const $ = id => document.getElementById(id);
const colors = ['#7bd9ec', '#f4ad70', '#96d78a', '#f3d37b', '#c4a0ff', '#f69eaa'];
const scoreRows = [...groups.map(({id, label}) => [id, label]), ['mastery', 'Мастерство']];
const key = 'clank-catacombs-v1';
const makePlayer = i => ({ name: 'Игрок ' + (i + 1), color: colors[i], outcome: '', values: {} });
const freshGame = () => ({ id: null, players: [makePlayer(0), makePlayer(1)] });
let data = { game: freshGame(), history: [] };
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved?.game?.players?.length && Array.isArray(saved.history)) data = saved;
} catch {}
let selected = 0;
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
const pendingOutcome = p => !p.outcome || (p.outcome === 'escaped' && !p.values.artifact);
const displayTotal = (p, s) => pendingOutcome(p) ? '—' : s.total;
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

function paintPlayers() {
  $('players').replaceChildren(...data.game.players.map((p, i) => {
    const b = button(playerName(p, i), () => {
      selected = i;
      paint();
      $('players').children[i].focus();
    });
    const dot = el('i', '', 'player-dot');
    dot.style.setProperty('--player', p.color);
    b.prepend(dot);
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
  if (!p.values.artifact) return 'Без артефакта добыча не засчитывается.';
  return score.scores.mastery ? 'Жетон мастерства · +20 очков.' : 'Добыча засчитывается. Жетона мастерства нет.';
}

function paintScores() {
  const ps = data.game.players;
  const scores = ps.map(calculate), wins = leaders(ps, scores);
  const result = scores[selected];
  $('outcome-hint').textContent = outcomeMessage(player(), result);
  $('current').textContent = playerName(player(), selected);
  $('current-score').textContent = displayTotal(player(), result);
  $('current-score').setAttribute('aria-label', 'Победные очки: ' + displayTotal(player(), result));
  const pending = ps.some(pendingOutcome);
  $('winner').textContent = pending ? 'Укажите исходы вылазок и артефакты выбравшихся игроков.'
    : !wins.length ? 'Никто не набрал очков.'
    : wins.length > 1 ? 'Ничья · ' + wins.map(i => playerName(ps[i], i)).join(', ')
    : 'Величайший вор · ' + playerName(ps[wins[0]], wins[0]);
  $('head').replaceChildren();
  const header = $('head').insertRow();
  header.append(el('th', 'Категория'), ...ps.map(playerName).map(name => el('th', name)));
  $('results').replaceChildren();
  for (const [id, label] of [...scoreRows, ['total', 'Всего']]) {
    const row = $('results').insertRow();
    const th = el('th', label);
    th.scope = 'row';
    if (rowTokens[id]) th.prepend(token(rowTokens[id], 'token row-icon'));
    row.append(th);
    scores.forEach((s, i) => {
      const cell = el('td');
      if (id === 'total') cell.append(el('span', displayTotal(ps[i], s), 'vp'));
      else cell.textContent = s.eligible ? s.scores[id] : '—';
      row.append(cell);
    });
  }
  for (const group of groups) $(group.id + '-subtotal').textContent = result.scores[group.id] + ' очк.';
}

function buildFields() {
  const outcome = el('div', undefined, 'outcome');
  const label = el('label', 'Исход вылазки');
  label.htmlFor = 'outcome';
  const select = el('select');
  select.id = 'outcome';
  select.append(new Option('Выберите исход', ''), ...outcomes.map(([value, name]) => new Option(name, value)));
  select.addEventListener('change', () => {
    player().outcome = select.value;
    save();
    paintScores();
  });
  const hint = el('p', '', 'hint');
  hint.id = 'outcome-hint';
  outcome.append(label, select, hint);
  $('fields').append(outcome);
  for (const group of groups) {
    const details = el('details');
    details.open = Boolean(group.open);
    const summary = el('summary', group.label);
    const subtotal = el('span');
    subtotal.id = group.id + '-subtotal';
    summary.append(subtotal);
    const body = el('div', undefined, 'group-body');
    group.fields.forEach(([id, name, help]) => {
      const row = el('div', undefined, 'field');
      const label = el('label', name);
      label.htmlFor = id;
      const description = el('small', help);
      description.id = id + '-help';
      label.append(description);
      const input = el('input');
      input.id = id;
      input.type = 'number';
      input.inputMode = 'numeric';
      input.min = 0;
      input.max = 9999;
      input.placeholder = '0';
      input.setAttribute('aria-describedby', description.id);
      const change = value => {
        player().values[id] = Math.min(9999, Math.max(0, Math.trunc(Number(value)) || 0));
        save();
        paintScores();
      };
      input.addEventListener('input', () => change(input.value));
      input.addEventListener('change', () => { input.value = player().values[id] || ''; });
      const stepper = el('div', undefined, 'stepper');
      const step = (symbol, delta, verb) => {
        const b = button(symbol, () => {
          change((player().values[id] || 0) + delta);
          input.value = player().values[id] || '';
        });
        b.setAttribute('aria-label', verb + ' · ' + name);
        return b;
      };
      stepper.append(step('−', -1, 'Уменьшить'), input, step('+', 1, 'Увеличить'));
      if (fieldTokens[id]) row.append(token(fieldTokens[id]));
      row.append(label, stepper);
      body.append(row);
    });
    details.append(summary, body);
    $('fields').append(details);
  }
}

function paint() {
  paintPlayers();
  $('name').value = player().name;
  $('outcome').value = player().outcome;
  for (const group of groups) for (const [id] of group.fields) $(id).value = player().values[id] || '';
  paintScores();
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
  data.game = { id: null, players: data.game.players.map(p => ({ ...p, outcome: '', values: {} })) };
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
      (p, i) => playerName(p, i) + ' · ' + displayTotal(p, calculate(p))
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
  await logo.decode().catch(() => {});
  const canvas = el('canvas');
  canvas.width = 1080;
  const ps = data.game.players, scores = ps.map(calculate), wins = leaders(ps, scores);
  const finished = !ps.some(pendingOutcome);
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
    const badge = [[887,15],[981,15],[997,30],[997,55],[981,70],[887,70],[871,55],[871,30]];
    const shade = ctx.createLinearGradient(871, y + 15, 997, y + 70);
    shade.addColorStop(0, '#629f62');
    shade.addColorStop(1, '#164832');
    ctx.beginPath();
    badge.forEach(([x, offset], j) => j ? ctx.lineTo(x, y + offset) : ctx.moveTo(x, y + offset));
    ctx.closePath();
    ctx.fillStyle = shade;
    ctx.fill();
    ctx.strokeStyle = '#a1cd83';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px Georgia';
    ctx.fillStyle = '#fff8df';
    ctx.fillText(displayTotal(p, scores[i]), 934, y + 53, 105);
    ctx.textAlign = 'left';
    ctx.font = '24px system-ui';
    ctx.fillStyle = '#fbefd8';
    const line = scores[i].eligible
      ? 'Добыча ' + scores[i].scores.loot + '   ·   Рынок ' + scores[i].scores.market
        + '   ·   Пленники ' + scores[i].scores.prisoners + '   ·   Карты ' + scores[i].scores.cards
        + '   ·   Мастерство ' + scores[i].scores.mastery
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

buildFields();
paint();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../../sw.js').catch(() => {});
