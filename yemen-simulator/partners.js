import { offers, quote, minBudget, maxBudget } from './partner-offers.js'

const lang = document.documentElement.lang
const t = (ar, en) => lang === 'ar' ? ar : en
const byId = id => document.getElementById(id)
const form = byId('enquiry'), contact = byId('contact'), budget = byId('budget')
const send = byId('sendRequest'), error = byId('submissionError'), receipt = byId('receipt')
const fields = form.elements, submitLabel = send.textContent
const presets = [...form.querySelectorAll('[data-amount]')]
const details = {
  'reach-large': t('لوحتك الكبيرة تظهر على طرق مختلفة داخل اللعبة.', 'Your large billboard appears along different roads in the game.'),
  'reach-small': t('لوحات صغيرة وسط الطريق تتوزع على أكثر من خط.', 'Smaller signs appear on the medians of different roads.'),
  'reach-radio': t('رسالة صوتية من ٥ إلى ٧ ثوانٍ لمن يشغّل الراديو داخل اللعبة.', 'A 5–7 second message for drivers using the in-game radio.'),
  'fixed-large': t('لوحة كبيرة واحدة في موقع نتفق عليه معك حسب التوفر.', 'One large board at an agreed location, subject to availability.'),
  'fixed-small': t('لوحة صغيرة واحدة وسط الطريق في موقع نتفق عليه معك حسب التوفر.', 'One median sign at an agreed location, subject to availability.'),
  'shop-sign': t('نضيف لافتة باسمك على واجهة محل موجود في اللعبة.', 'We add your sign to an existing shop in the game.'),
  'shop-design': t('نصمم واجهة محلك ولافتته من صورة ترسلها لنا بعد مراجعة الطلب.', 'We recreate your shopfront and sign from a photo you send after review.'),
  'shop-building': t('نصمّم مبنى كاملًا داخل اللعبة ونتفق على التكلفة بعد مراجعة الصور.', 'We model your building in the game and quote after reviewing your photos.'),
}
const selection = () => {
  const type = fields.type.value
  return { offer: fields[type].value, budget: type === 'reach' ? budget.valueAsNumber : null }
}
const money = n => '$' + n.toLocaleString('en-US')
function price() {
  const type = fields.type.value, reach = type === 'reach'
  for (const group of form.querySelectorAll('[data-type]')) {
    group.hidden = group.disabled = group.dataset.type !== type
  }
  byId('spend').hidden = budget.disabled = !reach
  const choice = selection(), item = offers[choice.offer], result = quote(choice.offer, choice.budget)
  for (const button of presets) button.setAttribute('aria-pressed', Number(button.dataset.amount) === choice.budget)
  byId('description').textContent = details[choice.offer]
  byId('costTitle').textContent = type === 'shop' ? t('دفعة واحدة', 'One-time price') : t('التكلفة التقديرية', 'Estimated cost')
  byId('cost').textContent = !result ? '—' : result.amount === null ? t('حسب الطلب', 'On request') : money(result.amount)
  byId('termTitle').textContent = reach ? t('الوصول المستهدف', 'Target profiles') : t('المدة', 'Duration')
  byId('termValue').textContent = reach ? result?.target.toLocaleString('en-US') ?? '—'
    : type === 'shop' ? t('دائمة', 'Permanent') : t('٣٠ يومًا', '30 days')
  if (reach) {
    byId('terms').textContent = result
      ? t(`السعر المبدئي ${money(item.perThousand)} لكل ألف لاعب. نحسب كل ملف مرة واحدة. نراجع إمكانية تحقيق الهدف قبل اغسيرةز ولا نضمن عدد المشاهدات.`,
          `Pilot rate of ${money(item.perThousand)} per 1,000 player profiles. We count each profile once and check availability before booking. Reach is an estimate.`)
      : t(`أدخل مبلغًا صحيحًا من ${minBudget} إلى ${maxBudget} دولار.`, `Enter a whole dollar amount from ${money(minBudget)} to ${money(maxBudget)}.`)
  } else {
    byId('terms').textContent = type === 'shop' ? t('يبقى التصميم في اللعبة دون رسوم تجديد.', 'The design stays in the game with no renewal fees.')
      : t('السعر للوحة واحدة طوال المدة، ولا نضمن عدد المشاهدات.', 'One board for the full period. Views are not guaranteed.')
  }
}
let channel
function switchChannel() {
  const value = fields.channel.value, phone = value === 'whatsapp'
  if (channel && channel !== value) contact.value = ''
  channel = value
  byId('contactLabel').textContent = phone ? t('رقم واتساب مع رمز الدولة', 'WhatsApp number with country code') : t('اسم المستخدم على إنستغرام', 'Instagram username')
  contact.type = phone ? 'tel' : 'text'
  contact.autocomplete = phone ? 'tel' : 'off'
  contact.placeholder = phone ? '+967 7XX XXX XXX' : '@yourshop'
  contact.setCustomValidity('')
}
form.addEventListener('input', e => {
  error.hidden = true
  e.target.setCustomValidity('')
  if (e.target.name === 'channel') switchChannel()
  else if (e.target.matches('[type=radio], #budget')) price()
})
for (const button of presets) button.addEventListener('click', () => {
  budget.value = button.dataset.amount
  error.hidden = true
  price()
})
function normalized() {
  const raw = contact.value.trim()
  if (channel === 'instagram') return '@' + raw.replace(/^@/, '')
  return raw.replace(/[٠-٩۰-۹]/g, n => String(n.charCodeAt(0) % 16)).replace(/[\s()-]/g, '').replace(/^00/, '+')
}
function valid() {
  if (!fields.business.value.trim()) fields.business.setCustomValidity(t('أدخل اسم نشاطك.', 'Enter your business name.'))
  if (channel === 'whatsapp' && !/^\+[1-9]\d{7,14}$/.test(normalized()))
    contact.setCustomValidity(t('اكتب رمز الدولة مع الرقم، مثل ‎+967‎ لليمن.', 'Include the country code, such as +967 for the Wilayas.'))
  if (channel === 'instagram' && !/^@(?!\.)(?!.*\.\.)(?!.*\.$)[a-zA-Z0-9._]{1,30}$/.test(normalized()))
    contact.setCustomValidity(t('اكتب اسم المستخدم فقط بدون رابط الحساب.', 'Enter the username without the profile URL.'))
  return form.reportValidity()
}
let lastBody, key
form.addEventListener('submit', async event => {
  event.preventDefault()
  if (send.disabled || !valid()) return
  const body = { action: 'submit', ...selection(), lang, business: fields.business.value.trim(),
    channel, contact: normalized(), note: fields.note.value.trim(), website: fields.website.value }
  const text = JSON.stringify(body)
  const timeout = new AbortController(), timer = setTimeout(() => timeout.abort(), 15000)
  send.disabled = true
  send.textContent = t('جارٍ الإرسال…', 'Sending…')
  error.hidden = true
  form.inert = true
  try {
    // A retry after losing a response must return the same receipt.
    if (text !== lastBody) {
      key = crypto.randomUUID()
      lastBody = text
    }
    const response = await fetch('/yemen-simulator/api/partners', { method: 'POST', credentials: 'omit', redirect: 'error', referrerPolicy: 'same-origin',
      headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...body, key }), signal: timeout.signal })
    if (!response.ok) throw response.status
    const reply = await response.json()
    if (!/^YS-[0-9A-F]{12}$/.test(reply.id)) throw Error('Invalid receipt')
    byId('reference').textContent = reply.id
    byId('confirmation').textContent = t('سنتواصل معك عبر ' + (channel === 'whatsapp' ? 'واتساب' : 'إنستغرام') + ' لتأكيد التفاصيل قبل اغسيرةز. لا يلزم الدفع الآن.',
      'We’ll follow up on ' + (channel === 'whatsapp' ? 'WhatsApp' : 'Instagram') + ' to confirm details before booking. No payment is due now.')
    form.hidden = true
    form.reset()
    lastBody = key = undefined
    receipt.hidden = false
    receipt.focus()
  } catch (status) {
    error.textContent = status === 429 ? t('طلبات كثيرة. حاول لاحقًا أو راسلنا على إنستغرام.', 'Too many requests. Try later or message us on Instagram.')
      : status === 400 ? t('راجع بياناتك وطريقة التواصل وحاول مرة ثانية.', 'Check your details and contact information, then try again.')
      : t('لم نتمكن من تأكيد الاستلام. أعد المحاولة أو راسلنا على إنستغرام.', 'We couldn’t confirm receipt. Retry or message us on Instagram.')
    error.hidden = false
  } finally {
    clearTimeout(timer)
    form.inert = false
    send.disabled = false
    send.textContent = submitLabel
  }
})
function openForm() {
  receipt.hidden = true
  switchChannel()
  price()
  form.hidden = false
  byId('loadingForm').hidden = true
}
byId('another').addEventListener('click', () => { openForm(); fields.type[0].focus() })
openForm()
addEventListener('pageshow', () => { if (!form.hidden) { switchChannel(); price() } })
