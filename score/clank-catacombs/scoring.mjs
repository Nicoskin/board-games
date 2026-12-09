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
    ['cardPoints', 'Очки за карты', 'Очки за карты колоды, руки, сброса и лодки. Карты судьбы внесите отдельно'],
    ['tomes', 'Тайные фолианты', 'Количество карт, включая те, что считаются фолиантами. Книги мёртвых внесите отдельно']
  ] }
];
export const outcomes = [
  ['escaped', 'Выбрался с артефактом'],
  ['safe', 'Потерял сознание в безопасной зоне'],
  ['deep', 'Потерял сознание в недрах']
];

export const underworld = {
  id: 'underworld', label: 'Преисподняя', fields: [
    ['cerberus', 'Трофей Цербера', 'Бонусный артефакт на 3 очка. В поля артефактов его не заносите', 0,
      [[0, 'Нет'], [1, 'Есть']]],
    ['enhancer', 'Усилитель артефакта', 'Умножает ценность самого дорогого артефакта с округлением вверх', 0,
      [[0, 'Нет'], [1.5, '×1,5'], [2, '×2']]],
    ['silver', 'Сребреники', 'Сумма номиналов без заначек', 1],
    ['stash', 'Заначки', 'По 4 очка за неиспользованный жетон', 4],
    ['deadBook', 'Книги мёртвых', 'По 5 очков. Считаются «Тайными фолиантами»', 5],
    ['chute', 'Жёлобы в преисподнюю', 'По 1 очку за неиспользованный жетон', 1],
    ['darkIron', 'Слитки тёмного железа', 'По 2 очка за неиспользованный жетон', 2],
    ['faithful', 'Верные', 'По 1 очку за пленника', 1],
    ['myrmidon', 'Призрачные мирмидоны', 'По 1 очку за пленника', 1],
    ['archivist', 'Имп-архивариус', 'Очки за каждый фолиант, включая Книги мёртвых', 0,
      [[0, 'Нет'], [3, '3 за фолиант'], [4, '4 за фолиант']]],
    ['lantern', 'Речные фонари', 'По 5 очков. Оставшиеся сребреники внесите отдельно', 5],
    ['gloves', 'Перчатки судьбы', 'По 6 очков', 6],
    ['boat', 'Речная лодка', '8 очков за жетон', 8, [[0, 'Нет'], [1, 'Есть']]],
    ['boatCards', 'Карты под лодкой', 'Количество карт. Их очки добавьте в «Карты», а фолианты внесите в число фолиантов'],
    ['windBoots', 'Сапоги ветра', 'По 1 очку', 1],
    ['jesterHat', 'Шутовской колпак', 'Считается короной. Даёт 7 очков за каждое «Препятствие»', 0, [[0, 'Нет'], [1, 'Есть']]],
    ['stumbles', 'Карты «Препятствие»', 'Количество, включая карты под лодкой'],
    ['fate', 'Очки за карты судьбы', 'Сумма очков по условиям ваших карт судьбы']
  ]
};

function bestArtifact(player, withUnderworld) {
  const { artifact = 0, cerberus = 0 } = player.values;
  return Math.max(artifact, withUnderworld && cerberus ? 3 : 0);
}

export function calculate(player, withUnderworld = false) {
  const values = player.values;
  const n = key => values[key] || 0;
  const fixed = group => group.fields.reduce(
    (total, [key, , , rate]) => total + n(key) * (rate || 0), 0
  );
  const prisonerCount = groups.find(group => group.id === 'prisoners').fields
    .filter(([key]) => key !== 'shrines').reduce((total, [key]) => total + n(key), 0)
    + (withUnderworld ? n('faithful') + n('myrmidon') : 0);
  const artifact = bestArtifact(player, withUnderworld);
  const mastery = player.outcome === 'escaped' && artifact > 0 ? 20 : 0;
  const tomes = n('tomes') + (withUnderworld ? n('deadBook') : 0);
  const enhancer = withUnderworld && [1.5, 2].includes(n('enhancer')) ? n('enhancer') : 1;
  const enhancedArtifact = Math.ceil(artifact * enhancer);
  const scores = {
    loot: n('artifact') + n('extra') + n('gold') + fixed(groups[0]),
    market: n('crowns') + n('other') + fixed(groups[1]),
    prisoners: fixed(groups[2]) + n('warrior') * prisonerCount + n('monk') * n('shrines')
      + (mastery ? 5 * n('mayor') : 0) + (n('idols') || n('monkey') ? 5 * n('primatologist') : 0)
      + (n('crowns') || (withUnderworld && n('jesterHat')) ? 5 * n('royal') : 0)
      + (tomes >= 2 ? 5 * n('sorceress') : 0),
    cards: n('cardPoints'),
    mastery
  };
  if (withUnderworld) {
    scores.underworld = fixed(underworld) + (n('cerberus') ? 3 : 0)
      + enhancedArtifact - artifact + n('archivist') * tomes
      + (n('boat') ? n('boatCards') : 0) + (n('jesterHat') ? 7 * n('stumbles') : 0) + n('fate');
  }
  const eligible = artifact > 0 && ['escaped', 'safe'].includes(player.outcome);
  return { scores, eligible, artifact, enhancedArtifact, total: eligible ? Object.values(scores).reduce((a, b) => a + b, 0) : 0 };
}

export function leaders(scores) {
  const compare = (a, b) => b.total - a.total || b.enhancedArtifact - a.enhancedArtifact || b.artifact - a.artifact;
  const ranked = scores.map((score, index) => ({ index, ...score }))
    .filter(p => p.eligible).sort(compare);
  const first = ranked[0];
  return first ? ranked.filter(p => compare(p, first) === 0).map(p => p.index) : [];
}
