import { english, labels } from './labels.js';

const tips = {
  'Le jeu choisit et s’ajuste pour rester fluide': 'Automatically adjusts for smooth play',
  'PC modeste : moins de décor, image fluide': 'Less scenery for smoother play on older PCs',
  'PC courant': 'For everyday PCs',
  'Carte graphique dédiée : tout au maximum': 'Maximum detail for dedicated graphics cards',
  'La plus fluide, chauffe le moins': 'Smoothest, with less heat',
  'Plus nette, pour un téléphone récent': 'Sharper graphics for recent phones',
  'Haut de gamme seulement': 'For high-end phones',
  'Terrifié : sa peur multiplie tes points': 'His fear multiplies your points',
  'À fond avec toi : il a peu peur mais s’enflamme vite': 'Fearless and easily excited',
  'Vieille école : dur à impressionner, il vaut cher': 'Hard to impress, worth more points',
  'Ses phrases s’affichent en bulle': 'Show passenger speech bubbles',
  'Le son seulement, écran plus propre': 'Audio only',
  'L’écran habituel': 'Standard display',
  'Un bandeau pour ton public ; argent et numéro de plaque cachés': 'Show a stream banner and hide money and plate numbers'
};

// Translate the variable parts too, without changing a score, a plate or a challenge URL.
function englishMessage(text) {
  const en = key => translate(key, false);
  const route = text.match(/^(.+?) ضد (.+?)! · (\d+) .+ te défie$/);
  if (route) return en(route[1]) + ' vs ' + en(route[2]) + ' · Challenge from ' + route[3];
  if (text.startsWith('♫ الراديو: تحية')) return '♫ A shout-out to the driver of that spotless car!';
  if (text.includes('؟ نعمّرهالك خويا')) return 'Filling up · ' + en(text.split('؟')[0]);
  if (text.includes('رادار! لو')) return text.replace(/^.+ · (\d+) au lieu de (\d+) : .+$/, 'Speed camera! $1 in a $2 zone. The next checkpoint has your plate.');
  if (text.includes('جيهة ')) {
    const [, event, place] = text.match(/^(.+?) جي?هة (.+?)،/) || [];
    if (place) return (event.startsWith('حادث') ? 'Accident near ' : event.startsWith('الطريق') ? 'Slow traffic near ' : 'Gridlock near ') + en(place);
  }
  if (text.includes(' · Des fous du volant')) return 'Flash your lights or honk to race to ' + text.split(' à ').pop().replace(/ \?$/, '');
  if (text.includes(' · Le premier est arrivé')) return 'The leader has finished. Keep going!';
  if (text.includes(' · Éloigne-toi')) return en(text.split(' · ')[0]) + ' · Leave gently to keep the tips';
  if (text.includes(' · Réserve : station dans ')) return 'Low fuel · Station in ' + text.split(' dans ')[1].replace(',', '.');
  if (text.includes(' · −') && text.endsWith('le fil est perdu')) return text.replace(/^(.+) زعف! · (.+) : .+$/, (_, who, points) => en(who) + ' is upset! ' + points + ' · Streak lost');
  if (text.startsWith('باقيلك ')) return text.replace(/^باقيلك (.+) · (.+) يربح$/, (_, n, name) => n + ' more points to beat ' + en(name));
  if (text.startsWith('ربحت ')) return text.replace(/^ربحت (.+)! /, (_, name) => 'You beat ' + en(name) + '! ');
  if (text.startsWith('هنا حبس ')) return en(text.split(' · ')[0].slice(8)) + ' stopped here';
  if (text.startsWith('مقودين! حتى ')) return 'Race to ' + en(text.slice('مقودين! حتى '.length));
  if (text.startsWith('À toi, ')) return (text.includes(' H ') ? 'Press H' : 'Honk') + ' · Beep beep beep beep beeeep!';
  if (text.includes(' لـ ')) return text.split(' لـ ').map(en).join(' to ');
  if (text.includes(': «')) return text.replace(/^(.+): «(.+)»$/, (_, tag, dare) => en(tag) + ' • “' + en(dare) + '”');
  if (text.endsWith(' ·')) return en(text.slice(0, -2)) + ' ·';
  if (text.includes(' خرجت بالكريدي')) return text.split(' خرجت')[0] + ' · Released on credit because all your cars were impounded.';
  if (text.includes(' راهي في المحشر')) return text.split(' راهي')[0] + ' · Impounded. Choose another car.';
  if (text.endsWith(' قال')) return en(text.slice(0, -4)) + ' said';
  if (text.includes(' · ')) return text.split(/\s+·\s+/).map(en).join(' · ');
  return text
    .replace(/^dans (.+) km par la route$/, '$1 km by road')
    .replace(/^Station-service, /, 'Fuel station, ')
    .replace(/Stade du 5 Juillet/g, '5 July Stadium')
    .replace(/Port d'Alger/g, 'Port of Algiers')
    .replace(/Port d'Oran/g, 'Port of Oran')
    .replace(/^(\d+) Alger$/, '$1 Algiers')
    .replace(/نفطال/g, 'Naftal')
    .replace(/^في /, 'At ')
    .replace(/^نقّص! /, 'Slow down! ')
    .replace(/^رادار /, 'Speed camera ')
    .replace(/^السرعة، (\d+) رادارات/, 'Speeding · $1 cameras')
    .replace(/^الدرجة (\d+) من 3/, 'Level $1 of 3')
    .replace(/^السرعة /, 'Speed ')
    .replace(/^المجموع /, 'Total ')
    .replace(/^رادار في الهربة ×/, 'Speed cameras during pursuit ×')
    .replace(/^ضربت طوموبيلات ×/, 'Collisions ×')
    .replace(/^الرادار ×/, 'Speed camera ×')
    .replace(/^نقي ×/, 'Clean ×')
    .replace(/^سباق /, 'Race ')
    .replace(/^التاوسة /, 'Wedding tips ')
    .replace(/^دين /, 'Debt ')
    .replace(/دج/g, 'DZD')
    .replace(/^(\d+),(\d+) (g|km|km\/h)$/, '$1.$2 $3')
    .replace(/^Il manque /, 'Still needed ')
    .replace(/^Ton fil tient plus longtemps pendant /, 'Longer streaks for ')
    .replace(/^Jusqu’à /, 'Race to ')
    .replace(/^Encore (\d+) trajets?$/, 'Runs remaining $1')
    .replace(/^À la ligne, voie de droite$/, 'At the line, right lane')
    .replace(/^Amendes −40 %, encore /, '40% off fines for ')
    .replace(/^Radar fixe, /, 'Fixed camera, ')
    .replace(/^Adrénaline /, 'Adrenaline ')
    .replace(/^Accident vers /, 'Accident near ')
    .replace(/^Circulation totale vers /, 'Gridlock near ')
    .replace(/^Ça ralentit vers /, 'Slow traffic near ')
    .replace(/^bande d’arrêt à droite, /, 'Right shoulder, ')
    .replace(/^file de droite, moins de 60/, 'Right lane, under 60')
    .replace(/^arrête-toi à droite/, 'Pull over on the right')
    .replace(/ dans la taoussa$/, ' in wedding tips')
    .replace(/ à battre$/, ' to beat')
    .replace(/^(\d+)(?:re|e) sur (\d+)$/, '$1 of $2')
    .replace(/^(\d+)(?:re|e) place$/, 'Place $1')
    .replace(/^1er$/, '1st').replace(/^2e$/, '2nd').replace(/^3e$/, '3rd').replace(/^([4-9])e$/, '$1th')
    .replace(/^Clip enregistré dans ta galerie$/, 'Clip saved to your gallery')
    .replace(/^Clip enregistré dans tes téléchargements$/, 'Clip saved to Downloads');
}

function translate(text, ar) {
  if (Object.hasOwn(labels, text)) return labels[text][ar ? 1 : 0];
  if (Object.hasOwn(english, text)) return ar ? text : english[text];
  const time = text.match(/^(\d\d:\d\d)(?:, |\s+·\s+)(.+)$/);
  if (time) return time[1] + ' · ' + translate(time[2], ar);
  if (text.startsWith('♫ الراديو: كاين جدارمية في ')) return ar ? text : '♫ Traffic alert';
  if (text.startsWith('الجدارمية راهم يستناو فيك في ')) return ar ? text : 'Police are looking for you';
  if (text.startsWith('Info trafic : barrage à ') || text.startsWith('Barrage à ')) {
    return text.replace(/^(Info trafic : barrage|Barrage) à /, ar ? 'حاجز على بعد ' : 'Checkpoint in ')
      .replace(', ils ont ton numéro', ar ? '، لديهم رقم لوحتك' : ', they have your plate');
  }
  if (/^\d+ patrouille/.test(text)) return text.replace('patrouille', ar ? 'دورية' : 'patrol').replace('دوريةs', 'دوريات');
  if (/^Encore \d+ s$/.test(text)) return text.replace('Encore ', ar ? 'المتبقي ' : 'Time left ');
  if (text.startsWith('Voitures ')) return text.replace('Voitures', ar ? 'السيارات' : 'Cars');
  if (text.startsWith('Record ')) return text.replace('Record', ar ? 'الرقم القياسي' : 'Best');
  if (text.startsWith('12 coups au plus')) {
    const key = text.endsWith('K') ? 'K' : '♪';
    return ar ? 'سجّل حتى 12 ضغطة. استعمل البوق أثناء القيادة بالضغط على ' + key
      : 'Record up to 12 beats. Play your horn on the road with ' + key;
  }
  if (text.startsWith('Frôle les voitures')) {
    return ar ? 'تجاوز السيارات دون لمسها. كلما اقتربت أكثر ربحت أكثر.' : 'Pass close without touching other cars. Closer passes earn more points.';
  }
  if (text.includes(' cyl. ')) {
    return text.replace('1.5 essence', ar ? '1.5 بنزين' : '1.5 petrol')
      .replace('cyl. essence', ar ? 'أسطوانات بنزين' : 'cyl. petrol')
      .replace('cyl. diesel', ar ? 'أسطوانات ديزل' : 'cyl. diesel')
      .replace('automatique', ar ? 'أوتوماتيكي' : 'automatic')
      .replace('double embrayage', ar ? 'مزدوج القابض' : 'dual clutch')
      .replace('boîte', ar ? 'يدوي' : 'manual')
      .replace(/(\d)\. (.+)$/, (_, gear, blurb) => gear + '. ' + translate(blurb, ar));
  }
  if (/^\d+ ch$/.test(text)) return text.replace(' ch', ar ? ' حصان' : ' hp');

  const shortcut = text.match(/^(.+) \(([A-Z]|Entrée|Échap)\)$/);
  if (shortcut) {
    const key = { Entrée: 'Enter', Échap: 'Esc' }[shortcut[2]] || shortcut[2];
    return translate(shortcut[1], ar) + ' (' + key + ')';
  }
  if (text.includes(' · ')) {
    const [first, ...rest] = text.split(' · ');
    const second = rest.join(' · ');
    if (tips[second]) return ar ? first : tips[second];
    if (ar && (Object.hasOwn(labels, first) || Object.hasOwn(english, first))) return translate(first, ar) + ' · ' + translate(second, ar);
  }
  if (!ar && /[a-zÀ-ž\u0600-\u06ff]/i.test(text)) {
    const translated = englishMessage(text);
    if (translated !== text) return translated;
  }
  return text.replace('le plein se fait en station', ar ? 'التزود في المحطة' : 'refuel at a station')
    .replace(' % de puissance en moins', ar ? '٪ نقص في القوة' : '% power loss');
}

export function localText(text) {
  return translate(text, document.documentElement.lang === 'ar');
}

export function localize(ui, preferences) {
  const buttons = ui.querySelectorAll('.languages button');
  const originals = new WeakMap();
  const attributes = ['title', 'aria-label', 'aria-valuetext', 'placeholder', 'alt'];
  let ar;

  // Preserve the source text across language switches, including nodes reused by the game.
  function update(node, key) {
    const value = key === 'text' ? node.data : node.getAttribute(key);
    if (!value || !/[a-zÀ-ž\u0600-\u06ff]/i.test(value)) return;
    if (key === 'text' && node.parentElement?.closest('#opening .ar')) return;
    const saved = originals.get(node) || {};
    const source = saved[key]?.rendered === value ? saved[key].source : value;
    const rendered = source.replace(/\S(?:.*\S)?/u, part => {
      if (part === 'الكارطة' && node.parentElement?.id !== 'ccard') return ar ? 'الخريطة' : 'Map';
      return translate(part, ar);
    });
    if (value === rendered) return;
    saved[key] = { source, rendered };
    originals.set(node, saved);
    if (key === 'text') node.data = rendered;
    else node.setAttribute(key, rendered);
  }

  function visit(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      update(node, 'text');
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches('.languages')) return;
    for (const name of attributes) {
      if (node.hasAttribute(name)) update(node, name);
    }
    if (!node.matches('textarea')) {
      for (const child of node.childNodes) visit(child);
    }
  }

  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') update(record.target, record.attributeName);
      else if (record.type === 'characterData') update(record.target, 'text');
      else for (const child of record.addedNodes) visit(child);
    }
    observer.takeRecords();
  });

  function select(language) {
    ar = language === 'ar';
    document.documentElement.lang = language;
    document.title = ar ? "تخياط N11" : "Tekhyat N11";
    for (const button of buttons) {
      button.setAttribute('aria-pressed', button.value === language);
      if (button.value === 'ar') button.setAttribute('aria-label', ar ? 'العربية' : 'Arabic');
    }
    visit(ui);
    observer.takeRecords();
  }
  for (const button of buttons) {
    button.onclick = () => {
      select(button.value);
      preferences.save('language', button.value);
      button.blur();
    };
  }
  select(preferences.read('language') === 'en' ? 'en' : 'ar');
  observer.observe(ui, {
    subtree: true, childList: true, characterData: true, attributeFilter: attributes
  });
}
