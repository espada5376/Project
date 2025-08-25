/****************************
 * CONFIGURATION EMAILJS
 * Remplace par tes identifiants EmailJS :
 *  - PUBLIC_KEY     : Account → API Keys
 *  - SERVICE_ID     : Email Services
 *  - TEMPLATE_ID    : Email Templates
 ****************************/
const EMAILJS_PUBLIC_KEY = "fJW2mcK0N3UggzRLW";
const EMAILJS_SERVICE_ID = "service_9w8gc5v";
const EMAILJS_TEMPLATE_ID = "template_e8fdyob";

/* =========================
   Burger / menu mobile
   ========================= */
const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav');

if (burger && nav) {
  burger.addEventListener('click', () => {
    const expanded = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('open');
  });

  // Fermer le menu quand on clique sur un lien
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      burger.setAttribute('aria-expanded', 'false');
      nav.classList.remove('open');
    });
  });
}

/* =========================
   Active link on scroll
   ========================= */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav__link');

const activateLink = () => {
  const scrollY = window.pageYOffset;

  sections.forEach(current => {
    const sectionTop = current.offsetTop - 90;
    const sectionHeight = current.offsetHeight;
    const sectionId = current.getAttribute('id');

    if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
      navLinks.forEach(l => l.classList.remove('active'));
      const active = document.querySelector(`.nav__link[href="#${sectionId}"]`);
      if (active) active.classList.add('active');
    }
  });
};
window.addEventListener('scroll', activateLink);

/* =========================
   Année dynamique footer
   ========================= */
const yearSpan = document.getElementById('year');
if (yearSpan) yearSpan.textContent = new Date().getFullYear();

/* =========================
   Validation + Envoi EmailJS
   ========================= */
const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');

if (form) {
  // Initialiser EmailJS (si la lib est chargée)
  if (typeof emailjs !== "undefined") {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  } else {
    console.warn("EmailJS n'est pas chargé. Ajoute le script CDN avant ce fichier.");
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    let valid = true;
    if (status) status.textContent = '';

    // Validation basique
    const fields = ['name', 'email', 'message'];
    fields.forEach(id => {
      const input = form.querySelector(`#${id}`);
      if (!input) return;

      const error = input.nextElementSibling;
      const value = (input.value || '').trim();

      if (!value) {
        if (error) error.textContent = 'Champ requis';
        valid = false;
      } else {
        if (id === 'email') {
          const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
          if (!ok) {
            if (error) error.textContent = 'E‑mail invalide';
            valid = false;
          } else {
            if (error) error.textContent = '';
          }
        } else if (error) {
          error.textContent = '';
        }
      }
    });

    if (!valid) return;

    // Bouton en état "loading"
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Envoi...';
    }

    try {
      if (typeof emailjs === "undefined") {
        throw new Error("EmailJS non chargé (vérifie le script CDN).");
      }

      // Envoi via sendForm (les name="" du formulaire doivent matcher le template EmailJS)
      await emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form);

      if (status) status.textContent = 'Merci ! Votre message a bien été envoyé.';
      form.reset();
    } catch (err) {
      console.error(err);
      if (status) status.textContent = "Une erreur est survenue. Veuillez réessayer.";
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText || 'Envoyer';
      }
    }
  });
}
