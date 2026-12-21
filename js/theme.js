/**
 * 다크 모드 토글
 *
 * 흐름: [클릭 이벤트] → setTheme() 로 상태 변경 + 저장 → render() 로 화면 반영
 *  - 실제 색 변경은 CSS가 담당합니다. JS는 <html data-theme="dark"> 속성만 바꿉니다.
 *  - [data-theme="dark"] 안의 CSS 변수 값이 바뀌면서 페이지 전체 색이 한 번에 바뀝니다.
 */
(() => {
  const STORAGE_KEY = 'portfolio-theme';
  const root = document.documentElement;
  const toggleButton = document.querySelector('.theme-toggle');
  const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  // ---------- 저장소 도우미 (저장소 접근이 막힌 환경에서도 에러 없이 동작) ----------
  const readSavedTheme = () => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  };

  const saveTheme = (theme) => {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      // 저장 실패해도 현재 화면의 테마 전환은 그대로 동작
    }
  };

  // ---------- 상태 ----------
  // theme-init.js가 이미 정해 둔 값을 초기 상태로 사용
  const state = {
    theme: root.dataset.theme === 'dark' ? 'dark' : 'light',
  };

  // ---------- 렌더링: 상태 → 화면 ----------
  const render = () => {
    const isDark = state.theme === 'dark';
    root.dataset.theme = state.theme;
    toggleButton.setAttribute('aria-pressed', String(isDark));
    toggleButton.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
  };

  // ---------- 상태 변경 함수 ----------
  const setTheme = (theme, { persist = true } = {}) => {
    state.theme = theme;
    if (persist) saveTheme(theme);
    render();
  };

  // ---------- 이벤트 ----------
  toggleButton.addEventListener('click', () => {
    setTheme(state.theme === 'dark' ? 'light' : 'dark');
  });

  // (보너스) 운영체제의 다크 모드 설정이 바뀌면 따라감 — 단, 사용자가 직접 고른 적이 없을 때만
  systemDarkQuery.addEventListener('change', (event) => {
    const hasUserChoice = readSavedTheme() !== null;
    if (!hasUserChoice) {
      setTheme(event.matches ? 'dark' : 'light', { persist: false });
    }
  });

  render();
})();
