const THEMES = { liquid: 'Liquid Glass', dark: 'Dark Glass', vanilla: 'Minecraft Vanilla', emerald: 'Emerald', ocean: 'Ocean Blue', purple: 'Purple Glass', neon: 'Neon', light: 'Minimal Light' };
const KEY = 'cubeskin-theme';

export function initTheme() {
  const root = document.documentElement;
  const select = document.querySelector('#theme');
  const inputs = [...document.querySelectorAll('[data-var]')];
  let state = { theme: 'liquid', vars: {} };
  try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* pakai default */ }
  for (const [value, name] of Object.entries(THEMES)) select.add(new Option(name, value));

  function apply() {
    root.removeAttribute('style');
    root.dataset.theme = select.value = state.theme;
    for (const [name, value] of Object.entries(state.vars)) root.style.setProperty(name, value);
    const css = getComputedStyle(root);
    for (const input of inputs) {
      const value = css.getPropertyValue(input.dataset.var).trim();
      input.value = input.type === 'color' ? value : parseFloat(value);
    }
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* penyimpanan diblokir */ }
  }
  select.onchange = () => { state = { theme: select.value, vars: {} }; apply(); };
  inputs.forEach(input => input.oninput = () => {
    state.vars[input.dataset.var] = input.value + (input.dataset.unit || '');
    apply();
  });
  document.querySelector('#resetTheme').onclick = () => { state.vars = {}; apply(); };
  apply();
}
