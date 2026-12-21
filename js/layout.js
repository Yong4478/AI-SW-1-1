/**
 * 레이아웃 인터랙션
 *  1. 햄버거 메뉴 토글
 *  2. 부드러운 스크롤
 *  3. 스크롤 위치에 따른 헤더 배경 / 맨 위로 버튼
 *  4. 현재 보고 있는 섹션을 메뉴에 표시
 *  5. 푸터 연도
 */
(() => {
  const header = document.querySelector('.site-header');
  const navMenu = document.querySelector('.nav__menu');
  const navToggle = document.querySelector('.nav__toggle');
  const navLinks = document.querySelectorAll('.nav__link');
  const scrollTopButton = document.querySelector('.scroll-top');
  const yearElement = document.querySelector('#year');

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const getScrollBehavior = () => (reducedMotionQuery.matches ? 'auto' : 'smooth');

  /* ==================================================
     1. 햄버거 메뉴
     [클릭] → menuState.isOpen 변경 → renderMenu()
     ================================================== */
  const menuState = { isOpen: false };

  const renderMenu = () => {
    const { isOpen } = menuState;
    // classList.toggle('active', 조건): 조건이 true면 추가, false면 제거
    navMenu.classList.toggle('active', isOpen);
    navToggle.classList.toggle('active', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
  };

  const setMenuOpen = (isOpen) => {
    if (menuState.isOpen === isOpen) return; // 바뀐 게 없으면 다시 그리지 않음
    menuState.isOpen = isOpen;
    renderMenu();
  };

  navToggle.addEventListener('click', () => setMenuOpen(!menuState.isOpen));

  // Esc 키로 닫기
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuState.isOpen) {
      setMenuOpen(false);
      navToggle.focus();
    }
  });

  // 메뉴 바깥을 클릭하면 닫기
  document.addEventListener('click', (event) => {
    if (menuState.isOpen && !event.target.closest('.nav')) {
      setMenuOpen(false);
    }
  });

  // 화면이 태블릿 크기 이상으로 넓어지면 열린 메뉴 상태를 초기화
  window.matchMedia('(min-width: 768px)').addEventListener('change', (event) => {
    if (event.matches) setMenuOpen(false);
  });

  /* ==================================================
     2. 부드러운 스크롤
     '#섹션' 링크 클릭 → 기본 점프 이동을 막고 → 부드럽게 스크롤
     ================================================== */
  document.querySelectorAll('a[href^="#"]:not(.skip-link)').forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      const target = targetId.length > 1 ? document.querySelector(targetId) : null;
      if (!target) return;

      event.preventDefault(); // 브라우저 기본 동작(순간 이동) 방지
      target.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
      history.pushState(null, '', targetId); // 주소창의 #해시도 갱신
      setMenuOpen(false); // 모바일에서 메뉴를 누르면 메뉴 닫기
    });
  });

  /* ==================================================
     3. 스크롤 상태
     [scroll] → scrollState 계산 → 바뀐 경우에만 renderScroll()
     ================================================== */
  const scrollState = { isScrolled: false, showScrollTop: false };

  const renderScroll = () => {
    header.classList.toggle('scrolled', scrollState.isScrolled);
    scrollTopButton.classList.toggle('visible', scrollState.showScrollTop);
  };

  const updateScrollState = () => {
    const { scrollY } = window;
    const isScrolled = scrollY > CONFIG.headerScrollThreshold;
    const showScrollTop = scrollY > CONFIG.scrollTopThreshold;

    const hasChanged =
      isScrolled !== scrollState.isScrolled || showScrollTop !== scrollState.showScrollTop;
    if (!hasChanged) return; // scroll 이벤트는 초당 수십 번 발생 → 상태가 바뀔 때만 DOM 수정

    scrollState.isScrolled = isScrolled;
    scrollState.showScrollTop = showScrollTop;
    renderScroll();
  };

  // requestAnimationFrame: 화면을 다시 그리는 주기(보통 1초 60번)에 맞춰 한 번만 계산
  let isTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (isTicking) return;
      isTicking = true;
      requestAnimationFrame(() => {
        updateScrollState();
        isTicking = false;
      });
    },
    { passive: true },
  );

  scrollTopButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: getScrollBehavior() });
  });

  /* ==================================================
     4. 현재 섹션 표시 (Intersection Observer)
     화면 가운데를 지나는 섹션의 메뉴 링크에 .is-active
     ================================================== */
  const setActiveLink = (sectionId) => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (isIntersecting) setActiveLink(target.id);
        });
      },
      // 화면 위아래를 깎아 내고 가운데 얇은 띠만 감지 영역으로 사용
      { rootMargin: '-45% 0px -50% 0px' },
    );
    document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));
  }

  /* ==================================================
     5. 푸터 연도 — 해가 바뀌어도 자동으로 갱신
     ================================================== */
  yearElement.textContent = new Date().getFullYear();

  // 첫 화면 그리기 (새로고침 시 중간 위치에서 시작해도 올바르게 표시)
  renderMenu();
  updateScrollState();
})();
