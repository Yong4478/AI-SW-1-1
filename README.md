# 양선재 포트폴리오

외부 라이브러리 없이 **순수 HTML, CSS, JavaScript**로 처음부터 만든 반응형 포트폴리오 웹사이트입니다.
GitHub API로 제 저장소 목록을 불러오고, 다크 모드·햄버거 메뉴·폼 검증 같은 인터랙션을
"**사용자 이벤트 → 상태 변경 → 화면 업데이트**" 흐름으로 구현했습니다.

- **배포 URL**: https://YOUR-ID.github.io/REPO-NAME/ <!-- TODO: 배포 후 실제 주소로 교체 -->
- **디자인 콘셉트**: 기계 도면. 라이트 모드는 제도용 트레이싱지, 다크 모드는 청사진(blueprint)

## 스크린샷



| <img width="1795" height="1243" alt="image" src="https://github.com/user-attachments/assets/af887008-af8e-4b87-a211-feba1de9c26b" />
 | <img width="1835" height="1246" alt="image" src="https://github.com/user-attachments/assets/5402c9b1-047e-4847-9c68-5af32e07f5f4" />


| 모바일 |
| --- |
| <img width="741" height="1348" alt="image" src="https://github.com/user-attachments/assets/78ae90a7-24b9-4a34-bc0a-cc04b4a9c86d" />
 |

## 사용 기술

- **HTML5**: 시맨틱 태그(`header`, `nav`, `main`, `section`, `article`, `footer`), 접근성 속성(`aria-*`)
- **CSS3**: CSS 변수, Flexbox, Grid, 미디어 쿼리(모바일 퍼스트), transition, keyframes
- **JavaScript (ES6+)**: DOM API, 이벤트, `fetch` + `async/await`, Intersection Observer, localStorage
- **외부 리소스**: Google Fonts(IBM Plex Sans KR, IBM Plex Sans Condensed)만 사용. 아이콘은 직접 넣은 SVG

## 폴더 구조

```
.
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── theme-init.js   # 테마 깜빡임 방지 (head에서 즉시 실행)
│   ├── config.js       # GitHub 아이디, 기준값 등 설정
│   ├── theme.js        # 다크 모드 토글 + 저장
│   ├── layout.js       # 햄버거 메뉴, 부드러운 스크롤, 헤더/스크롤 탑, 현재 섹션 표시
│   ├── animations.js   # 스크롤 애니메이션, 타이핑 효과
│   ├── projects.js     # GitHub API 연동, 언어 필터
│   └── form.js         # 문의 폼 유효성 검사
├── images/
│   ├── profile.svg     # 프로필 자리 표시 이미지
│   └── favicon.svg
└── screenshots/
```

기능 하나당 파일 하나로 나눠서, 기능을 고칠 때 볼 파일이 하나로 정해지도록 했습니다.

## 주요 기능

| 기능 | 동작 |
| --- | --- |
| 반응형 레이아웃 | 모바일 → 768px(태블릿) → 1024px(데스크톱) |
| 햄버거 메뉴 | 768px 미만에서 표시. 클릭하면 열고, 다시 클릭하거나 Esc·바깥 클릭·메뉴 선택 시 닫힘 |
| 부드러운 스크롤 | 메뉴 클릭 시 `preventDefault()` 후 `scrollIntoView({ behavior: 'smooth' })` |
| 헤더 스타일 변경 | 스크롤이 기준값을 넘으면 헤더에 배경색과 아래 테두리 |
| 맨 위로 버튼 | 스크롤이 기준값을 넘으면 나타나고, 클릭하면 맨 위로 이동 |
| 다크 모드 | 토글 버튼으로 전환, localStorage에 저장되어 새로고침 후에도 유지 |
| 스크롤 애니메이션 | 섹션이 화면에 들어오면 나타나고, 제목 아래 기준선이 왼쪽부터 그어짐 |
| GitHub 프로젝트 | API로 저장소를 불러와 카드로 렌더링. 로딩·성공·에러·빈 상태 표시 |
| 폼 검증 | 필수값·이메일 형식·메시지 길이 검사, 필드 아래에 에러 표시, 성공 메시지 |
| (보너스) 언어 필터 | 저장소 언어별로 버튼 생성, `filter()`로 목록 거르기 |
| (보너스) 타이핑 효과 | Hero에서 세 문장을 번갈아 한 글자씩 쓰고 지움 |
| (보너스) 시스템 다크 모드 | 직접 고른 적이 없으면 `prefers-color-scheme`을 따름 |
| (보너스) 폼 실제 전송 | `js/config.js`에 Formspree 주소를 넣으면 실제 전송 |

### 기준값

`js/config.js`에서 바꿀 수 있습니다.

| 항목 | 값 | 이유 |
| --- | --- | --- |
| 헤더 배경 변경 | **60px** | 헤더 높이(64px)와 비슷해서, 본문이 헤더 밑으로 들어가기 시작할 때 배경이 생김 |
| 맨 위로 버튼 표시 | **300px** | 첫 화면을 어느 정도 벗어났을 때만 필요 |
| Intersection Observer threshold | **0.2** | 요소가 20% 보이면 나타남. 너무 높으면 화면이 작은 모바일에서 늦게 나타남 |

## "이벤트 → 상태 → 렌더링" 흐름

모든 기능을 같은 패턴으로 만들었습니다. **상태 객체**를 두고, 화면은 **`render()` 함수가 상태만 보고 그립니다.**
이벤트가 일어나면 DOM을 직접 고치지 않고 `setState()`로 상태를 바꾸면, `render()`가 화면을 다시 맞춥니다.

```js
let state = { status: 'loading', repos: [], filter: 'all' };

const setState = (changes) => {
  state = { ...state, ...changes };  // 1. 상태 변경
  render();                          // 2. 화면 업데이트
};

filterButton.addEventListener('click', () => setState({ filter: 'HTML' })); // 0. 이벤트
```

| # | 이벤트 | 상태 변경 | 화면 업데이트 |
| --- | --- | --- | --- |
| 1 | 테마 버튼 클릭 | `theme: 'light' ↔ 'dark'` (+ localStorage 저장) | `<html data-theme>`가 바뀌면서 CSS 변수가 통째로 교체 |
| 2 | 페이지 로드 / 다시 시도 | `status: loading → success / empty / error` | 스피너·카드 목록·에러 메시지·빈 상태 중 하나를 그림 |
| 3 | 폼 입력·제출 | `values`, `errors`, `touched`, `status` | 에러 메시지 표시/숨김, 입력칸 테두리 색, 버튼 비활성화, 성공 메시지 |
| 4 | 필터 버튼 클릭 | `filter: 'all' → 'JavaScript'` | 해당 언어 카드만 다시 그림 |
| 5 | 햄버거 클릭 | `isOpen: true ↔ false` | `classList.toggle('active', isOpen)`, `aria-expanded` |
| 6 | 스크롤 | `isScrolled`, `showScrollTop` | 값이 **바뀔 때만** 헤더·버튼 클래스 변경 |

React의 `useState`와 렌더링도 같은 아이디어입니다. React는 이 `render()`를 대신 불러 주고, 바뀐 부분만 효율적으로 고쳐 줍니다.

## 설계하면서 고민한 점

**시맨틱 구조**: 페이지 전체를 `header`(사이트 머리말과 `nav`) / `main`(섹션들) / `footer`로 나눴습니다.
각 섹션은 `section` + 제목(`h2`)으로 만들고 `aria-labelledby`로 연결했습니다.
따로 떼어 내도 의미가 통하는 덩어리(프로젝트 카드, 기술 그룹)는 `article`을 썼습니다.
제목 단계는 `h1`(이름) → `h2`(섹션) → `h3`(카드)로 건너뛰지 않게 했습니다.

**Flexbox와 Grid**: 한 방향으로 늘어놓는 것은 Flexbox, 행과 열을 함께 맞추는 것은 Grid를 썼습니다.
- Flexbox: 네비게이션(로고 왼쪽, 메뉴 오른쪽), 버튼 묶음, 기술 칩 줄바꿈, 카드 하단 정보
- Grid: 프로젝트 카드(`repeat(auto-fit, minmax(min(100%, 18rem), 1fr))`로 화면 폭에 맞춰 열 수가 자동으로 바뀜), Hero의 2단 배치, 표제란, About의 사진+글 배치

**`theme-init.js`만 defer가 없는 이유**: defer 스크립트는 HTML을 다 읽은 뒤에 실행됩니다.
그 전에 화면이 먼저 그려지면 다크 모드 사용자에게 밝은 화면이 번쩍입니다.
그래서 테마를 정하는 몇 줄만 `<head>`에서 즉시 실행하고, 나머지 스크립트는 모두 `defer`로 불러옵니다.

**GitHub API 레이트 리밋 대비**: 인증 없이는 시간당 60회까지만 요청할 수 있습니다.
Live Server는 파일을 저장할 때마다 새로고침하므로, 응답을 `sessionStorage`에 10분 동안 저장해 같은 요청을 반복하지 않게 했습니다.
403 응답을 받으면 에러 화면에 몇 분 뒤 다시 시도하면 되는지 보여 줍니다. "다시 시도" 버튼은 캐시를 무시하고 새로 요청합니다.

**보안**: 저장소 설명처럼 외부에서 온 글자는 `innerHTML`에 넣기 전에 `escapeHTML()`로 바꿔서,
설명에 `<script>`가 들어 있어도 글자로만 보이게 했습니다. 링크는 `http(s)` 주소만 허용합니다.

**접근성**: 키보드 포커스 표시, 본문 바로가기 링크, `aria-expanded`/`aria-pressed`/`aria-invalid`, 움직임 줄이기 설정(`prefers-reduced-motion`) 대응을 넣었습니다.

## 실행 방법

1. 저장소를 내려받습니다.
2. VS Code에서 폴더를 열고, **Live Server** 확장을 설치합니다.
3. `index.html`에서 오른쪽 클릭 → **Open with Live Server**

### 상태별 화면 미리보기

일부러 오류를 내지 않아도 주소 뒤에 쿼리를 붙이면 상태별 화면을 볼 수 있습니다. 스크린샷 찍을 때 편합니다.

- `index.html?state=loading`: 로딩 상태
- `index.html?state=error`: 에러 상태
- `index.html?state=empty`: 빈 상태

## 내 정보로 바꾸기

- [ ] `js/config.js`: `githubUsername`을 본인 아이디로 (지금은 GitHub 예시 계정 `octocat`)
- [ ] `index.html`: `TODO` 주석이 있는 곳(이름, 소개, 기술 스택, 연락처, 링크)
- [ ] `images/`: 프로필 사진을 넣고 `index.html`의 `src`, `alt` 수정
- [ ] `README.md`: 배포 URL, 스크린샷 교체
- [ ] (선택) `js/config.js`: `formspreeEndpoint`에 Formspree 폼 주소를 넣으면 실제 메일 전송

## 배포 (GitHub Pages)

1. GitHub에 새 저장소를 만들고 이 폴더의 파일을 올립니다. (`index.html`이 저장소 맨 위에 있어야 합니다)
2. 저장소 **Settings → Pages**로 이동합니다.
3. **Source**를 `Deploy from a branch`, **Branch**를 `main` / `/ (root)`로 정하고 저장합니다.
4. 1~2분 뒤 `https://아이디.github.io/저장소이름/`으로 접속합니다.
   - 저장소 이름을 `아이디.github.io`로 만들면 `https://아이디.github.io/`가 주소가 됩니다.
5. 모든 경로를 상대 경로(`css/style.css`)로 적었기 때문에 어느 주소에 배포해도 그대로 동작합니다.
