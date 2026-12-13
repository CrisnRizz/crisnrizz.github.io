/* =========================================================
   CrisnRizz 86st - main.js
   1 Mobile menu | 2 Active nav link | 3 Scroll reveal
   ========================================================= */

/* 1. MOBILE MENU
   Clicking the hamburger button adds/removes the class "open".
   The CSS decides what "open" looks like; JS only flips the class. */
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.navbar nav');

function setMenu(isOpen) {
    nav.classList.toggle('open', isOpen);           // true = add class, false = remove
    menuToggle.classList.toggle('open', isOpen);    // animates the bars into an X
    menuToggle.setAttribute('aria-expanded', isOpen); // tells screen readers the state
}

menuToggle.addEventListener('click', () => {
    setMenu(!nav.classList.contains('open'));       // flip current state
});

// Close the menu after tapping a link
nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
});


/* 2. ACTIVE NAV LINK
   Takes the file name from the address bar (e.g. "about.html")
   and highlights the link that points to it. Nothing to edit by
   hand when you add a new page. */
const currentPage = location.pathname.split('/').pop() || 'index.html';

nav.querySelectorAll('a').forEach((link) => {
    const linkPage = link.getAttribute('href').split('/').pop() || 'index.html';
    link.classList.toggle('active', linkPage === currentPage);
});


/* 3. SCROLL REVEAL
   IntersectionObserver watches elements and tells us when they
   enter the screen. We then add the class "visible", and the CSS
   transition does the fade-in. */
const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);  // animate only once
            }
        });
    },
    { threshold: 0.15 }   // fires when 15% of the element is visible
);

document.querySelectorAll('.reveal').forEach((el) => {
    revealObserver.observe(el);
});
