# Portfolio — Lee CHANGJIN (이창진)

코디세이(대전이노베이션아카데미) AI/SW 기초 과정 · **웹 기초와 프론트엔드** 필수 미션
「나를 소개하는 웹페이지 처음부터 만들기」 제출물입니다.

외부 라이브러리 없이 **순수 HTML / CSS / JavaScript**만으로 만든 반응형 포트폴리오이며,
GitHub API로 저장소 목록을 실시간으로 불러와 Projects 섹션에 렌더링합니다.

- **배포 URL**: https://nmariner-leechangjin.github.io/1-1-my-portfolio/
- **저장소**: https://github.com/nmariner-leechangjin/1-1-my-portfolio

---

## 1. 미리보기

| 데스크톱 (1280px) | 모바일 (390px) | 다크 모드 |
| --- | --- | --- |
| ![데스크톱 스크린샷](images/screenshot-desktop.png) | ![모바일 스크린샷](images/screenshot-mobile.png) | ![다크 모드 스크린샷](images/screenshot-dark.png) |

---

## 2. 사용 기술

| 구분 | 내용 |
| --- | --- |
| 마크업 | HTML5 — `header` · `nav` · `main` · `section` · `article` · `figure` · `footer` 시맨틱 구조 |
| 스타일 | CSS3 — CSS 변수, Flexbox, Grid, 미디어 쿼리, `[data-theme="dark"]` 테마, transition, box-shadow |
| 동작 | JavaScript (ES6+) — `querySelector`, `addEventListener`, `classList`, `fetch`, `async/await`, `IntersectionObserver`, `localStorage` |
| 배포 | Git / GitHub, GitHub Pages |
| 글꼴 | Google Fonts — Noto Sans KR, JetBrains Mono (아이콘은 직접 만든 인라인 SVG) |

> React · Vue · jQuery · Bootstrap · Tailwind 등 **외부 라이브러리와 프레임워크는 사용하지 않았습니다.**

---

## 3. 폴더 구조

```
1-1-my-portfolio/
├── index.html              메인 페이지
├── css/
│   └── style.css           전체 스타일 (변수 → 기본 → 섹션 → 반응형 순서)
├── js/
│   └── main.js             테마, 메뉴, 스크롤, 애니메이션, API, 폼 검증
├── images/
│   ├── profile.svg         프로필 일러스트 (직접 만든 SVG)
│   ├── screenshot-desktop.png
│   ├── screenshot-mobile.png
│   └── screenshot-dark.png
└── README.md
```

---

## 4. 구현 기능

### 4-1. 인터랙션과 기준값

| 기능 | 동작 | 기준값 |
| --- | --- | --- |
| 햄버거 메뉴 | 768px 미만에서 버튼 표시, 클릭 시 `classList.toggle('active')`로 메뉴 열고 닫기 (ESC·메뉴 링크 클릭 시 자동 닫힘) | 브레이크포인트 **768px** |
| 부드러운 스크롤 | 네비게이션 앵커 클릭 시 해당 섹션으로 이동 (`scrollIntoView`, `prefers-reduced-motion`이면 즉시 이동) | — |
| 스크롤 탑 버튼 | 스크롤이 일정 거리 이상일 때 버튼 표시, 클릭 시 페이지 맨 위로 | **300px 이상** |
| 네비게이션 스타일 | 스크롤 시 배경·테두리·그림자 변경 | **60px 이상** |
| 다크 모드 | 토글 시 `html[data-theme]` 전환, 선택값을 `localStorage`에 저장해 새로고침 후에도 유지 | — |
| 스크롤 애니메이션 | `IntersectionObserver`로 화면에 들어온 요소에 `is-visible` 클래스 추가 | **threshold 0.2** |
| 폼 유효성 검사 | 이름·이메일·메시지 필수값 + 이메일 정규식 검증, 필드 바로 아래 에러 메시지, `event.preventDefault()` 처리 | — |
| 언어별 필터 (보너스) | `filter()`로 언어별 저장소만 표시, `전체 / Python / 기타` 버튼 | — |
| 타이핑 효과 (보너스) | Hero 문구를 한 글자씩 출력·삭제 반복 | — |
| 폼 실제 전송 (보너스) | Formspree 엔드포인트로 `fetch` POST 전송 및 성공/실패 안내 | — |
| 시스템 다크 모드 감지 (보너스) | 저장된 값이 없으면 `prefers-color-scheme`을 따라 시작 | — |

### 4-2. 상태 관리 흐름 (이벤트 → 상태 변경 → 화면 업데이트)

이 사이트는 다음 4가지 흐름으로 동작합니다.

1. **테마**: 테마 토글 클릭 → `theme` 상태 변경 → `data-theme` 속성과 버튼 `aria-pressed` 갱신 → 전체 색상 변경
2. **API**: 페이지 로드·재시도 클릭 → `projectsState.status`가 `loading → success | error | empty`로 변경 → Projects 섹션 다시 렌더링
3. **폼**: 입력·제출 이벤트 → 필드별 오류 상태 변경 → 해당 필드의 에러 메시지 표시/숨김
4. **필터**: 필터 버튼 클릭 → `filter` 상태 변경 → `filter()` 결과만 카드로 다시 렌더링

### 4-3. GitHub API 연동

- 엔드포인트: `https://api.github.com/users/nmariner-leechangjin/repos?sort=updated&per_page=12`
- `fetch` + `async/await` + `try/catch`로 요청하고, 아래 4가지 상태를 모두 UI로 표현합니다.

| 상태 | 화면 |
| --- | --- |
| 로딩 | 스피너 + "프로젝트를 불러오는 중입니다…" |
| 성공 | 저장소 카드 목록 (이름·설명·언어·스타 수·업데이트 날짜) |
| 에러 | "프로젝트를 불러올 수 없습니다" + 원인 안내 + **다시 시도** 버튼 |
| 빈 데이터 | "표시할 프로젝트가 없습니다." |

- 인증 없이 호출하면 시간당 60회 제한이 있으므로, **403 응답은 레이트 리밋으로 구분**해
  "GitHub API 호출 한도(시간당 60회)를 초과했습니다. 잠시 후 다시 시도해 주세요."를 함께 보여 줍니다.
- 저장소 이름·설명은 외부 데이터이므로 렌더링 전에 HTML 이스케이프 처리합니다.

### 4-4. 접근성

- 본문 바로가기 링크, `aria-label`·`aria-expanded`·`aria-pressed`·`aria-live` 사용
- 모든 이미지에 의미 있는 `alt`, 모든 폼 요소에 `<label for>` 연결
- 키보드 포커스 표시(`:focus-visible`), `prefers-reduced-motion`에서 애니메이션 최소화

---

## 5. 설계 의도 및 코드 설명 (아키텍처 · 핵심 원리)

### 5-1. HTML / CSS / JavaScript 파일 분리 이유와 역할

| 파일 | 역할 | 분리 이유 (관심사의 분리) |
| --- | --- | --- |
| `index.html` | 문서의 구조와 의미(시맨틱 마크업) | 콘텐츠 수정 시 스타일·로직을 건드리지 않음 |
| `css/style.css` | 색상, 글꼴, 레이아웃, 반응형, 다크 모드 | 디자인 변경과 테마 확장을 한 파일에서 일괄 관리 |
| `js/main.js` | 이벤트 처리, 상태 관리, API 연동, 폼 검증 | 동적 동작을 독립적으로 디버깅하고 브라우저 캐싱 활용 |

### 5-2. 시맨틱 태그 선택 기준

- `<header>`: 페이지 최상단 로고, 내비게이션, 다크 모드 버튼을 담는 도입부 영역
- `<nav>`: 섹션 간 이동(`#about`, `#skills`, `#projects`, `#contact`)을 담당하는 주요 탐색 링크 묶음
- `<main>`: 문서의 핵심 본문을 감싸 스크린 리더가 본문으로 바로 건너뛸 수 있도록 지정
- `<section>`: Hero, About, Skills, Projects, Contact 등 주제별로 독립된 구획을 나눌 때 사용
- `<article>`: GitHub 저장소 카드처럼 그 자체로 독립적인 완결성을 가지는 콘텐츠 단위에 사용
- `<figure>`: 프로필 일러스트 SVG와 설명을 의미 있게 묶을 때 사용
- `<footer>`: 저작권 및 외부 링크 등 문서 하단 부가 정보 영역

### 5-3. CSS 변수(`:root`)로 관리하는 이점

`css/style.css` 최상단 `:root`에 색상(`--paper`, `--ink`, `--accent`), 글꼴(`--font-sans`, `--font-mono`), 간격(`--header-h`, `--wrap`, `--section-y`), 그림자(`--shadow`)를 정의했습니다.

1. **다크 모드 일괄 전환**: `[data-theme="dark"]` 선택자에서 CSS 변수 값만 덮어쓰면 모든 섹션과 카드의 색상이 한 번에 바뀝니다.
2. **유지보수 효율**: 포인트 색상이나 여백을 수정할 때 여러 선택자를 찾아 고칠 필요 없이 `:root` 한 줄만 바꾸면 전체에 반영됩니다.
3. **디자인 일관성**: 동일한 토큰을 재사용해 페이지 전반의 톤과 간격이 어긋나지 않습니다.

### 5-4. `onclick` 인라인 속성 대신 `addEventListener`를 사용한 이유

| 비교 항목 | 인라인 `onclick` | `addEventListener` (적용) |
| --- | --- | --- |
| HTML과 JS 분리 | HTML 태그 안에 JS 코드가 섞여 유지보수가 어려움 | HTML은 구조만 두고 동작은 `js/main.js`에 분리 |
| 다중 핸들러 | 한 요소에 하나만 등록 가능(새로 넣으면 기존 것 덮어씀) | 같은 요소·이벤트에 여러 리스너를 안전하게 추가 가능 |
| 스코프·옵션 | 전역 함수에 의존해야 함 | 클로저·모듈화 가능, `{ passive: true }` 및 이벤트 위임(`closest`) 활용 |

### 5-5. Flexbox vs Grid 적용 위치와 선택 이유

- **Flexbox (1차원: 가로 또는 세로 한 방향 정렬)**
  - 적용 위치: 헤더 내부, `.nav-menu`, `.filter-bar`, `.project-top`, `.project-meta`
  - 선택 이유: 버튼·태그·메타 정보처럼 요소 개수가 가변적이거나 한 줄 안에서 양끝 정렬(`justify-content: space-between`), 중앙 정렬, 줄바꿈(`flex-wrap`)을 깔끔하게 맞추는 데 적합합니다.
- **Grid (2차원: 행과 열을 동시에 배치)**
  - 적용 위치: `.project-grid` (`repeat(auto-fit, minmax(280px, 1fr))`), `.about-grid`, `.skills-grid`
  - 선택 이유: 카드의 가로·세로 정렬과 열 간격을 일정하게 유지하고, 화면 너비에 따라 한 줄에 들어가는 카드 수를 자동으로 조절하기 위해 사용했습니다.

### 5-6. 모바일 퍼스트(Mobile-First) 반응형 작성 이유

기본 스타일을 좁은 모바일 화면(1열 배치, 햄버거 메뉴) 기준으로 먼저 작성한 뒤, `@media (min-width: 768px)`와 `@media (min-width: 1024px)`에서 화면이 넓어질 때만 다단 Grid와 가로 내비게이션을 확장했습니다.

1. **코드 간결성**: 모바일 기본 레이아웃이 단순해, 큰 화면용 규칙을 모바일에서 다시 덮어쓰며 초기화할 필요가 없습니다.
2. **점진적 향상**: 작은 화면에서 핵심 콘텐츠와 가독성을 먼저 확보한 뒤 넓은 화면의 여백·다단 구성을 추가합니다.

### 5-7. 상태(`projectsState`) 객체를 따로 만들어 관리한 이유

`js/main.js`에서는 GitHub 프로젝트 영역의 상태를 흩어진 전역 변수(`let status`, `let repos`, `let filter`)로 두지 않고 하나의 `projectsState` 객체로 묶어 관리합니다.

```js
const projectsState = {
  status: 'idle',    // 'idle' | 'loading' | 'success' | 'error' | 'empty'
  repos: [],         // API로 받아온 저장소 배열
  filter: 'all',     // 현재 선택된 언어 필터
  errorMessage: '',  // 실패 시 안내 문구
};
```

- **그냥 변수로 나누지 않은 이유**: 변수가 따로 흩어지면 API 실패 시 `repos`는 비웠는데 `status`나 이전 에러 문구가 남아 있는 등 **상태 간 불일치 버그**가 생기기 쉽고, 어떤 함수가 어떤 변수를 바꿨는지 추적하기 어렵습니다.
- **객체 관리의 이점**: 모든 렌더링 함수(`renderFilters`, `renderStatus`, `renderProjects`)가 `projectsState` 하나만 바라보는 **단일 진실 공급원(Single Source of Truth)** 구조가 되어, **이벤트 → 상태 변경 → 화면 업데이트** 흐름을 일관되게 유지하고 디버깅하기 쉽습니다.

### 5-8. 주요 코드 흐름 상세 (`이벤트 → 상태 변경 → 화면 업데이트`)

1. **다크 모드 전환 (`initTheme`)**
   - `themeToggle` 클릭 이벤트 → 현재 `data-theme` 확인 후 `nextTheme` 결정 → `applyTheme(nextTheme)`로 `html[data-theme]` 및 `aria-pressed` 갱신 → `writeStorage('lcj-theme', nextTheme)`로 `localStorage` 저장 (새로고침 시 `initTheme()`가 저장값을 읽어 복원).
2. **GitHub API `async/await` + `try/catch` 분기 (`loadProjects`)**
   - 시작 시 `projectsState.status = 'loading'`으로 바꾸고 `renderProjects()`로 스피너 표시.
   - `try` 블록에서 `await fetch(GITHUB_API)` 호출 → `!response.ok`이면 `error.status`를 담아 `throw` → 정상 응답이면 `await response.json()` 결과를 `projectsState.repos`에 저장하고 길이에 따라 `'empty'` 또는 `'success'`로 분기.
   - `catch (error)` 블록에서 `projectsState.status = 'error'`로 전환하고, `error.status === 403`이면 시간당 60회 호출 한도 초과 안내, 그 외에는 네트워크 확인 안내를 `errorMessage`에 담아 다시 시도 버튼과 함께 렌더링.
3. **배열 메서드(`map`, `filter`)를 활용한 카드 UI 변환**
   - **언어 목록 추출**: `getLanguages(repos)`에서 `repos.map(({ language }) => language || '기타')`로 언어명만 뽑아 `new Set()`으로 중복을 제거해 필터 버튼을 생성합니다.
   - **언어 필터링**: `renderProjects()`에서 `filter === 'all'`이면 전체, 아니면 `repos.filter(({ language }) => (language || '기타') === filter)`로 조건에 맞는 저장소만 추립니다.
   - **카드 HTML 변환**: 추려진 `visibleRepos`에 `visibleRepos.map(createProjectCard).join('')`을 적용해 각 저장소 객체를 `<article class="project-card">` 문자열로 바꾼 뒤 `projectGrid.innerHTML`에 한 번에 렌더링합니다.
4. **폼 유효성 검사 및 실제 전송 (`initForm`)**
   - 각 입력 필드의 `input`(에러가 떠 있을 때 즉시 재검증) · `blur`(포커스 이동 시 검증) · 폼 `submit`(`event.preventDefault()` 후 전체 검증) 이벤트 발생 → `validators`로 필수값·이메일 정규식·최소 길이(5자) 확인 → `setFieldError()`가 `.field.invalid` 클래스와 `#필드-error` 문구를 즉시 갱신합니다.
   - 검증 통과 시 `fetch(FORMSPREE_ENDPOINT, { method: 'POST', ... })`를 `async/await` + `try/catch`로 전송하고, 성공 시 폼 초기화 및 완료 안내, 실패 시 에러 안내를 표시합니다.

---

## 6. 과제 제약사항 준수

| 제약 | 확인 |
| --- | --- |
| 외부 라이브러리 금지 (순수 HTML/CSS/JS) | ✅ 없음 (웹 폰트만 허용 범위 내 사용) |
| `var` 대신 `const` / `let` | ✅ `js/main.js`에 `var` 0건 |
| HTML 인라인 `onclick` 금지 | ✅ 0건, 전부 `addEventListener` |
| 인라인 `style="..."` 금지 | ✅ 0건, 전부 CSS 클래스·변수 |
| `<script src="js/main.js" defer>` | ✅ 적용 |
| CSS 변수 · `[data-theme="dark"]` | ✅ `:root` / `[data-theme="dark"]` |
| 네비 Flexbox · 카드 Grid | ✅ `auto-fit, minmax(280px, 1fr)` |
| 모바일 퍼스트 · 768px · 1024px | ✅ 브레이크포인트 2개 |
| hover + transition · box-shadow | ✅ 버튼·카드에 적용 |
| 로컬스토리지 테마 유지 | ✅ 확인 |

---

## 7. 실행 방법

별도 빌드 과정이 없습니다.

```bash
# 방법 1: VS Code에서 index.html 우클릭 → Open with Live Server
# 방법 2: 로컬 서버
python3 -m http.server 8000
# → http://localhost:8000
```

`index.html`을 파일로 바로 열어도 대부분 동작하지만, GitHub API 요청을 위해 로컬 서버 사용을 권장합니다.

---

## 8. 배포

- GitHub Pages (`main` 브랜치 `/` 경로)로 배포했습니다.
- 배포 URL: **https://nmariner-leechangjin.github.io/1-1-my-portfolio/**

---

© 2026 Lee CHANGJIN · [GitHub](https://github.com/nmariner-leechangjin)
