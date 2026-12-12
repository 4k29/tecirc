(() => {
  const en = document.documentElement.lang === 'en';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const number = value => String(value).padStart(2,'0');

  for (const tools of document.querySelectorAll('.tools')) {
    const list = tools.nextElementSibling;
    const rows = [...list.children];
    const input = tools.querySelector('input');
    const sort = tools.querySelector('button');
    tools.hidden = false;
    input.oninput = () => {
      const term = input.value.normalize('NFKC').trim().toLowerCase();
      let hits = 0;
      for (const row of rows) {
        row.hidden = !row.textContent.normalize('NFKC').toLowerCase().includes(term);
        if (!row.hidden) hits++;
      }
      tools.querySelector('output').value = hits + '/' + rows.length;
    };
    sort.onclick = () => {
      list.append(...rows.reverse());
      sort.textContent = sort.textContent.includes('↓') ? 'Date ↑' : 'Date ↓';
    };
    input.oninput();
  }

  const frames = document.querySelector('.frames');
  if (frames) {
    const controls = frames.nextElementSibling;
    const count = frames.children.length;
    const selected = () => Math.round(frames.scrollLeft / frames.clientWidth);
    controls.hidden = false;
    const update = () => controls.querySelector('output').value = number(selected()+1) + ' / ' + number(count);
    frames.addEventListener('scroll', update, {passive:true});
    update();
    controls.querySelectorAll('button').forEach((button,i) => {
      button.onclick = () => {
        const next = (selected() + (i ? 1 : -1) + count) % count;
        frames.scrollTo({left:next * frames.clientWidth, behavior:motion.matches ? 'instant' : 'smooth'});
      };
    });
  }

  const links = [...document.querySelectorAll('.photos a')];
  if (!links.length || !window.HTMLDialogElement) return;
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label','Memory');
  dialog.innerHTML = '<img alt=""><div class="transport"><button aria-label="Previous">←</button><output></output><button aria-label="Next">→</button></div><button class="close" aria-label="Close" autofocus>×</button>';
  document.body.append(dialog);
  if (!en) {
    dialog.querySelector('.close').setAttribute('aria-label','閉じる');
    dialog.querySelectorAll('.transport button').forEach((button,i) => button.setAttribute('aria-label',i ? '次の写真' : '前の写真'));
  }
  let index;
  function show(i) {
    index = (i + links.length) % links.length;
    const image = dialog.querySelector('img');
    image.src = links[index].href;
    image.alt = links[index].querySelector('img').alt;
    dialog.querySelector('output').value = number(index+1) + ' / ' + number(links.length);
  }
  links.forEach((link,i) => {
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      show(i);
      dialog.showModal();
    };
  });
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.querySelectorAll('.transport button').forEach((button,i) => {
    button.onclick = () => show(index + (i ? 1 : -1));
  });
  dialog.onkeydown = event => {
    if (event.key === 'ArrowRight') show(index+1);
    if (event.key === 'ArrowLeft') show(index-1);
  };
})();
