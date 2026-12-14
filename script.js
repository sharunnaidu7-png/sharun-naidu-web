const leadForm = document.querySelector('#lead-form');
const formNote = document.querySelector('#form-note');
const contactInput = document.querySelector('#visitor-contact');
const contactError = document.querySelector('#contact-error');
const siteHeader = document.querySelector('.site-header');
const mobileMenu = document.querySelector('.mobile-menu');
const contactEmail = 'sharunnaidu7@gmail.com';

mobileMenu?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mobileMenu.open = false;
  });
});

// Sticky header elevation shadow on scroll
window.addEventListener('scroll', () => {
  if (siteHeader) {
    if (window.scrollY > 15) {
      siteHeader.classList.add('is-scrolled');
    } else {
      siteHeader.classList.remove('is-scrolled');
    }
  }
}, { passive: true });

// Form submission & validation
leadForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  const contactValue = contactInput ? contactInput.value.trim() : '';

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const instagramPattern = /^@?[A-Za-z0-9._]{1,30}$/;

  if (!emailPattern.test(contactValue) && !instagramPattern.test(contactValue)) {
    if (contactInput) {
      contactInput.classList.add('has-error');
      contactInput.setAttribute('aria-invalid', 'true');
      contactInput.focus();
    }
    if (contactError) {
      contactError.textContent = 'Enter a valid email address or Instagram handle, such as @yourname.';
      contactError.classList.add('is-visible');
    }
    return;
  }

  // Clear errors if valid
  if (contactInput) {
    contactInput.classList.remove('has-error');
    contactInput.removeAttribute('aria-invalid');
  }
  if (contactError) {
    contactError.textContent = '';
    contactError.classList.remove('is-visible');
  }

  // Prepare an email draft; the visitor chooses whether to send their details.
  const nameValue = document.querySelector('#visitor-name')?.value.trim() || 'Not provided';
  const projectValue = document.querySelector('#project-note')?.value.trim() || 'Not provided';
  const subject = encodeURIComponent(`Website project inquiry from ${nameValue}`);
  const body = encodeURIComponent([
    'Website project inquiry',
    '',
    `Name: ${nameValue}`,
    `Email or Instagram: ${contactValue}`,
    '',
    'Project details:',
    projectValue,
  ].join('\n'));

  if (formNote) {
    formNote.textContent = `Your email app should open with your note ready. Please review and send it to reach Sharun. If it does not open, email ${contactEmail}.`;
    formNote.classList.remove('is-error');
    formNote.classList.add('is-submitted');
  }

  window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
});

// Clear validation error on input
contactInput?.addEventListener('input', () => {
  if (contactInput.value.trim()) {
    contactInput.classList.remove('has-error');
    contactInput.removeAttribute('aria-invalid');
    if (contactError) {
      contactError.textContent = '';
      contactError.classList.remove('is-visible');
    }
  }
});


// Portfolio AI chat widget
(() => {
  const CHATBOT_API_URL = 'https://sharun-portfolio-chatbot.sharunnaidu7.workers.dev'; // Replace after deploying the Cloudflare Worker.
  const launcher = document.querySelector('#chat-launcher');
  const panel = document.querySelector('#chat-panel');
  const close = document.querySelector('#chat-close');
  const form = document.querySelector('#chat-form');
  const input = document.querySelector('#chat-input');
  const send = document.querySelector('#chat-send');
  const messagesEl = document.querySelector('#chat-messages');
  const suggestions = document.querySelector('#chat-suggestions');
  if (!launcher || !panel || !form) return;

  let history = [];
  let busy = false;

  function toggle(open) {
    panel.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    if (open) input?.focus();
  }
  function addBubble(text, role, extraClass = '') {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${role === 'user' ? 'user-bubble' : 'assistant-bubble'} ${extraClass}`.trim();
    bubble.textContent = text;
    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return bubble;
  }
  async function sendMessage(value) {
    const message = value.trim();
    if (!message || busy) return;
    if (CHATBOT_API_URL.includes('YOUR-WORKER-URL')) {
      addBubble('The assistant is being set up. Please email Sharun at sharunnaidu7@gmail.com in the meantime.', 'assistant');
      return;
    }
    busy = true;
    send.disabled = true;
    input.disabled = true;
    suggestions.hidden = true;
    addBubble(message, 'user');
    history.push({ role: 'user', content: message });
    const pending = addBubble('Thinking…', 'assistant', 'chat-pending');
    try {
      const response = await fetch(`${CHATBOT_API_URL.replace(/\\/$/, '')}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-12) })
      });
      const data = await response.json();
      pending.remove();
      if (!response.ok || typeof data.reply !== 'string') throw new Error(data.error || 'Please try again.');
      history.push({ role: 'assistant', content: data.reply });
      if (history.length > 12) history = history.slice(-12);
      addBubble(data.reply, 'assistant');
    } catch (error) {
      history.pop();
      pending.remove();
      addBubble(error.message || 'The assistant is temporarily unavailable. Please email sharunnaidu7@gmail.com.', 'assistant');
    } finally {
      busy = false;
      send.disabled = false;
      input.disabled = false;
      input.focus();
    }
  }

  launcher.addEventListener('click', () => toggle(panel.hidden));
  close?.addEventListener('click', () => toggle(false));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = input.value;
    input.value = '';
    sendMessage(value);
  });
  suggestions?.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-prompt]');
    if (button) sendMessage(button.dataset.prompt);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) toggle(false);
  });
})();
