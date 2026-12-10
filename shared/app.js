/* Avatara — shared page logic */
(() => {
  "use strict";

  // Configure these values before launch.
  const TALLY_CLIENT_FORM_ID = "";
  const ANALYTICS_CODE = "";
  const CONTACT_EMAIL = "";

  const body = document.body;
  const version = body.dataset.version || "1";
  const defaultLang = body.dataset.defaultLang || "de";
  const languages = ["de", "en", "it", "sl", "uk", "ru"];
  const labels = { de:"Deutsch", en:"English", it:"Italiano", sl:"Slovenščina", uk:"Українська", ru:"Русский" };
  const ui = {
    de:{steps:"So funktioniert es",examples:"Beispiele",price:"Preis",rules:"Was wichtig ist",form:"Anfrage",faq:"Häufige Fragen",contact:"Kontakt",privacy:"Datenschutz",imprint:"Impressum (folgt)",loading:"Inhalt wird geladen …",error:"Der Inhalt konnte nicht geladen werden.",formMissing:"Das Anfrageformular wird gerade eingerichtet. Du kannst uns stattdessen per E-Mail kontaktieren.",email:"E-Mail schreiben",notSet:"Noch nicht eingerichtet",personTitle:"Ein Mensch vor Ort",personText:"Der Avatar ist eine Person, kein Werkzeug. Jede Anfrage wird individuell geprüft; eine Ablehnung ist jederzeit möglich."},
    en:{steps:"How it works",examples:"Examples",price:"Price",rules:"What matters",form:"Request",faq:"Frequently asked questions",contact:"Contact",privacy:"Privacy",imprint:"Legal notice (coming later)",loading:"Loading content …",error:"Content could not be loaded.",formMissing:"The request form is being set up. You can contact us by email instead.",email:"Send an email",notSet:"Not set up yet",personTitle:"A person on site",personText:"The Avatar is a person, not a tool. Every request is reviewed individually; they can always decline."},
    it:{steps:"Come funziona",examples:"Esempi",price:"Prezzo",rules:"Cosa è importante",form:"Richiesta",faq:"Domande frequenti",contact:"Contatto",privacy:"Privacy",imprint:"Note legali (in arrivo)",loading:"Caricamento …",error:"Impossibile caricare il contenuto.",formMissing:"Il modulo è in fase di configurazione. Puoi contattarci via e-mail.",email:"Invia un'e-mail",notSet:"Non ancora configurato",personTitle:"Una persona sul posto",personText:"L’Avatar è una persona, non uno strumento. Ogni richiesta viene valutata singolarmente e può essere rifiutata."},
    sl:{steps:"Kako deluje",examples:"Primeri",price:"Cena",rules:"Pomembno",form:"Povpraševanje",faq:"Pogosta vprašanja",contact:"Kontakt",privacy:"Zasebnost",imprint:"Pravno obvestilo (kmalu)",loading:"Nalaganje vsebine …",error:"Vsebine ni bilo mogoče naložiti.",formMissing:"Obrazec še pripravljamo. Namesto tega nam lahko pišeš po e-pošti.",email:"Pošlji e-pošto",notSet:"Še ni nastavljeno",personTitle:"Oseba na lokaciji",personText:"Avatar je oseba, ne orodje. Vsako povpraševanje se presoja posebej; Avatar ga lahko vedno zavrne."},
    uk:{steps:"Як це працює",examples:"Приклади",price:"Ціна",rules:"Важливі правила",form:"Запит",faq:"Поширені запитання",contact:"Контакт",privacy:"Конфіденційність",imprint:"Юридична інформація (згодом)",loading:"Завантаження …",error:"Не вдалося завантажити вміст.",formMissing:"Ми ще налаштовуємо форму. Натомість можна написати нам електронною поштою.",email:"Написати листа",notSet:"Ще не налаштовано",personTitle:"Людина на місці",personText:"Аватар — це людина, а не інструмент. Кожен запит розглядається окремо; аватар завжди може відмовитися."},
    ru:{steps:"Как это работает",examples:"Примеры",price:"Цена",rules:"Важные правила",form:"Запрос",faq:"Частые вопросы",contact:"Контакт",privacy:"Конфиденциальность",imprint:"Юридическая информация (позже)",loading:"Загрузка …",error:"Не удалось загрузить содержимое.",formMissing:"Мы пока настраиваем форму. Вместо этого можно написать нам на электронную почту.",email:"Написать письмо",notSet:"Пока не настроено",personTitle:"Человек на месте",personText:"Аватар — это человек, а не инструмент. Каждый запрос рассматривается отдельно; аватар всегда может отказаться."}
  };
  const t = ui;
  const params = new URLSearchParams(location.search);
  const requestedLang = params.get("lang");
  const lang = languages.includes(requestedLang) ? requestedLang : defaultLang;
  const src = params.get("src") || "";
  const contentBase = "../content/v" + encodeURIComponent(version) + "/";
  const privacyUrl = "../privacy/?lang=" + encodeURIComponent(lang);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const setText = (id, value) => { const el=$(id); if(el) el.textContent=value ?? ""; };
  const setHTML = (id, value) => { const el=$(id); if(el) el.innerHTML=value ?? ""; };

  function renderSwitcher() {
    const select = $("language-switcher");
    if (!select) return;
    select.innerHTML = languages.map(code => `<option value="${code}" ${code===lang?"selected":""}>${labels[code]}</option>`).join("");
    select.addEventListener("change", () => {
      const next = new URL(location.href);
      next.searchParams.set("lang", select.value);
      location.href = next.toString();
    });
  }
  function renderList(id, items, type) {
    const el=$(id); if(!el) return;
    el.innerHTML = items.map((item,i) => type==="step"
      ? `<article class="panel"><div class="number">0${i+1}</div><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></article>`
      : `<article class="panel"><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></article>`).join("");
  }
  function renderRules(items) {
    const el=$("rules-items"); if(el) el.innerHTML=items.map(x=>`<li>${esc(x)}</li>`).join("");
  }
  function renderFaq(items) {
    const el=$("faq-items"); if(el) el.innerHTML=items.map(x=>`<article class="faq-item"><h3>${esc(x.q)}</h3><p>${esc(x.a)}</p></article>`).join("");
  }
  function renderForm(c) {
    const el=$("form-content"); if(!el) return;
    if (!TALLY_CLIENT_FORM_ID.trim()) {
      const email = CONTACT_EMAIL.trim();
      el.innerHTML = `<div class="form-placeholder"><p>${esc(c.form.note)}</p><p>${esc(t[lang].formMissing)}</p>${email ? `<a class="button" href="mailto:${esc(email)}">${esc(t[lang].email)}</a>` : `<p class="small-note">${esc(t[lang].notSet)}</p>`}</div>`;
      return;
    }
    const query = new URLSearchParams({version, lang, src});
    const tallyUrl = `https://tally.so/embed/${encodeURIComponent(TALLY_CLIENT_FORM_ID)}?alignLeft=1&hideTitle=1&transparentBackground=1&${query.toString()}`;
    el.innerHTML = `<iframe class="form-frame" title="Avatara request form" src="${tallyUrl}" loading="lazy" allow="camera; microphone; autoplay; encrypted-media;"></iframe>`;
  }
  function renderFooter(c) {
    const contact=$("footer-contact");
    if(contact) contact.innerHTML=CONTACT_EMAIL ? `<a href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a>` : `<span>${esc(t[lang].notSet)}</span>`;
    setText("footer-contact-label", c.footer.contact || t[lang].contact);
    const p=$("footer-privacy"); if(p) { p.textContent=c.footer.privacy || t[lang].privacy; p.href=privacyUrl; }
    setText("footer-imprint", c.footer.imprint || t[lang].imprint);
  }
  function render(c) {
    document.documentElement.lang=lang;
    document.title=c.meta.title;
    const desc=document.querySelector('meta[name="description"]'); if(desc) desc.content=c.meta.description;
    setText("hero-badge",c.hero.badge); setText("hero-headline",c.hero.headline);
    setText("hero-subline",c.hero.subline); setText("hero-cta",c.hero.cta);
    setText("steps-heading",t[lang].steps); setText("examples-heading",t[lang].examples);
    setText("price-heading",t[lang].price); setText("rules-heading",c.rules.title);
    setText("form-heading",c.form.title); setText("faq-heading",t[lang].faq); setText("rules-note-title",t[lang].personTitle); setText("rules-note",t[lang].personText);
    setText("price-label",c.price.label); setText("price-value",c.price.value); setText("price-note",c.price.note);
    renderList("steps-list",c.steps,"step"); renderList("examples-list",c.examples,"example");
    renderRules(c.rules.items); renderFaq(c.faq); renderForm(c); renderFooter(c);
    const hero=$("hero-image");
    if(hero) hero.alt = lang==="de" ? "Person mit Smartphone vor Ort" : "Person on site using a smartphone";
  }
  renderSwitcher();
  fetch(contentBase + lang + ".json")
    .then(r => { if(!r.ok) throw new Error("language file missing"); return r.json(); })
    .catch(() => fetch(contentBase + defaultLang + ".json").then(r => {if(!r.ok) throw new Error("default language file missing"); return r.json();}))
    .then(render)
    .catch(() => { const main=$("page-content"); if(main) main.innerHTML=`<div class="wrap section"><p>${esc(t[lang].error)}</p></div>`; });

  // Optional cookieless GoatCounter analytics. Leave empty to disable.
  if (ANALYTICS_CODE.trim()) {
    const script=document.createElement("script");
    script.async=true; script.src=`https://${ANALYTICS_CODE}.goatcounter.com/count.js`;
    script.dataset.goatcounter=`https://${ANALYTICS_CODE}.goatcounter.com/count`;
    document.head.appendChild(script);
  }
})();
