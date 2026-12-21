/**
 * 사이트 설정
 * 본인에 맞게 바꿔야 하는 값은 대부분 여기 모여 있습니다.
 * (이름·소개 문구 같은 '내용'은 index.html에서 직접 수정하세요)
 *
 * 다른 스크립트 파일들이 CONFIG를 읽어 갑니다. 그래서 index.html에서 가장 먼저 불러옵니다.
 */
const CONFIG = Object.freeze({
  // ▼ 반드시 본인 GitHub 아이디로 바꾸세요! (지금은 GitHub 공식 예시 계정)
  githubUsername: 'Yong4478',

  // 화면에 보여 줄 최대 저장소 개수
  maxRepos: 12,

  // 다른 사람 저장소를 포크(fork)한 것은 빼고 보여 줄지 여부
  excludeForks: true,

  // GitHub 응답을 브라우저(sessionStorage)에 저장해 두는 시간(분). 0이면 저장하지 않음.
  // Live Server는 파일을 저장할 때마다 새로고침하므로, 캐시가 없으면
  // 시간당 60회인 GitHub API 제한에 금방 걸립니다.
  cacheMinutes: 10,

  // 스크롤 기준값(px) — README에도 적어 두었습니다
  headerScrollThreshold: 60, // 이만큼 내려가면 헤더 배경색 변경
  scrollTopThreshold: 300,   // 이만큼 내려가면 '맨 위로' 버튼 표시

  // 스크롤 애니메이션: 요소가 20% 이상 보이면 나타남
  revealThreshold: 0.2,

  // Hero 타이핑 효과로 번갈아 보여 줄 문장
  typingWords: [
    '웹 프론트엔드를 공부합니다',
    '문제를 끝까지 파고듭니다',
    '배운 것을 꾸준히 기록합니다',
  ],

  // (보너스) 폼 실제 전송: Formspree에서 만든 폼 주소를 넣으면 실제 이메일이 옵니다.
  // 예: 'https://formspree.io/f/abcdwxyz'  /  비워 두면 전송을 흉내만 냅니다(데모 모드).
  formspreeEndpoint: '',
});
