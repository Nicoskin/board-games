export const groups = [
  { id: 'loot', label: 'Добыча и золото', open: true, fields: [
    ['artifact', 'Самый ценный артефакт', 'Для допуска к подсчёту и разрешения ничьей'],
    ['extra', 'Дополнительные артефакты', 'Сумма очков, без самого ценного'],
    ['gold', 'Оставшееся золото', 'Сумма номиналов монет'],
    ['small', 'Сокровища', 'По 2 золота за жетон', 2],
    ['large', 'Большие сокровища', 'По 5 золота за жетон', 5],
    ['idols', 'Обезьяньи идолы', 'По 5 очков. Мартышкобот вводится в пленниках', 5],
    ['egg', 'Драконьи яйца', 'По 3 очка', 3],
    ['map', 'Карты катакомб', 'По 5 очков', 5],
    ['cup', 'Чаши', 'По 7 очков', 7]
  ] },
  { id: 'market', label: 'Товары с рынка', fields: [
    ['crowns', 'Короны', 'Сумма очков на жетонах'],
    ['backpacks', 'Рюкзаки', 'По 5 очков', 5],
    ['kits', 'Наборы взломщика', 'По 2 очка', 2],
    ['amulets', 'Кровавые амулеты', 'По 7 очков', 7],
    ['other', 'Прочие жетоны', 'Сумма очков, например за плащ из дополнения']
  ] },
  { id: 'prisoners', label: 'Пленники', fields: [
    ['adventurer', 'Авантюристы', 'По 3 очка', 3],
    ['barbarian', 'Варвары', 'По 2 очка', 2],
    ['warrior', 'Воины', 'Каждый считает всех ваших пленников, включая себя'],
    ['monkey', 'Золотой Мартышкобот', 'По 3 очка. Считается идолом для бонусов', 3],
    ['peasant', 'Крестьяне', 'По 2 очка', 2],
    ['monk', 'Монахи', 'Каждый считает ваши отмеченные дорожные святилища'],
    ['mayor', 'Мэры', 'По 5 очков при наличии жетона мастерства'],
    ['haunted', 'Преследуемые призраками', 'По 3 очка', 3],
    ['primatologist', 'Приматологи', 'По 5 очков, если есть идол или Мартышкобот'],
    ['royal', 'Принцы и принцессы', 'По 5 очков при наличии короны'],
    ['priest', 'Священники', 'По 2 очка', 2],
    ['sorceress', 'Чародейки', 'По 5 очков за каждую при наличии двух или более «Тайных фолиантов»'],
    ['shrines', 'Дорожные святилища', 'Сколько святилищ вы отметили']
  ] },
  { id: 'cards', label: 'Карты', fields: [
    ['cardPoints', 'Очки за карты', 'Сложите очки всех карт в руке, колоде и сбросе, включая бонусы и фолианты'],
    ['tomes', 'Тайные фолианты', 'Количество карт нужно для бонуса Чародейки']
  ] }
];
export const outcomes = [
  ['escaped', 'Выбрался с артефактом'],
  ['safe', 'Потерял сознание в безопасной зоне'],
  ['deep', 'Потерял сознание в недрах']
];

export function calculate(player) {
  const values = player.values;
  const n = key => values[key] || 0;
  const fixed = id => groups.find(group => group.id === id).fields.reduce(
    (total, [key, , , rate]) => total + n(key) * (rate || 0), 0
  );
  const prisonerCount = groups.find(group => group.id === 'prisoners').fields
    .filter(([key]) => key !== 'shrines').reduce((total, [key]) => total + n(key), 0);
  const mastery = player.outcome === 'escaped' && n('artifact') > 0 ? 20 : 0;
  const scores = {
    loot: n('artifact') + n('extra') + n('gold') + fixed('loot'),
    market: n('crowns') + n('other') + fixed('market'),
    prisoners: fixed('prisoners') + n('warrior') * prisonerCount + n('monk') * n('shrines')
      + (mastery ? 5 * n('mayor') : 0) + (n('idols') || n('monkey') ? 5 * n('primatologist') : 0)
      + (n('crowns') ? 5 * n('royal') : 0) + (n('tomes') >= 2 ? 5 * n('sorceress') : 0),
    cards: n('cardPoints'),
    mastery
  };
  const eligible = n('artifact') > 0 && ['escaped', 'safe'].includes(player.outcome);
  return { scores, eligible, total: eligible ? Object.values(scores).reduce((a, b) => a + b, 0) : 0 };
}

export function leaders(players, scores) {
  const ranked = players.map((player, index) => ({
    index, ...scores[index], artifact: player.values.artifact || 0
  })).filter(p => p.eligible).sort((a, b) => b.total - a.total || b.artifact - a.artifact);
  const first = ranked[0];
  return first ? ranked.filter(p => p.total === first.total && p.artifact === first.artifact).map(p => p.index) : [];
}
