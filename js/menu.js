// Updated menu.js with Cart Integration
(function(){
  const ITEMS = [
    {id:'espresso', title:'Espresso', description:'Strong, short shot', temp:'hot', price:30, image:'assets/espresso.jpeg'},
    {id:'coffee', title:'Coffee', description:'Classic brewed coffee', temp:'hot', price:40, image:'assets/coffee.jpg.jpeg'},
    {id:'tea', title:'Tea', description:'Black or herbal tea', temp:'hot', price:25, image:'assets/tea.jpg.jpeg'},
    {id:'naseef', title:'Naseef', description:'House special', temp:'hot', price:45, image:'assets/Nescafe.jpeg'},

    {id:'v_cola', title:'V Cola', description:'Chilled cola-style drink', temp:'iced', price:20, image:'assets/v-cola.jpg'},
    {id:'twist', title:'Twist', description:'Citrus sparkling', temp:'iced', price:22, image:'assets/twist.jpg'},
    {id:'scoosh', title:'Scoosh Soft', description:'Sweet soft drink', temp:'iced', price:18, image:'assets/Scoosh Soft.jpeg'},

    {id:'mixed_fruit', title:'Mixed Fruit Juice', description:'Seasonal mixed fruit juice', temp:'seasonal', price:55, image:'assets/Mixed Fruit Juice.jpg'}
  ];

  const FAV_KEY = 'mr_favs_v1';

  function qs(id){ return document.getElementById(id); }

  function getFavs(){ try{ return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); }catch(e){return []} }
  function saveFavs(list){ try{ localStorage.setItem(FAV_KEY, JSON.stringify(list)); }catch(e){} }
  function addFav(item){ const f=getFavs(); if(!f.find(x=>x.id===item.id)){ f.push(item); saveFavs(f); } }
  function removeFav(id){ const f=getFavs().filter(x=>x.id!==id); saveFavs(f); }

  function escape(s=''){ return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  function tryAlternatives(img){
    try{
      var alts = ['.jpeg','.jpg','.png','.webp','.svg'];
      var base = img.dataset.base || (img.getAttribute('src') || '').replace(/(\.[^./]+)$/, '');
      var idx = img.dataset._altIndex ? Number(img.dataset._altIndex) : 0;
      function next(){
        if(idx >= alts.length){ img.onerror = null; img.src = 'assets/placeholder.svg'; return; }
        var candidate = base + alts[idx++];
        img.dataset._altIndex = idx;
        img.onerror = next;
        img.src = candidate;
      }
      next();
    }catch(e){ img.onerror = null; img.src = 'assets/placeholder.svg'; }
  }

  function itemHtml(it){
    const img = it.image || 'assets/placeholder.svg';
    const base = (img.replace(/(\.[^./]+)$/, ''));
    return `
      <article class="card">
        <img loading="lazy" src="${escape(img)}" data-base="${escape(base)}" alt="${escape(it.title)}" onerror="tryAlternatives(this)">
        <h3>${escape(it.title)}</h3>
        <p class="muted">${escape(it.description||'')}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
          <strong>${escape(it.price)} EGP</strong>
          <div style="display:flex;gap:8px;align-items:center">
            <button class="btn btn-outline fav-btn" data-id="${escape(it.id)}">❤️</button>
            <button class="btn btn-primary add-to-cart-btn" 
                    data-id="${escape(it.id)}" 
                    data-title="${escape(it.title)}" 
                    data-price="${escape(it.price)}"
                    data-image="${escape(it.image)}">
              🛒 Add
            </button>
          </div>
        </div>
      </article>`;
  }

  function renderGrid(list){
    const grid = qs('menuGrid') || qs('previewGrid');
    if(!grid) return;
    if(!list || !list.length) { grid.innerHTML = '<p class="muted">No items.</p>'; return; }
    grid.innerHTML = list.map(itemHtml).join('');
    
    // Favorite buttons
    grid.querySelectorAll('.fav-btn').forEach(b=>{
      b.addEventListener('click', ()=>{
        const id=b.dataset.id; const it=ITEMS.find(x=>x.id===id); if(!it) return; addFav(it); renderFavs();
      });
    });

    // Add to cart buttons
    grid.querySelectorAll('.add-to-cart-btn').forEach(b=>{
      b.addEventListener('click', ()=>{
        if(window.cart) {
          window.cart.addItem(
            b.dataset.id,
            b.dataset.title,
            b.dataset.price,
            b.dataset.image
          );
        } else {
          alert('Cart system not loaded yet. Please refresh the page.');
        }
      });
    });
  }

  function renderFavs(){
    const el = qs('favoritesList'); if(!el) return; const f = getFavs();
    if(!f.length){ el.innerHTML = '<li class="muted">No favorites yet — add a drink ❤️</li>'; return; }
    el.innerHTML = f.map(x=>`<li>${escape(x.title)} <button class="btn btn-ghost small" data-remove="${escape(x.id)}">Remove</button></li>`).join('');
    el.querySelectorAll('[data-remove]').forEach(b=> b.addEventListener('click', ()=>{ removeFav(b.dataset.remove); renderFavs(); }));
  }

  function applyFilters(){
    const f = qs('filterSelect') ? qs('filterSelect').value : 'all';
    const q = qs('searchInput') ? qs('searchInput').value.trim().toLowerCase() : '';
    let list = ITEMS.slice();
    if(f==='hot') list = list.filter(i=>i.temp==='hot');
    if(f==='ice') list = list.filter(i=>i.temp==='iced');
    if(f==='seasonal') list = list.filter(i=>i.temp==='seasonal');
    if(q) list = list.filter(i=> (i.title+' '+(i.description||'')).toLowerCase().includes(q));
    renderGrid(list);
  }

  function initMenuPage(){
    if(!qs('menuGrid')) return;
    renderGrid(ITEMS);
    renderFavs();
    if(qs('filterSelect')) qs('filterSelect').addEventListener('change', applyFilters);
    if(qs('searchInput')) qs('searchInput').addEventListener('input', applyFilters);
  }

  function initHomePreview(){
    const preview = qs('previewGrid'); if(!preview) return;
    renderGrid(ITEMS.slice(0,3));
  }

  document.addEventListener('DOMContentLoaded', ()=>{ initMenuPage(); initHomePreview(); });

  // Make tryAlternatives global so it can be called from HTML
  window.tryAlternatives = tryAlternatives;

})();