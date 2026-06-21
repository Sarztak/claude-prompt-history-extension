const container = document.createElement('div');

// this is working; data-autoscroll-container=true element is different from the side bar in claude which
// shows all the chats. This results in just one container that is found and can be scrolled.
let scrollContainer = document.querySelector('[data-autoscroll-container="true"]');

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


function buildList(cards) {
    // const cards = document.querySelectorAll('.mb-1.mt-6.group');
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
        // timestamps depends on the recency. It can be 10:45 PM, Aug 10 or Aug 10, 2025
        .replace(/\d{1,2}:\d{2}\s*(AM|PM)/i, '') // removed 10:45 PM
        .replace(/[A-Z][a-z]{2}\s+\d{1,2}(,\s*\d{4})?/g, '') // removes Aug 10 or Aug 10, 2025
        .replace(/[\ue000-\uf8ff]/g, '')          // remove icon symbols
        .replace(/(.+)\1/s, '$1')                 // remove duplicated text
        .replace(/\d+\s*\/\s*\d+\s*$/, '')  // remove trailing "2 / 2"; these are due to prompt replay or chat branching
        .trim();
}

// in order to handle change in prompt content or when a new chat is loaded the content of the last prompt is checked or the total number of prompts
// if any other prompt is edited or replayed then the total number of prompts will change because a replay or edit trigger a new branch altering
// the total number of prompts. If the last prompt is changed then its content is checked.
// of course this won't work at the edge case when two different chats have identical number of prompts and the last prompt is the same
// of this case instead prompt sampling can be applied. 
let previousPromptContent = '';
let previousPromptCount = 0;
const observer = new MutationObserver(() => {
    clearTimeout(observer._timer);
    observer._timer = setTimeout(() => {
        const cards = document.querySelectorAll('.mb-1.mt-6.group');
        const lastPromptContent = cards[cards.length - 1].textContent;
        if (cards.length != previousPromptCount || previousPromptContent != lastPromptContent) {
            scrollContainer = document.querySelector('[data-autoscroll-container="true"]');
            buildList(cards);
            previousPromptContent = lastPromptContent;
            previousPromptCount = cards.length;
        }
    }, 500);
})
observer.observe(document.body, {childList: true, subtree: true});


























