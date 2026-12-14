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
