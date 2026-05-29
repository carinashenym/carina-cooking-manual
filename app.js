const $ = (sel) => document.querySelector(sel);
const home = $('#home');
const detail = $('#detail');
const grid = $('#recipeGrid');
const count = $('#count');
const search = $('#search');
const cardTemplate = $('#cardTemplate');
const detailEl = $('#recipeDetail');

function tagHtml(tags = []) {
  return tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('');
}
function list(items = []) {
  return `<ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}
function escapeHtml(str) {
  return String(str).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
}
function matchRecipe(recipe, query) {
  if (!query) return true;
  const blob = [recipe.name, recipe.why, ...(recipe.tags||[]), ...(recipe.ingredients||[])].join(' ').toLowerCase();
  return blob.includes(query.toLowerCase().trim());
}

function renderCards() {
  const q = search.value;
  const recipes = window.RECIPES.filter(r => matchRecipe(r, q));
  grid.innerHTML = '';
  count.textContent = `${recipes.length} 道菜`;
  for (const recipe of recipes) {
    const node = cardTemplate.content.cloneNode(true);
    const btn = node.querySelector('.recipe-card');
    node.querySelector('img').src = recipe.cover;
    node.querySelector('img').alt = recipe.name;
    node.querySelector('.tag-row').innerHTML = tagHtml(recipe.tags?.slice(0, 3));
    node.querySelector('h2').textContent = recipe.name;
    node.querySelector('p').textContent = recipe.why;
    btn.addEventListener('click', () => showRecipe(recipe.id));
    grid.appendChild(node);
  }
}

function showRecipe(id) {
  const r = window.RECIPES.find(x => x.id === id);
  if (!r) return;
  detailEl.innerHTML = `
    <div class="detail-hero">
      <img src="${escapeHtml(r.cover)}" alt="${escapeHtml(r.name)}" />
      <div class="detail-copy">
        <div class="tag-row">${tagHtml(r.tags)}</div>
        <h2>${escapeHtml(r.name)}</h2>
        <p>${escapeHtml(r.why)}</p>
        <p class="note">来源：${escapeHtml(r.source)}<br>${escapeHtml(r.confidence || '')}</p>
      </div>
    </div>
    <div class="section-grid">
      <section class="panel"><h3>食材</h3>${list(r.ingredients)}</section>
      <section class="panel"><h3>预处理</h3>${list(r.prep)}</section>
      <section class="panel full"><h3>一步一步做</h3><ol class="step-list">${r.steps.map(s => `<li><strong>${escapeHtml(s.title)}</strong><div>${escapeHtml(s.body)}</div><div class="cue">${escapeHtml(s.cue || '')}</div></li>`).join('')}</ol></section>
      <section class="panel"><h3>时间 / 火候 cue</h3>${list(r.timing)}</section>
      <section class="panel"><h3>替换方案</h3>${list(r.substitutions)}</section>
      <section class="panel"><h3>容易翻车</h3>${list(r.failurePoints)}</section>
      <section class="panel"><h3>摆盘 / 保存</h3>${list(r.platingStorage)}</section>
      <section class="panel full"><h3>下次 notes</h3>${list(r.nextTimeNotes)}</section>
    </div>`;
  home.classList.remove('active');
  detail.classList.add('active');
  window.scrollTo({top: 0, behavior: 'smooth'});
}

$('#backBtn').addEventListener('click', () => {
  detail.classList.remove('active');
  home.classList.add('active');
  window.scrollTo({top: 0, behavior: 'smooth'});
});
search.addEventListener('input', renderCards);

let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  $('#installBtn').hidden = false;
});
$('#installBtn').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  $('#installBtn').hidden = true;
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

renderCards();
