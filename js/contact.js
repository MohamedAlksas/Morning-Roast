

(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const message = document.getElementById('contactMessage').value.trim();
    if (!name || !email || !message) {
      showStatus('#contactStatus','Please complete the form.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      showStatus('#contactStatus','Please provide a valid email.');
      return;
    }
    showStatus('#contactStatus','Thanks — we received your message (demo).');
    form.reset();
  });
})();
