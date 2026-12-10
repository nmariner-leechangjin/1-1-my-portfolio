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
| 폼 유효성 검사 | 이름·이메일·메시지 필수값 + 이메일 정규식 검증, 필드 바로 아래 에러 메시지, `event.preventDefault()` 후 성공 메시지 | — |
| 언어별 필터 (보너스) | `filter()`로 언어별 저장소만 표시, `전체 / Python / 기타` 버튼 | — |
| 타이핑 효과 (보너스) | Hero 문구를 한 글자씩 출력·삭제 반복 | — |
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

## 5. 과제 제약사항 준수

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

## 6. 실행 방법

별도 빌드 과정이 없습니다.

```bash
# 방법 1: VS Code에서 index.html 우클릭 → Open with Live Server
# 방법 2: 로컬 서버
python3 -m http.server 8000
# → http://localhost:8000
```

`index.html`을 파일로 바로 열어도 대부분 동작하지만, GitHub API 요청을 위해 로컬 서버 사용을 권장합니다.

---

## 7. 배포

- GitHub Pages (`main` 브랜치 `/` 경로)로 배포했습니다.
- 배포 URL: **https://nmariner-leechangjin.github.io/1-1-my-portfolio/**

---

© 2026 Lee CHANGJIN · [GitHub](https://github.com/nmariner-leechangjin)
