/**
 * Projects 섹션 — GitHub API 연동
 *
 * 흐름: [이벤트] → setState() → render()
 *  - 페이지 로드  → loadProjects() → 'loading' → 'success' | 'empty' | 'error'
 *  - 다시 시도 클릭 → loadProjects() (캐시 무시)
 *  - 필터 버튼 클릭 → filter 상태 변경 → 카드 목록만 다시 그림
 *
 * render()는 오직 state만 보고 화면을 그립니다. 화면을 바꾸고 싶으면 state를 바꾸면 됩니다.
 * (React의 useState + 렌더링과 같은 아이디어)
 */
(() => {
  const section = document.querySelector('#projects');
  const filtersElement = section.querySelector('.filters');
  const statusElement = section.querySelector('.projects-status');
  const gridElement = section.querySelector('.projects-grid');

  const { githubUsername, maxRepos, excludeForks, cacheMinutes } = CONFIG;
  const API_URL = `https://api.github.com/users/${encodeURIComponent(githubUsername)}/repos?sort=pushed&per_page=100`;
  const CACHE_KEY = `github-repos:${githubUsername}`;

  /* ==================================================
     상태
     status: 'loading' | 'success' | 'empty' | 'error'
     ================================================== */
  let state = {
    status: 'loading',
    repos: [],
    filter: 'all',
    errorMessage: '',
  };

  const setState = (changes) => {
    state = { ...state, ...changes }; // 기존 상태를 복사하고 바뀐 값만 덮어씀
    render();
  };

  /* ==================================================
     도우미 함수
     ================================================== */

  // 저장소 설명 같은 외부 데이터를 innerHTML에 넣기 전 반드시 이스케이프 (XSS 방지)
  const escapeHTML = (value = '') =>
    String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[char]);

  // http(s) 주소만 링크로 허용 (javascript: 같은 주소 차단)
  const toSafeUrl = (url) => (/^https?:\/\//i.test(url ?? '') ? url : '');

  const dateFormatter = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' });
  const formatDate = (isoString) => dateFormatter.format(new Date(isoString));

  // GitHub 원본 데이터(필드 수십 개) → 화면에 필요한 값만 담은 객체
  // 구조분해 할당 + 이름 바꾸기(html_url → url) + 기본값(topics = [])
  const toProject = ({
    id,
    name,
    description,
    html_url: url,
    homepage,
    language,
    stargazers_count: stars,
    forks_count: forks,
    topics = [],
    pushed_at: pushedAt,
  }) => ({ id, name, description, url, homepage: toSafeUrl(homepage), language, stars, forks, topics, pushedAt });

  /* ==================================================
     캐시 (sessionStorage)
     ================================================== */
  const readCache = () => {
    if (!cacheMinutes) return null;
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY));
      const isFresh = cached && Date.now() - cached.savedAt < cacheMinutes * 60 * 1000;
      return isFresh ? cached.repos : null;
    } catch (error) {
      return null;
    }
  };

  const writeCache = (repos) => {
    if (!cacheMinutes) return;
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), repos }));
    } catch (error) {
      // 저장 실패는 무시 (다음 방문 때 다시 요청하면 됨)
    }
  };

  /* ==================================================
     API 호출 (fetch + async/await + try/catch)
     ================================================== */
  const getErrorMessage = (response) => {
    // 403/429: 레이트 리밋(인증 없이 시간당 60회) 초과
    if (response.status === 403 || response.status === 429) {
      const resetAt = Number(response.headers.get('x-ratelimit-reset')) * 1000;
      if (resetAt) {
        const minutesLeft = Math.max(1, Math.ceil((resetAt - Date.now()) / 60000));
        return `GitHub API 요청 한도(시간당 60회)를 넘었습니다. 약 ${minutesLeft}분 뒤에 다시 시도해 주세요.`;
      }
      return 'GitHub API 요청 한도(시간당 60회)를 넘었습니다. 잠시 뒤에 다시 시도해 주세요.';
    }
    if (response.status === 404) {
      return `GitHub 사용자 '${githubUsername}'를 찾지 못했습니다. js/config.js의 githubUsername을 확인해 주세요.`;
    }
    return `GitHub 서버가 오류를 돌려주었습니다. (HTTP ${response.status})`;
  };

  const loadProjects = async ({ useCache = true } = {}) => {
    const cachedRepos = useCache ? readCache() : null;
    if (cachedRepos) {
      setState({ status: cachedRepos.length > 0 ? 'success' : 'empty', repos: cachedRepos, filter: 'all' });
      return;
    }

    setState({ status: 'loading', errorMessage: '' });

    try {
      const response = await fetch(API_URL, { headers: { Accept: 'application/vnd.github+json' } });

      // fetch는 404·403 같은 HTTP 오류에서도 실패하지 않으므로 직접 확인해야 함
      if (!response.ok) {
        throw new Error(getErrorMessage(response));
      }

      const data = await response.json();
      const repos = data
        .filter(({ fork }) => !(excludeForks && fork)) // filter: 포크 저장소 제외
        .map(toProject)                                 // map: 필요한 값만 남기기
        .slice(0, maxRepos);

      writeCache(repos);
      setState({ status: repos.length > 0 ? 'success' : 'empty', repos, filter: 'all' });
    } catch (error) {
      // 인터넷이 끊긴 경우 등 요청 자체가 실패하면 TypeError가 발생
      const errorMessage =
        error instanceof TypeError ? '네트워크 연결을 확인한 뒤 다시 시도해 주세요.' : error.message;
      setState({ status: 'error', errorMessage });
    }
  };

  /* ==================================================
     렌더링: state → HTML (템플릿 리터럴)
     ================================================== */
  const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;

  const createProjectCard = ({ name, description, url, homepage, language, stars, forks, topics, pushedAt }) => `
    <article class="project-card">
      <div class="project-card__head">
        <h3 class="project-card__title">
          <a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a>
        </h3>
        ${homepage
          ? `<a class="project-card__demo" href="${escapeHTML(homepage)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(name)} 데모 사이트 열기">데모</a>`
          : ''}
      </div>
      <p class="project-card__desc${description ? '' : ' project-card__desc--empty'}">
        ${description ? escapeHTML(description) : '설명이 아직 없습니다.'}
      </p>
      ${topics.length > 0
        ? `<ul class="project-card__topics">${topics.slice(0, 4).map((topic) => `<li>${escapeHTML(topic)}</li>`).join('')}</ul>`
        : ''}
      <footer class="project-card__meta">
        ${language ? `<span class="lang" data-lang="${escapeHTML(language)}">${escapeHTML(language)}</span>` : ''}
        <span>${icon('star')}${stars}<span class="sr-only">개의 스타</span></span>
        <span>${icon('fork')}${forks}<span class="sr-only">개의 포크</span></span>
        <time datetime="${escapeHTML(pushedAt)}">${formatDate(pushedAt)}</time>
      </footer>
    </article>`;

  const createSkeletonCard = () => `
    <div class="project-card project-card--skeleton" aria-hidden="true">
      <span class="skeleton-line skeleton-line--title"></span>
      <span class="skeleton-line"></span>
      <span class="skeleton-line"></span>
      <span class="skeleton-line skeleton-line--short"></span>
    </div>`;

  // 상태별 안내 화면
  const statusViews = {
    loading: () => `
      <div class="state state--loading">
        <span class="spinner" aria-hidden="true"></span>
        <p>프로젝트 로딩 중...</p>
      </div>`,
    error: () => `
      <div class="state state--error" role="alert">
        <p class="state__title">프로젝트를 불러올 수 없습니다</p>
        <p class="state__desc">${escapeHTML(state.errorMessage)}</p>
        <button class="btn btn--primary" type="button" data-action="retry">다시 시도</button>
      </div>`,
    empty: () => `
      <div class="state state--empty">
        <p class="state__title">표시할 프로젝트가 없습니다</p>
        <p class="state__desc">아직 공개 저장소가 없어요. GitHub에 첫 저장소를 올리면 여기에 나타납니다.</p>
      </div>`,
  };

  // 저장소에 쓰인 언어 목록: ['all', 'JavaScript', 'HTML', ...] — Set으로 중복 제거
  const getLanguages = (repos) => ['all', ...new Set(repos.map(({ language }) => language).filter(Boolean))];

  // filter 상태에 맞는 저장소만 골라내기 (보너스: 언어별 필터링)
  const getVisibleRepos = () =>
    state.filter === 'all' ? state.repos : state.repos.filter(({ language }) => language === state.filter);

  const renderFilters = () => {
    const languages = state.status === 'success' ? getLanguages(state.repos) : [];

    // 언어가 하나뿐이면 필터가 의미 없으므로 숨김
    filtersElement.hidden = languages.length <= 2;
    if (filtersElement.hidden) {
      filtersElement.innerHTML = '';
      return;
    }

    filtersElement.innerHTML = languages
      .map((language) => {
        const isActive = language === state.filter;
        const count =
          language === 'all' ? state.repos.length : state.repos.filter((repo) => repo.language === language).length;
        const label = language === 'all' ? '전체' : escapeHTML(language);
        return `
          <button class="filter-btn${isActive ? ' is-active' : ''}" type="button"
                  data-filter="${escapeHTML(language)}" aria-pressed="${isActive}">
            ${label}<span class="filter-btn__count">${count}</span>
          </button>`;
      })
      .join('');
  };

  const render = () => {
    const { status } = state;

    section.setAttribute('aria-busy', String(status === 'loading'));
    renderFilters();

    const renderStatusView = statusViews[status];
    statusElement.innerHTML = renderStatusView ? renderStatusView() : '';

    if (status === 'success') {
      gridElement.innerHTML = getVisibleRepos().map(createProjectCard).join('');
    } else if (status === 'loading') {
      gridElement.innerHTML = Array.from({ length: 3 }, createSkeletonCard).join('');
    } else {
      gridElement.innerHTML = '';
    }
  };

  /* ==================================================
     이벤트 (이벤트 위임)
     버튼들은 render()가 매번 새로 만들기 때문에, 버튼마다 리스너를 달지 않고
     항상 존재하는 부모(section) 하나에서 클릭을 받아 처리합니다.
     ================================================== */
  section.addEventListener('click', (event) => {
    const retryButton = event.target.closest('[data-action="retry"]');
    if (retryButton) {
      loadProjects({ useCache: false });
      return;
    }

    const filterButton = event.target.closest('[data-filter]');
    if (filterButton) {
      const { filter } = filterButton.dataset;
      setState({ filter });
      // 버튼이 다시 만들어져 포커스가 사라지므로, 키보드 사용자를 위해 포커스를 되돌림
      filtersElement.querySelector(`[data-filter="${CSS.escape(filter)}"]`)?.focus();
    }
  });

  /* ==================================================
     시작
     개발용 상태 미리보기: index.html?state=loading | error | empty
     (실제로 오류를 내지 않고도 상태별 화면을 확인·캡처할 수 있음)
     ================================================== */
  const previewStates = {
    loading: { status: 'loading' },
    error: { status: 'error', errorMessage: '상태 미리보기 화면입니다. 주소에서 ?state=error를 지우면 실제 데이터를 불러옵니다.' },
    empty: { status: 'empty', repos: [] },
  };
  const previewKey = new URLSearchParams(window.location.search).get('state');

  if (previewKey && Object.hasOwn(previewStates, previewKey)) {
    setState(previewStates[previewKey]);
  } else {
    loadProjects();
  }
})();
