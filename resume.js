(() => {
'use strict';
const buttons=[...document.querySelectorAll('[data-cv-switch]')];
const sections=[...document.querySelectorAll('[data-cv-lang]')];
buttons.forEach(button=>button.addEventListener('click',()=>{
 const language=button.dataset.cvSwitch;
 sections.forEach(section=>section.hidden=section.dataset.cvLang!==language);
 buttons.forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
}));
})();
