# 테트리스 (교육용)

HTML, CSS, JavaScript만으로 만든 브라우저 테트리스 게임입니다.  
프론트엔드 입문자가 **빌드 도구 없이** 웹 게임의 기본 구조를 익히도록 설계된 교육용 프로젝트입니다.

- **기술 스택:** HTML, CSS, JavaScript (바닐라)
- **빌드:** 불필요 (npm, webpack 등 사용하지 않음)
- **라이브 데모:** `https://<username>.github.io/cursor-tetris/`  
  *(GitHub Pages 배포 후 `<username>`과 저장소 이름을 실제 값으로 바꿔 주세요)*

## 파일 구성

| 파일 | 역할 |
|------|------|
| `index.html` | 화면 구조 (보드, 점수, 버튼, 조작법, 게임 오버 UI) |
| `style.css` | 레이아웃, CSS Grid 보드, 블록 색상 |
| `script.js` | 게임 로직 전체 |

## 실행 방법

### 방법 1: 파일 직접 열기

1. 저장소를 클론하거나 ZIP으로 받습니다.
2. `index.html`을 더블클릭해 브라우저에서 엽니다.

### 방법 2: Live Server (로컬 개발 권장)

VS Code 또는 Cursor에서 **Live Server** 확장을 설치한 뒤:

1. `index.html`을 엽니다.
2. 우클릭 → **Open with Live Server**를 선택합니다.

### 방법 3: GitHub Pages (배포 후)

아래 [GitHub Pages 배포 방법](#github-pages-배포-방법)을 따라 배포한 뒤, 발급된 URL로 접속합니다.

## 조작법

| 키 | 동작 |
|----|------|
| `←` (ArrowLeft) | 왼쪽으로 한 칸 이동 |
| `→` (ArrowRight) | 오른쪽으로 한 칸 이동 |
| `↓` (ArrowDown) | 한 칸 빠르게 내리기 |
| `↑` (ArrowUp) | 블록 회전 (충돌 시 취소) |
| `Space` | 즉시 낙하 (Hard Drop) |

- 모든 조작은 충돌 판정(`canMove`)을 통과할 때만 적용됩니다.
- **시작** / **재시작** 버튼으로 게임을 초기화할 수 있습니다.

## 구현 기능

| 기능 | 설명 |
|------|------|
| 게임 보드 | 10열 × 20행, CSS Grid로 렌더링 |
| 테트로미노 | I, O, T, S, Z, J, L 7종 블록 |
| 자동 낙하 | 일정 간격(800ms)으로 1칸 하강 |
| 충돌 판정 | `canMove()` — 벽·고정 블록·보드 밖 이동 차단 |
| 블록 고정 | 바닥 또는 블록 충돌 시 보드에 고정 |
| 키보드 조작 | 좌/우 이동, 소프트 드롭, 회전, 하드 드롭 |
| 줄 삭제 | 가로 한 줄이 모두 채워지면 제거 후 위 줄 하강 |
| 점수 | 삭제한 줄 수에 따라 점수 증가 (아래 표 참고) |
| 게임 오버 | 새 블록 스폰 불가 시 오버레이 표시, 입력·낙하 중단 |
| 재시작 | 보드, 점수, 타이머, 게임 상태 초기화 |

### 점수 규칙

| 삭제한 줄 수 | 획득 점수 |
|-------------|----------|
| 1줄 | 100점 |
| 2줄 | 300점 |
| 3줄 | 500점 |
| 4줄 | 800점 |

### 게임 오버 조건

새 블록을 스폰 위치(`row: 0`, `col: 3`)에 둘 수 없을 때 게임 오버가 됩니다.  
**재시작** 버튼을 누르면 보드, 점수, `setInterval` 타이머, 게임 상태가 모두 초기화됩니다.

## 품질 점검 방법

배포 전·후 아래 항목을 브라우저에서 수동으로 확인합니다.

1. **로드** — 보드(10×20), 점수 `0`, 시작/재시작 버튼, 조작법이 표시되는지
2. **스타일** — `style.css`가 적용되어 다크 테마·블록 색상이 보이는지 (F12 → Network에서 404 없음)
3. **자동 낙하** — 블록이 약 0.8초마다 1칸씩 내려가는지
4. **키보드** — `←` `→` `↓` `↑` `Space`가 각각 동작하는지
5. **줄 삭제** — 가로 한 줄을 채우면 줄이 사라지고 점수가 오르는지
6. **게임 오버** — 상단이 막히면 오버레이가 뜨고, 키 입력·낙하가 멈추는지
7. **재시작** — 보드·점수가 초기화되고 낙하가 다시 시작되는지
8. **콘솔** — F12 → Console 탭에 빨간 에러가 없는지
9. **타이머** — 재시작을 여러 번 눌러도 낙하 속도가 비정상적으로 빨라지지 않는지

## GitHub Pages 배포 방법

### 1. 저장소 준비

```bash
git add index.html style.css script.js README.md .gitignore
git commit -m "Add Tetris game and deployment docs"
git branch -M main
git remote add origin https://github.com/<username>/cursor-tetris.git
git push -u origin main
```

> `.cursor/` 폴더는 `.gitignore`에 포함되어 있어 커밋되지 않습니다.

### 2. GitHub Pages 설정

1. GitHub 저장소 → **Settings** → **Pages**
2. **Build and deployment**
   - Source: **Deploy from a branch**
   - Branch: **main** / **/ (root)**
3. **Save** 클릭

### 3. 배포 확인

- 1~2분 후 `https://<username>.github.io/<repository-name>/` 에서 게임이 실행되는지 확인합니다.
- 저장소 이름이 `cursor-tetris`이면 URL은 `https://<username>.github.io/cursor-tetris/` 입니다.
- README 상단 **라이브 데모** 링크를 실제 URL로 업데이트합니다.

### 배포에 포함할 파일

| 포함 | 파일 |
|------|------|
| ✅ | `index.html`, `style.css`, `script.js`, `README.md`, `.gitignore` |
| ❌ | `.cursor/` (에이전트 설정, 게임 실행 불필요) |

## 향후 개선 아이디어

- 난이도 조절 (낙하 속도 증가)
- 다음 블록 미리보기
- 홀드(Hold) 기능
- 모바일 터치 조작
