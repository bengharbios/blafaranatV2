const api = async (url, opts = {}) => {
  const r = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error(d.error || `HTTP ${r.status}`);
    err.status = r.status;
    throw err;
  }
  return d;
};

document.querySelectorAll('.tab[data-p]').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.tab[data-p]').forEach(x => x.classList.toggle('on', x === btn));
    document.querySelectorAll('.panel').forEach(p => p.classList.toggle('on', p.id === 'p-' + btn.dataset.p));
    if (btn.dataset.p === 'overview') loadOverview();
    if (btn.dataset.p === 'players') loadPlayers();
    if (btn.dataset.p === 'catalog') loadCatalog();
    if (btn.dataset.p === 'settings') loadSettings();
    if (btn.dataset.p === 'roles') loadRoles();
  };
});

async function loadOverview() {
  try {
    const data = await api('/api/admin/overview');
    document.getElementById('authGate').style.display = 'none';
    const s = data.stats || {};
    document.getElementById('kpiGrid').innerHTML = `
      <div class="card"><div class="lbl">اللاعبون المسجلون</div><div class="kpi">${s.registered ?? 0}</div></div>
      <div class="card"><div class="lbl">النشطون خلال 24 ساعة</div><div class="kpi">${s.active24h ?? 0}</div></div>
      <div class="card"><div class="lbl">إجمالي الجولات</div><div class="kpi">${s.totalRuns ?? 0}</div></div>
      <div class="card"><div class="lbl">إجمالي المبيعات (دج)</div><div class="kpi">${s.salesVolume ?? 0}</div></div>
    `;
    document.getElementById('auditTable').innerHTML = `
      <tr><th>العملية</th><th>الهدف</th><th>المنفذ</th><th>التاريخ</th></tr>
      ${(data.recentAudit || []).map(a => `<tr><td>${a.action}</td><td>${a.targetType}:${a.targetId || '-'}</td><td>${a.actorId}</td><td>${new Date(a.createdAt).toLocaleString()}</td></tr>`).join('')}
    `;
  } catch (err) {
    if (err.status === 401 || err.status === 403) {
      document.getElementById('authGate').style.display = 'block';
      document.getElementById('authGateMsg').textContent = err.message;
    }
  }
}

async function loadPlayers() {
  const q = document.getElementById('plSearch').value.trim();
  const del = document.getElementById('plDeleted').checked ? '1' : '0';
  const data = await api(`/api/admin/players?q=${encodeURIComponent(q)}&deleted=${del}`);
  const tbl = document.getElementById('playersTable');
  tbl.innerHTML = `
    <tr><th>المعرف</th><th>الاسم</th><th>الدور</th><th>الرصيد</th><th>المستوى</th><th>الحالة</th><th>إجراءات</th></tr>
    ${(data.players || []).map(p => `
      <tr>
        <td><b>${p.publicId}</b></td>
        <td>${p.displayName} <small style="color:#94a3b8">(@${p.username})</small></td>
        <td>${p.roleSlug}</td>
        <td>${p.balance ?? 0} دج</td>
        <td>Lv.${p.level} (${p.bestScore})</td>
        <td>${p.deletedAt ? 'محذوف ناعماً' : p.banUntil ? 'محظور' : 'نشط'}</td>
        <td style="display:flex;gap:4px;flex-wrap:wrap;">
          <button class="btn sec pl-bal" data-id="${p.userId}">± رصيد</button>
          <button class="btn sec pl-ban" data-id="${p.userId}" data-banned="${p.banUntil ? '1' : '0'}">${p.banUntil ? 'فك حظر' : 'حظر'}</button>
          <button class="btn bad pl-del" data-id="${p.userId}" data-del="${p.deletedAt ? '1' : '0'}">${p.deletedAt ? 'استرجاع' : 'حذف'}</button>
        </td>
      </tr>
    `).join('')}
  `;
  tbl.querySelectorAll('.pl-bal').forEach(b => b.onclick = async () => {
    const val = Number(prompt('أدخل المبلغ (+ للإضافة أو - للخصم):', '1000'));
    if (!Number.isFinite(val) || val === 0) return;
    await api('/api/admin/players', { method: 'PATCH', body: JSON.stringify({ userId: b.dataset.id, action: 'adjust_balance', deltaBalance: val, reason: 'تعديل إداري' }) });
    loadPlayers();
  });
  tbl.querySelectorAll('.pl-ban').forEach(b => b.onclick = async () => {
    const isBanned = b.dataset.banned === '1';
    if (!confirm(isBanned ? 'فك الحظر عن اللاعب؟' : 'حظر اللاعب لمدة 24 ساعة؟')) return;
    await api('/api/admin/players', { method: 'PATCH', body: JSON.stringify({ userId: b.dataset.id, action: isBanned ? 'unban' : 'ban', banHours: 24 }) });
    loadPlayers();
  });
  tbl.querySelectorAll('.pl-del').forEach(b => b.onclick = async () => {
    const isDel = b.dataset.del === '1';
    if (!confirm(isDel ? 'استرجاع اللاعب؟' : 'تأكيد الحذف الناعم للاعب؟')) return;
    await api('/api/admin/players', { method: 'PATCH', body: JSON.stringify({ userId: b.dataset.id, action: isDel ? 'restore' : 'soft_delete' }) });
    loadPlayers();
  });
}

async function loadCatalog() {
  const type = document.getElementById('catType').value;
  const data = await api(`/api/admin/catalog?type=${type}`);
  document.getElementById('catTable').innerHTML = `
    <tr><th>ID</th><th>الاسم</th><th>السعر</th><th>ظاهر</th></tr>
    ${(data.items || []).map(i => `<tr><td>${i.id}</td><td>${i.nameAr}</td><td>${i.price ?? '-'}</td><td>${i.visible ? '✓' : 'مخفي'}</td></tr>`).join('')}
  `;
}

async function loadSettings() {
  const data = await api('/api/admin/settings');
  const tbl = document.getElementById('settingsTable');
  tbl.innerHTML = `
    <tr><th>المفتاح</th><th>الوصف</th><th>القيمة</th><th>مفعّل</th><th>إجراء</th></tr>
    ${(data.items || []).map(s => `
      <tr>
        <td><code>${s.key}</code></td>
        <td>${s.description}</td>
        <td><input class="st-val" data-key="${s.key}" value='${s.valueJson}' style="width:180px;direction:ltr;" /></td>
        <td><input type="checkbox" class="st-en" data-key="${s.key}" ${s.enabled ? 'checked' : ''} /></td>
        <td><button class="btn st-save" data-key="${s.key}">حفظ</button></td>
      </tr>
    `).join('')}
  `;
  tbl.querySelectorAll('.st-save').forEach(b => b.onclick = async () => {
    const k = b.dataset.key;
    const raw = tbl.querySelector(`.st-val[data-key="${k}"]`).value;
    const en = tbl.querySelector(`.st-en[data-key="${k}"]`).checked;
    let parsedVal = raw;
    try { parsedVal = JSON.parse(raw); } catch {}
    await api('/api/admin/settings', { method: 'PATCH', body: JSON.stringify({ key: k, value: parsedVal, enabled: en }) });
    loadSettings();
  });

  document.getElementById('settingsHistTable').innerHTML = `
    <tr><th>المفتاح</th><th>القيمة القديمة</th><th>القيمة الجديدة</th><th>رجوع</th></tr>
    ${(data.history || []).map(h => `
      <tr>
        <td><code>${h.settingKey}</code></td>
        <td><code>${h.oldValueJson}</code></td>
        <td><code>${h.newValueJson}</code></td>
        <td><button class="btn sec st-rb" data-hid="${h.id}">استرجاع</button></td>
      </tr>
    `).join('')}
  `;
  document.querySelectorAll('.st-rb').forEach(b => b.onclick = async () => {
    if (!confirm('الرجوع إلى هذه القيمة السابقة؟')) return;
    await api('/api/admin/settings', { method: 'POST', body: JSON.stringify({ action: 'rollback', historyId: b.dataset.hid }) });
    loadSettings();
  });
}

async function loadRoles() {
  const data = await api('/api/admin/roles');
  document.getElementById('rolesTable').innerHTML = `
    <tr><th>المعرف</th><th>الاسم</th><th>الصلاحيات</th></tr>
    ${(data.roles || []).map(r => `<tr><td>${r.slug}</td><td>${r.nameAr}</td><td><code>${r.permissionsJson}</code></td></tr>`).join('')}
  `;
}

document.getElementById('plLoadBtn').onclick = loadPlayers;
document.getElementById('catType').onchange = loadCatalog;
document.getElementById('catSaveBtn').onclick = async () => {
  await api(`/api/admin/catalog?type=${document.getElementById('catType').value}`, {
    method: 'POST',
    body: JSON.stringify({
      id: document.getElementById('catId').value.trim(),
      nameAr: document.getElementById('catName').value.trim(),
      price: Number(document.getElementById('catPrice').value || 0),
    }),
  });
  loadCatalog();
};
document.getElementById('roleSaveBtn').onclick = async () => {
  await api('/api/admin/roles', {
    method: 'POST',
    body: JSON.stringify({
      slug: document.getElementById('roleSlug').value.trim(),
      nameAr: document.getElementById('roleNameAr').value.trim(),
      permissions: document.getElementById('rolePerms').value.split(',').map(x => x.trim()).filter(Boolean),
    }),
  });
  loadRoles();
};

loadOverview();
