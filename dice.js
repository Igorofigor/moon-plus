(() => {
  'use strict';
  const history = [];
  const modes = ['Обычный', 'Преимущество', 'Осложнение'];
  let sides = 10;
  let mode = 0;
  let count = 0;

  function roll() {
    const option = sides === 10 ? mode : 0;
    const die = () => Math.floor(Math.random() * sides) + 1;
    const values = option ? [die(), die()] : [die()];
    const result = option === 2 ? Math.max(...values) : Math.min(...values);
    history.unshift({ number: ++count, sides, option, values, result });
    if (history.length > 5) history.pop();
  }

  window.renderDice = function renderDice(container) {
    container.innerHTML = `
      <div class="dice-panel">
        <div class="dice-settings">
          <div class="dice-sides" role="group" aria-label="Кость">
            <button type="button" data-sides="10">к10</button>
            <button type="button" data-sides="100">к100</button>
          </div>
          <select class="dice-mode" aria-label="Условия броска к10">
            ${modes.map((name, i) => `<option value="${i}">${name}</option>`).join('')}
          </select>
        </div>
        <div class="dice-result" role="status" aria-atomic="true"></div>
        <button type="button" class="dice-roll"></button>
        <div class="dice-heading">
          <strong>История</strong>
          <button type="button" class="dice-clear" aria-label="Очистить историю бросков">Очистить</button>
        </div>
        <ol class="dice-history" aria-label="Последние пять бросков"></ol>
      </div>`;
    const get = name => container.querySelector('.dice-' + name);
    const buttons = get('sides').querySelectorAll('button');
    const select = get('mode');
    const submit = get('roll');
    const clear = get('clear');
    const label = item => `к${item.sides}${item.option ? ' · ' + modes[item.option] : ''}`;

    function syncControls() {
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(Number(button.dataset.sides) === sides));
      }
      select.disabled = sides === 100;
      select.value = String(select.disabled ? 0 : mode);
      submit.textContent = 'Бросить ' + (sides === 10 && mode ? '2к10' : 'к' + sides);
    }

    function showResults() {
      const latest = history[0];
      get('result').innerHTML = latest
        ? `<span class="dice-sr">Бросок ${latest.number}. Результат </span>
           <strong>${latest.result}</strong>
           <span>${label(latest)}${latest.option ? ' · Выпало ' + latest.values.join(' и ') : ''}</span>`
        : '<strong aria-hidden="true">—</strong><span>Бросков пока нет</span>';
      get('history').innerHTML = history.map(item => `
        <li>
          <span>${label(item)}</span>
          <span class="dice-pair">${item.option ? item.values.join(' / ') : ''}</span>
          <strong><span class="dice-sr">Результат </span>${item.result}</strong>
        </li>`).join('');
      clear.disabled = !latest;
    }

    for (const button of buttons) {
      button.onclick = () => {
        sides = Number(button.dataset.sides);
        syncControls();
      };
    }
    select.onchange = () => {
      mode = Number(select.value);
      syncControls();
    };
    submit.onclick = () => {
      roll();
      showResults();
    };
    clear.onclick = () => {
      history.length = 0;
      submit.focus();
      showResults();
    };
    syncControls();
    showResults();
  };
})();
