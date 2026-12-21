/**
 * 테마 초기화 (깜빡임 방지용)
 *
 * 왜 이 파일만 defer가 없나요?
 *  defer 스크립트는 HTML을 다 읽은 뒤에 실행됩니다. 그 사이 브라우저가 화면을 먼저 그리면
 *  다크 모드 사용자에게 밝은 화면이 잠깐 번쩍입니다(FOUC). 그래서 테마 결정만큼은
 *  <head>에서 화면을 그리기 전에 즉시 실행합니다. 실제 토글 기능은 theme.js에 있습니다.
 */
(() => {
  const STORAGE_KEY = 'portfolio-theme'; // theme.js와 같은 키를 사용
  const root = document.documentElement;

  // CSS에서 'JS가 동작할 때만' 적용할 스타일(스크롤 애니메이션 등)을 위한 표시
  root.classList.add('js');

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    // 사파리 개인정보 보호 모드 등에서 저장소 접근이 막힐 수 있음 → 무시하고 시스템 설정 사용
  }

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isSaved = savedTheme === 'light' || savedTheme === 'dark';

  // 우선순위: 사용자가 직접 고른 값 > 운영체제(시스템) 설정
  root.dataset.theme = isSaved ? savedTheme : prefersDark ? 'dark' : 'light';
})();
