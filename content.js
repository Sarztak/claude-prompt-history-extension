function getScrollContainer() {
  const all = document.querySelectorAll('*');
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    const style = window.getComputedStyle(el);
    if (
      el.scrollHeight > el.clientHeight &&
      el.clientHeight > window.innerHeight * 0.8 &&
      el.getBoundingClientRect().left < 50 &&
      (style.overflow === 'auto' || style.overflow === 'scroll' ||
       style.overflowY === 'auto' || style.overflowY === 'scroll')
    ) return el;
  }
  return document.documentElement;
}

const container = document.createElement('div');

// this is working; data-autoscroll-container=true element is different from the side bar in claude which
// shows all the chats. This results in just one container that is found and can be scrolled.
const scrollContainer = document.querySelector('[data-autoscroll-container="true"]');

container.id = "prompt-container";
container.innerHTML = `
  <div id="pn-tab">
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/>
    </svg>
    <span id="pn-tab-label">Prompts</span>
  </div>
  <div id="pn-sidebar">
    <div id="pn-header">
      <span class="pn-title">Prompt navigator</span>
      <button class="pn-close">&#x2715;</button>
    </div>
    <div id="pn-list"></div>
  </div>
`;
document.body.appendChild(container);

document.getElementById('pn-tab').addEventListener('click', pnToggle);
document.querySelector('.pn-close').addEventListener('click', pnToggle);


function buildList() {
    const cards = document.querySelectorAll('.mb-1.mt-6.group');
    const list = document.getElementById('pn-list');
    list.innerHTML = '';

    cards.forEach((card, i) => {
        const text = cleanPromptText(card);

        const item = document.createElement('div');
        item.className = 'pn-item';
        item.innerHTML =
            '<div class="pn-dot"></div>' +
            '<div class="pn-content">' +
            '<div class="pn-num">Prompt ' + (i + 1) + '</div>' +
            '<div class="pn-preview">' + text.slice(0, 200) + '</div>' +
            '</div>';

        item.addEventListener('click', () => {
            document.querySelectorAll('.pn-item').forEach(function(el) { el.classList.remove('active'); });
            item.classList.add('active');
            scrollToCard(card);
        });

        list.appendChild(item);
    });
}

function scrollToCard(card, padding = 10) {
    // get dimensions of the prompt box
    const rect = card.getBoundingClientRect();

    // then set the scrollContainer; 10 is just heuristic
    scrollContainer.scrollTop = scrollContainer.scrollTop + rect.top - rect.height - padding;
}

let isOpen = false;

function pnToggle() {
    isOpen = !isOpen;
    document.getElementById('pn-sidebar').classList.toggle('open', isOpen);
    document.getElementById('pn-tab').classList.toggle('shifted', isOpen);
}

function cleanPromptText(card) {
    return card.textContent
        .replace(/^You said:\s*/i, '')           // remove "You said:"
        .replace(/\d{1,2}:\d{2}\s*(AM|PM)/i, '') // remove timestamp
        .replace(/[\ue000-\uf8ff]/g, '')          // remove icon symbols
        .replace(/(.+)\1/s, '$1')                 // remove duplicated text
        .trim();
}

buildList();

/* rebuild list when new prompts are added */
// const observer = new MutationObserver(function() { buildList(); });
// observer.observe(document.body, { childList: true, subtree: true });
