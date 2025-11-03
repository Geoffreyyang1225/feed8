// 全局状态
let currentLightbox = null;
let currentPage = 0;
const PAGE_SIZE = 3; // ✅ 每页显示3张

// 初始化
function init() {
  // smooth scroll & anchor handling
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();

      // 展开对应 section
      document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
      target.classList.add('active');
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // build galleries
  buildGallery('consolidated-gallery'); // 普通展示
  buildPagedGallery('bundle-gallery');  // 分页展示

  // lightbox 键盘支持
  document.addEventListener('keydown', (e) => {
    if (!currentLightbox) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });
}

document.addEventListener('DOMContentLoaded', init);

// -------- 普通 gallery 构建 --------
function buildGallery(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const images = JSON.parse(el.getAttribute('data-images') || '[]');
  if (!images.length) return;

  images.forEach((src, idx) => {
    const wrap = document.createElement('div');
    wrap.className = 'thumb';
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'preview image';
    wrap.appendChild(img);
    wrap.addEventListener('click', () => openLightbox(images, idx));
    el.appendChild(wrap);
  });
}

// -------- 分页 gallery 构建 --------
function buildPagedGallery(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const images = JSON.parse(el.getAttribute('data-images') || '[]');
  if (!images.length) return;

  const wrapper = document.createElement('div');
  wrapper.className = 'paged-gallery';
  el.appendChild(wrapper);

  const nav = document.createElement('div');
  nav.className = 'gallery-nav';
  nav.style.display = 'flex';
  nav.style.justifyContent = 'space-between';
  nav.style.margin = '12px 0';
  nav.innerHTML = `
    <button class="btn secondary prev-page">◀ Prev</button>
    <span class="page-info" style="color:var(--muted)">Page 1 of ${Math.ceil(images.length / PAGE_SIZE)}</span>
    <button class="btn secondary next-page">Next ▶</button>
  `;
  el.appendChild(nav);

  const renderPage = (page) => {
    wrapper.innerHTML = '';
    const start = page * PAGE_SIZE;
    const pageImages = images.slice(start, start + PAGE_SIZE);
    pageImages.forEach((src, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'thumb';
      const img = document.createElement('img');
      img.src = src;
      img.alt = 'preview image';
      wrap.appendChild(img);
      wrap.addEventListener('click', () => openLightbox(images, start + idx));
      wrapper.appendChild(wrap);
    });
    nav.querySelector('.page-info').textContent = `Page ${page + 1} of ${Math.ceil(images.length / PAGE_SIZE)}`;
  };

  // 绑定翻页按钮
  nav.querySelector('.prev-page').addEventListener('click', () => {
    if (currentPage > 0) currentPage--;
    else currentPage = Math.ceil(images.length / PAGE_SIZE) - 1;
    renderPage(currentPage);
  });

  nav.querySelector('.next-page').addEventListener('click', () => {
    if (currentPage < Math.ceil(images.length / PAGE_SIZE) - 1) currentPage++;
    else currentPage = 0;
    renderPage(currentPage);
  });

  renderPage(0);
}

// -------- Lightbox --------
function openLightbox(images, index) {
  if (currentLightbox) currentLightbox.remove();
  const overlay = document.createElement('div');
  overlay.className = 'lightbox active';
  overlay.innerHTML = `
    <div class="lightbox-inner">
      <img src="${images[index]}" alt="preview" />
      <div class="lb-nav">
        <button class="lb-btn lb-prev" aria-label="Previous">◀</button>
        <button class="lb-btn lb-next" aria-label="Next">▶</button>
      </div>
      <button class="lb-btn lb-close" aria-label="Close">✕</button>
    </div>
  `;
  document.body.appendChild(overlay);

  function render(idx) {
    const img = overlay.querySelector('img');
    img.src = images[idx];
  }

  function cleanup() {
    overlay.remove();
    currentLightbox = null;
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) cleanup();
  });
  overlay.querySelector('.lb-close').addEventListener('click', cleanup);
  overlay.querySelector('.lb-prev').addEventListener('click', () => stepLightbox(-1));
  overlay.querySelector('.lb-next').addEventListener('click', () => stepLightbox(1));

  currentLightbox = { images, index, render, cleanup };
}

function stepLightbox(delta) {
  if (!currentLightbox) return;
  const { images } = currentLightbox;
  let idx = currentLightbox.index + delta;
  if (idx < 0) idx = images.length - 1;
  if (idx >= images.length) idx = 0;
  currentLightbox.index = idx;
  currentLightbox.render(idx);
}

function closeLightbox() {
  if (!currentLightbox) return;
  currentLightbox.cleanup();
}
