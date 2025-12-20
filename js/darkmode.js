// Dark mode initializer: sync UI and storage with main.js (no duplicate click handlers)
(function(){
  const KEY = 'mr-theme'; // keep consistent with js/main.js
  const body = document.body;

  function updateButtons(t){
    document.querySelectorAll('#darkModeToggle,#darkModeToggle2').forEach(b => {
      if(!b) return;
      b.textContent = t === 'dark' ? '🌙' : '☀️';
      b.setAttribute('aria-pressed', String(t === 'dark'));
    });
  }

  function applyTheme(t){
    if(t === 'dark') body.classList.add('theme-dark');
    else body.classList.remove('theme-dark');
    try{ localStorage.setItem(KEY, t); }catch(e){}
    updateButtons(t);
  }

  const saved = (function(){ try{ return localStorage.getItem(KEY); }catch(e){ return null; }})();
  const initial = saved || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(initial);

  // Listen for changes from other tabs/windows and sync UI
  window.addEventListener('storage', function(e){
    if(e.key === KEY){
      const t = e.newValue === 'dark' ? 'dark' : 'light';
      applyTheme(t);
    }
  });
})();
