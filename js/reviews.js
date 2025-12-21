(function () {
  const API_ENDPOINTS = [
    'https://dummyjson.com/comments?limit=8',
    null
  ];

  const MOCK_REVIEWS = [
    {id: 1, name: 'Ahmed Hassan', body: 'Amazing coffee! The espresso is perfectly brewed every time. Highly recommend!', rating: 5},
    {id: 2, name: 'Sara Mohamed', body: 'Love the atmosphere here. Great place to work or relax with friends.', rating: 5},
    {id: 3, name: 'Omar Ali', body: 'Best cappuccino in town! The staff is friendly and service is quick.', rating: 4},
    {id: 4, name: 'Mona Ibrahim', body: 'Delicious pastries and excellent coffee. Will definitely come back!', rating: 5},
    {id: 5, name: 'Karim Adel', body: 'Great selection of teas. The cold brew is refreshing on hot days.', rating: 4},
    {id: 6, name: 'Nour Mahmoud', body: 'Cozy café with amazing drinks. The mocha is my favorite!', rating: 5},
    {id: 7, name: 'Youssef Tarek', body: 'Good quality coffee at reasonable prices. Nice wifi too.', rating: 4},
    {id: 8, name: 'Layla Khaled', body: 'Perfect spot for studying. Love their vanilla latte!', rating: 5}
  ];

  async function fetchReviews() {
    for (let i = 0; i < API_ENDPOINTS.length; i++) {
      const endpoint = API_ENDPOINTS[i];
      
      if (endpoint === null) {
        console.log('Using mock reviews data');
        return MOCK_REVIEWS;
      }

      try {
        console.log(`Trying API endpoint ${i + 1}:`, endpoint);
        const res = await fetch(endpoint, {
          method: 'GET',
          headers: {
            'Accept': 'application/json'
          },
          signal: AbortSignal.timeout(5000)
        });
        
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const data = await res.json();
        
        const reviews = data.comments.map((r, idx) => ({
          id: r.id,
          name: r.user.username || `User ${idx + 1}`,
          body: r.body,
          rating: Math.floor(Math.random() * 2) + 4
        }));
        
        console.log(`Successfully loaded ${reviews.length} reviews from API`);
        return reviews;
        
      } catch (err) {
        console.error(`Failed to fetch from endpoint ${i + 1}:`, err.message);
      }
    }
    
    console.log('All API endpoints failed, using mock data');
    return MOCK_REVIEWS;
  }

  async function initReviewsPage() {
    const listEl = document.getElementById('reviewsList');
    if (!listEl) return;
    
    listEl.innerHTML = '<p class="muted">Loading reviews…</p>';
    
    try {
      const reviews = await fetchReviews();
      
      if (!reviews || reviews.length === 0) {
        listEl.innerHTML = '<p class="muted">No reviews yet. Be the first to leave one!</p>';
        return;
      }
      
      listEl.innerHTML = reviews.map(r => `
        <div class="review card">
          <strong>${escapeHtml(r.name)}</strong> <span class="muted"> — ${r.rating}★</span>
          <p>${escapeHtml(r.body)}</p>
        </div>
      `).join('');
      
    } catch (err) {
      console.error('Error in initReviewsPage:', err);
      listEl.innerHTML = '<p class="muted">Failed to load reviews. Please try again later.</p>';
    }
  }

  function initReviewForm() {
    const form = document.getElementById('reviewForm');
    if (!form) return;
    
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      
      const name = document.getElementById('reviewName').value.trim();
      const text = document.getElementById('reviewText').value.trim();
      const rating = document.getElementById('reviewRating').value;
      
      if (!name || !text) {
        showStatus('#reviewStatus', 'Please fill in both name and review text', 'error');
        return;
      }
      
      const listEl = document.getElementById('reviewsList');
      const newHtml = `
        <div class="review card" style="animation: slideIn 0.3s ease-out;">
          <strong>${escapeHtml(name)}</strong> <span class="muted"> — ${escapeHtml(rating)}★</span>
          <p>${escapeHtml(text)}</p>
          <small class="muted" style="display: block; margin-top: 8px;">Just now</small>
        </div>
      `;
      
      if (listEl) {
        const noReviews = listEl.querySelector('.muted');
        if (noReviews && noReviews.textContent.includes('No reviews yet')) {
          listEl.innerHTML = '';
        }
        listEl.insertAdjacentHTML('afterbegin', newHtml);
      }
      
      form.reset();
      showStatus('#reviewStatus', '✅ Thank you! Your review has been added (demo mode).', 'success');
      
      setTimeout(() => {
        const statusEl = document.querySelector('#reviewStatus');
        if (statusEl) statusEl.textContent = '';
      }, 5000);
    });
  }

  function showStatus(selector, message, type = 'info') {
    const el = document.querySelector(selector);
    if (!el) return;
    el.textContent = message;
    el.style.color = type === 'error' ? '#e74c3c' : type === 'success' ? '#27ae60' : '#666';
  }

  function escapeHtml(s = '') {
    return String(s).replace(/[&<>"']/g, function(c) {
      return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'": '&#39;'}[c];
    });
  }

  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `;
  document.head.appendChild(style);

  window.MR = window.MR || {};
  window.MR.initReviewsPage = initReviewsPage;
  window.MR.initReviewForm = initReviewForm;

  document.addEventListener('DOMContentLoaded', () => {
    initReviewsPage();
    initReviewForm();
  });
})();