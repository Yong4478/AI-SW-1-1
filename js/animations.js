/**
 * 애니메이션
 *  1. 스크롤 애니메이션 (Intersection Observer)
 *  2. (보너스) Hero 타이핑 효과
 */
(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==================================================
     1. 스크롤 애니메이션
     .reveal 요소가 화면에 20% 이상 들어오면 .is-visible 추가
     → CSS transition이 투명도·위치를 바꿔 나타나게 함
     ================================================== */
  const revealElements = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    // 지원하지 않는 브라우저에서는 바로 보이게
    revealElements.forEach((element) => element.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          target.classList.add('is-visible');
          observer.unobserve(target); // 한 번 나타난 요소는 더 이상 감시하지 않음
        });
      },
      { threshold: CONFIG.revealThreshold },
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  }

  /* ==================================================
     2. 타이핑 효과
     상태 { 몇 번째 문장, 몇 글자까지, 지우는 중인지 } 를 바꾸고 → 글자를 다시 그림
     ================================================== */
  const typingElement = document.querySelector('.typing');
  const words = CONFIG.typingWords;

  if (!typingElement || words.length === 0) return;

  // 움직임 줄이기를 켠 사용자에게는 첫 문장만 고정으로 보여 줌
  if (prefersReducedMotion) {
    typingElement.textContent = words[0];
    return;
  }

  const TYPE_DELAY = 90;     // 한 글자 쓰는 간격(ms)
  const DELETE_DELAY = 40;   // 한 글자 지우는 간격(ms)
  const HOLD_DELAY = 1800;   // 문장을 다 쓴 뒤 멈춰 있는 시간
  const NEXT_DELAY = 350;    // 다 지운 뒤 다음 문장까지 쉬는 시간

  const typing = { wordIndex: 0, charCount: 0, isDeleting: false };

  const tick = () => {
    // Array.from: 이모지처럼 두 칸짜리 문자도 한 글자로 정확히 셈
    const characters = Array.from(words[typing.wordIndex]);

    typing.charCount += typing.isDeleting ? -1 : 1;
    typingElement.textContent = characters.slice(0, typing.charCount).join('');

    let delay = typing.isDeleting ? DELETE_DELAY : TYPE_DELAY;

    if (!typing.isDeleting && typing.charCount === characters.length) {
      // 다 썼으면 잠시 멈췄다가 지우기 시작
      typing.isDeleting = true;
      delay = HOLD_DELAY;
    } else if (typing.isDeleting && typing.charCount === 0) {
      // 다 지웠으면 다음 문장으로 (마지막 다음은 처음으로)
      typing.isDeleting = false;
      typing.wordIndex = (typing.wordIndex + 1) % words.length;
      delay = NEXT_DELAY;
    }

    setTimeout(tick, delay);
  };

  // 첫 문장을 다 쓴 상태로 잠시 보여 준 뒤, 지우면서 시작
  typingElement.textContent = words[0];
  typing.charCount = Array.from(words[0]).length;
  typing.isDeleting = true;
  setTimeout(tick, HOLD_DELAY);
})();
