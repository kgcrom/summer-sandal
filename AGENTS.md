# summer-sandal

Spring Framework 와 Spring Boot 를 0부터 직접 만들며 배우는 레포다. 제품을 만드는 것이 목적이 아니다. 직접 만들고 실패하면서 아는 영역을 넓히는 것이 목적이다.

- `summer-framework`: Spring Framework 에 대응한다.
- `summer-sandal`: Spring Boot 에 대응한다. `summer-framework` 를 `api` 로 의존한다.
- 배운 것은 Andrej Karpathy 의 LLM Wiki 방식으로 쌓는다. 원문: https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f

## 누가 어디에 쓰나

| 경로 | 쓰는 쪽 | 규칙 |
|---|---|---|
| `summer-framework/src`, `summer-sandal/src` | 사람 | AI 는 쓰지 않는다. 구현 중에는 라이브러리 사용법만 돕는다. 리뷰는 구현 후에 한다 |
| `raw/` | 사람 | AI 는 읽기만 한다 |
| `wiki/` | AI | 사람은 읽고 방향을 준다 |
| `scripts/`, `.github/`, 빌드 설정 | AI | 요청받았을 때 고친다 |
| `site/` | 생성물 | 손으로 고치지 않는다. 커밋하지 않는다 |

- AI 는 협업자다. 방향은 언제든 사람이 정하고 바꾼다. 사람이 단계 순서, 범위, 규칙을 바꾸면 AI 는 이유를 묻지 않고 따른다. 그 결정을 `wiki/roadmap.md` 와 `log.md` 에 남긴다.
- AI 는 제안할 수 있다. 제안은 대안과 그 대가를 함께 보이고, 사람이 고른 뒤에 실행한다.
- **구현은 AI 도움 없이 한다.** `summer-*` 의 구현 코드, 의사코드, 설계, 버그 수정안은 대화로도 주지 않는다. 사용자가 구현을 물으면 이 규칙을 알리고 되묻는다.
- **도구 사용법은 돕는다.** XML 파서, reflection, Gradle, Kotest 처럼 구현에 쓰는 라이브러리와 언어 기능이다. 아래 「사용법」 작업을 따른다.
- 리뷰할 때는 틀린 곳과 이유를 말한다. 고친 코드를 대신 쓰지 않는다.

## 폴더

```
raw/steps/NN-이름.md     사람이 쓰는 단계 노트 (가설 · 막힌 곳 · 실패)
wiki/index.md            전체 목차. 질문을 받으면 여기부터 읽는다
wiki/roadmap.md          단계 목록과 상태. 다음에 할 단계를 여기서 고른다
wiki/log.md              날짜순 기록. 덧붙이기만 한다
wiki/steps/              단계마다 배운 것. 간단한 그림 페이지 (.html, _template.html 은 템플릿)
wiki/howto/              구현에 쓴 라이브러리·언어 기능의 사용법. 기능 1개 = 1페이지
wiki/concepts/           개념 1개 = 1페이지
wiki/spring/             Spring 코드 지도 (경로:줄 @태그)
wiki/summer/             내 구현이 Spring 과 같은 점 · 다른 점
wiki/visual/             눌러 보며 익히는 조작 페이지 (.html, _template.html 은 템플릿)
scripts/build_site.py    wiki/ → site/ HTML 변환
scripts/site/            공통 CSS, 스크롤 엔진 (scrolly.js · scrolly.css)
```

## 학습 고리

**한 단계는 작게 자르고, 같은 고리를 여러 번 돈다.** AI 가 정리한 위키는 막혔을 때 펴 보는 지도다. 배움은 사람이 위키를 덮고 꺼내 구현할 때 생긴다.

| 순서 | 누가 | 하는 일 | 남는 곳 |
|---|---|---|---|
| 1. 시작 | AI | 단계 카드를 보인다 (범위, 설계 질문, 끝 조건) | 대화, `wiki/roadmap.md` |
| 2. 가설 | 사람 | 위키를 덮고 「질문」, 「가설」을 쓴다 | `raw/steps/NN-이름.md` |
| 3. 구현 | 사람 | 끝 조건 테스트부터 쓰고 구현한다. AI 에게는 사용법만 묻는다 | `summer-*/src`, `wiki/howto/` |
| 4. 내 말로 | 사람 | 「막힌 곳」과 「내 말로 3줄」을 쓴다 | `raw/steps/NN-이름.md` |
| 5. 넣기 | AI | 틀린 곳만 짚고 위키에 넣는다 | `wiki/` |
| 6. 커밋 | 사람이 요청 | 코드, 노트, 배운 것 페이지를 함께 커밋한다 | git, GitHub Pages |

- 한 단계의 크기는 끝 조건 테스트 1~3개, 하루 안이다. 넘으면 단계를 나눈다.
- 한 단계는 새 동작 하나만 더한다. 예: "ref 를 늦게 푼다" 는 한 단계, "ref 와 생성자 주입" 은 두 단계다.
- 단계 순서는 `wiki/roadmap.md` 를 따른다. 남은 질문에서 새 단계가 나오면 목록에 끼워 넣는다.

### 무엇을 언제 보나

**겉에서 보는 사용법은 구현 전에 보고, 안쪽 구조는 구현 후에 본다.** 가설 전에 안쪽 구조를 보면 내 설계 대신 본 설계를 따라 하게 된다. 틀릴 기회가 사라진다.

| 시점 | 봐도 되는 것 | 보지 않는 것 |
|---|---|---|
| 구현 전 | 단계 카드, 위키의 사용법 섹션, Spring 공식 문서의 사용 예 | Spring 소스, 호출 흐름, 코드 지도, 조작 페이지의 걸음 |
| 30분 넘게 막혔을 때 | 막힌 곳에 필요한 한 곳만 | 그 밖의 안쪽 구조 |
| 구현 후 | 전부. 내 설계와 다른 곳을 「막힌 곳」에 적는다 | - |

- AI 는 이 표를 따라 페이지를 나눈다. 안쪽 구조를 담은 섹션과 조작 페이지 머리에는 「구현 후에 연다」 표시를 둔다.
- 단계 카드의 설계 질문에는 답이 드러나지 않게 쓴다. 카드의 「지도」 칸은 「구현 후, 또는 30분 넘게 막혔을 때」 연다고 적는다.

### 구현 중 힌트는 단계적으로 준다

**사용자가 막혔다고 하면 아래 순서로 한 칸씩만 준다.** 사용자가 더 달라고 할 때 다음 칸으로 간다.

1. 되묻기: 지금 무엇이 되고 무엇이 안 되는지, 가설이 무엇이었는지 묻는다.
2. 사용법: 막힌 곳이 도구라면 「사용법」 작업으로 답한다.
3. 위키: 도구가 아니라면 볼 페이지와 섹션 이름만 알려 준다. 내용을 풀어 설명하지 않는다.

## 다섯 가지 작업

### 사용법

구현 중에 라이브러리나 언어 기능을 물으면 시작한다.

1. `wiki/howto/` 에 답이 있으면 그 페이지로 답한다.
2. 없으면 공식 문서를 근거로 답한다. **예제 소재는 빈·컨테이너와 무관한 것으로 쓴다.** 예: XML 파서는 책 목록, reflection 은 `Person` 클래스. 빈 이름, `property`, 주입이 나오는 예제는 구현의 답이 된다.
3. 여러 기능을 어떻게 엮어 구현할지는 말하지 않는다.
4. 다시 쓸 만하면 `wiki/howto/이름.md` 에 남긴다. 기능이 같으면 새로 만들지 않고 있는 페이지를 고친다. `index.md` 를 갱신하고 `log.md` 에 `query` 로 덧붙인다.

### 묻기

1. `wiki/index.md` 를 읽는다.
2. 관련 페이지를 읽는다. 답이 있으면 Spring 소스를 열지 않는다.
3. 답이 없으면 아래 「Spring 소스 읽기」 규칙으로 찾는다.
4. 답한다. 근거는 `경로:줄 @태그` 로 붙인다.
5. 새로 찾은 것을 `wiki/spring/` 에 남긴다. `index.md` 를 갱신한다. `log.md` 에 한 줄을 덧붙인다.

### 시작

사용자가 "다음 단계" 또는 "NN 시작" 이라고 하면 시작한다. 구현 코드는 주지 않는다.

1. `wiki/roadmap.md` 에서 다음 단계를 고른다. 앞 단계 노트의 「남은 질문」도 읽는다.
2. 그 주제의 `wiki/spring/` 페이지를 읽는다. 없으면 「묻기」 규칙으로 먼저 만든다.
3. 단계 카드를 대화에 보인다. 카드는 아래 다섯 칸이다.
   - 목표: 이 단계가 끝나면 되는 일, 한 문장
   - 끝 조건: 통과해야 할 테스트를 문장으로 1~3개 쓴다. 테스트 코드는 쓰지 않는다
   - 넣는 것, 빼는 것: Spring 기능 중 이번에 하는 것과 미루는 것
   - 설계 질문: 구현 전에 사람이 답할 질문 2~3개. 답은 주지 않는다
   - 지도: 구현 후, 또는 30분 넘게 막혔을 때 볼 위키 페이지와 Spring `경로:줄 @태그`. 이 시점을 카드에 적는다
4. 카드가 1~3개 테스트, 하루 안에 들지 않으면 단계를 나누고 다시 보인다.
5. 사용자가 범위를 정하면 `wiki/roadmap.md` 의 그 단계를 「진행」으로 바꾸고 카드 내용을 적는다. `log.md` 에 한 줄을 덧붙인다.

### 넣기

사용자가 `raw/steps/NN-이름.md` 를 쓰고 "넣어줘" 라고 하면 시작한다. 한 번에 노트 하나만 넣는다.

1. 노트와 그 단계의 커밋 diff 를 읽는다.
2. 노트의 「내 말로 3줄」을 먼저 읽는다. 비어 있으면 사용자에게 먼저 쓰게 하고 멈춘다. AI 가 요약을 대신 쓰지 않는다.
   - 그 3줄에서 틀린 곳, 빠진 곳만 짚는다. 근거는 코드 `경로:줄` 과 Spring `경로:줄 @태그` 다.
   - 단계 카드의 끝 조건과 설계 질문 중 노트에 답이 없는 것을 알린다.
   - 강조할 곳을 묻는다.
3. `wiki/steps/_template.html` 을 복사해 `wiki/steps/NN-이름.html` 을 쓴다. 그림은 배운 핵심 하나만 그린다. 「내 말로」는 노트를 고치지 않고 옮긴다. 노트에 없는 내용은 「AI 보충」에만 쓴다.
4. 관련 `wiki/concepts/`, `wiki/summer/` 페이지를 갱신한다. 새 내용이 옛 서술과 어긋나면 페이지에 그 사실을 적는다. 그 주제의 `wiki/visual/` 페이지가 있으면 summer 기준으로 갱신한다.
5. `wiki/roadmap.md` 의 그 단계를 「끝」으로 바꾼다. 「남은 질문」에서 나온 새 단계를 목록에 끼워 넣는다.
6. `index.md` 를 갱신한다. `log.md` 에 한 줄을 덧붙인다.
7. `uv run scripts/build_site.py` 로 확인한다.

### 점검

사용자가 "점검해줘" 라고 하면 아래를 찾는다. 결과를 목록으로 보고한다. 사용자가 승인한 것만 고친다.

- 서로 어긋나는 서술, 낡은 서술
- 언급은 있는데 페이지가 없는 개념
- `wiki/howto/` 예제 중 구현의 답이 드러나는 곳
- `wiki/summer/` 서술과 실제 코드가 다른 곳
- `wiki/visual/` 페이지의 summer 동작과 실제 코드가 다른 곳
- `wiki/spring/` 인용의 태그가 사본의 현재 태그와 다른 곳
- `wiki/roadmap.md` 의 상태와 `raw/steps/`, 커밋이 다른 곳. 「진행」인 채 오래 멈춘 단계

## Spring 소스 읽기

| 사본 | 위치 | 태그 | 파일 수 (Java·Kotlin) |
|---|---|---|---|
| spring-framework | `../spring-framework` | `v7.0.10` | 9,605 |
| spring-boot | `../spring-boot` | `v4.1.2` (`springFrameworkVersion=7.0.10`) | 9,032 |

사본은 이 레포의 형제 폴더에 있다. 읽기 전용이다. 이 레포에 복사하지 않는다. 사본이 없으면 아래로 받는다.

```bash
git clone --depth 1 --branch v7.0.10 https://github.com/spring-projects/spring-framework ../spring-framework
git clone --depth 1 --branch v4.1.2 https://github.com/spring-projects/spring-boot ../spring-boot
```

토큰은 파일을 읽을 때 든다. 그래서 읽는 양을 줄인다.

1. **위키부터 읽는다.** `wiki/spring/` 에 답이 있으면 소스를 열지 않는다.
2. **파일을 통째로 읽지 않는다.** `DefaultListableBeanFactory.java` 는 2,813줄이다. 줄 범위만 읽는다.
   - 파일 찾기: `rg --files -g "ClassName.java" ../spring-framework`
   - 줄 찾기: `rg -n "메서드이름\(" 파일경로`
   - 읽기: 찾은 줄 앞뒤 범위만 `offset`·`limit` 으로 읽는다.
3. **찾은 것은 `wiki/spring/` 에 남긴다.** 같은 것을 두 번 찾지 않는다.
4. **태그를 바꾸지 않는다.** 태그를 올리면 줄 번호가 바뀐다. 올릴 때는 이 표와 `wiki/spring/` 인용을 함께 고친다.

여러 파일을 거치는 호출 흐름은 보조 에이전트(`Explore`)에 맡긴다. 결과는 위치와 이름만 받는다. 판단은 본 대화가 한다.

Boot 4 는 폴더가 나뉘어 있다. 핵심은 `core/spring-boot`, `core/spring-boot-autoconfigure` 에 있다. 기능별 코드는 `module/` 아래 128개 폴더에 있다.

인용 형식은 아래와 같다. 경로는 사본 루트 기준이다.

```
DefaultListableBeanFactory#registerBeanDefinition — 빈 정의를 이름으로 등록한다
  spring-beans/src/main/java/org/springframework/beans/factory/support/DefaultListableBeanFactory.java:1252 @v7.0.10
SpringApplication#run — 앱을 시작하고 컨텍스트를 돌려준다
  core/spring-boot/src/main/java/org/springframework/boot/SpringApplication.java:292 @v4.1.2
```

## 위키 형식

- 한 페이지는 한 주제다. 파일 이름은 영어 kebab-case 다.
- `# 제목` 은 페이지에 하나다. 제목 아래 첫 문단은 요약이다. 그 뒤는 `## 섹션` 으로 나눈다.
- 섹션 첫 문장은 결론이다. 굵게 쓴다.
- 위키 페이지끼리는 상대 경로 `.md` 로 링크한다. 위키 밖 파일은 `code` 로 경로만 쓴다.
- `log.md` 항목은 `## [2026-11-16] ingest | 제목` 형식이다. 종류는 `setup`·`ingest`·`query`·`lint` 다. `grep "^## \[" wiki/log.md | tail -5` 로 최근 기록을 본다.
- 변환기는 제목이 없거나, 링크가 깨졌거나, `index.md` 에서 닿지 않는 페이지가 있으면 실패한다. 「내 말로 3줄」이나 `wiki/steps/` 페이지 없이 「끝」이 된 단계도 실패다.

## 조작 페이지

`wiki/visual/*.html` 은 눌러 보며 익히는 페이지다. AI 가 쓴다. 예시는 `wiki/visual/xml-to-bean.html` 이다.

기준은 그 주제의 구현이 있는지로 정한다.

| 상태 | 무엇을 그리나 |
|---|---|
| `summer-*` 구현이 없다 | Spring 만 그린다. 범위는 첫 구현에 필요한 만큼으로 자른다 |
| `summer-*` 구현이 있다 | summer 구조로 그린다. Spring 과 다른 곳은 같은 화면에 나란히 놓는다 |

- 구현이 없는 summer 동작을 지어내 그리지 않는다. 그것은 구현을 대신 쓰는 일이다.
- Spring 안쪽 구조를 그린 페이지는 머리에 「구현 후에 연다」 안내를 둔다. 구현 전에 봐도 되는 섹션을 그 안내에 적는다.
- 걸음마다 근거를 붙인다. Spring 은 `경로:줄 @태그`, summer 는 `경로:줄` 이다.
- 페이지 머리의 `scripts/site/base.css` 링크를 지우지 않는다. 변환기가 그 줄을 공통 CSS 로 바꾼다. 링크가 없으면 변환기가 실패한다.
- JS 는 단계 목록을 만드는 부분과 단계 하나를 그리는 부분으로 나눈다. 외부 라이브러리는 쓰지 않는다.
- 조작 페이지로 가는 링크는 `.html` 로 쓴다. `index.md` 의 「조작 페이지」에 올린다.

### 호출 흐름은 스크롤 엔진으로 쓴다

**코드가 시간 순서로 실행되는 흐름은 `wiki/visual/_template.html` 을 복사해 시작한다.** 글을 내리면 오른쪽 고정 칸이 그 걸음의 상태로 바뀐다. 엔진은 `scripts/site/scrolly.js`, `scripts/site/scrolly.css` 다.

| 페이지가 쓰는 것 | 엔진이 그리는 것 |
|---|---|
| `PANES`: 오른쪽 칸 목록 (`code` · `cards` · `stack` · `html`) | 위 고정 막대의 실험 상자와 장 지도 |
| `OPTIONS`: 실험 체크 상자 | 장 머리 (번호 · 제목 · 목표 · 걸음 목록) |
| `build(opt)`: `{ base, chapters }` 를 돌려주는 모델 | 걸음 문단, 고정 칸, 장 끝 상태 |
| 카드의 `key`: 걸음이 바뀌어도 같은 대상이면 같은 값 | 직전 걸음에서 바뀐 값의 밑줄, 실험을 켰을 때 「기본과 다름」 표시 |
| `srcTag`, `srcBase`: 태그와 GitHub 주소 앞부분 | 걸음의 근거를 그 태그의 GitHub 줄로 여는 링크 |

- 걸음은 장으로 묶는다. 실패로 끝나지 않는 흐름에서 장은 3~6개, 장마다 걸음은 2~8개다.
- 장마다 `id` 를 붙인다. 실험을 바꿔도 같은 일을 하는 장이면 같은 `id` 다. 실험을 바꾸면 엔진이 같은 `id` 의 장으로 간다.
- 페이지를 쓰거나 엔진을 고친 뒤 `uv run scripts/check_visual.py` 를 돌린다. 실험 조합을 모두 만들어 규칙 위반과 JS 오류를 찾는다.
- 장 경계는 모델(`build`)이 정한다. 경계는 「하는 일」이 바뀌는 곳에 둔다. 빈 하나를 만드는 도중에 끊지 않는다. 호출이 한 단계 깊어지는 곳(`ref` 때문에 다른 빈을 먼저 만든다)은 장을 나눠도 된다.
- 장의 `goal` 은 「이 장에서 하는 일」 한 문장이다. `done` 은 「장이 끝난 뒤 상태」를 숫자로 쓴 한 문장이다.
- 걸음의 `title` 은 동작 문장이다. `body` 는 3문장 이하다. `src` 는 빠뜨리지 않는다.
- 오른쪽 칸은 4줄 이하다. `half` 칸 둘이 한 줄이다. 줄이 많으면 독자가 어디가 바뀌었는지 찾지 못한다.
- `scripts/site/` 의 CSS·JS 는 `<link rel="stylesheet" href=...>`, `<script src=...></script>` 모양으로만 링크한다. 다른 모양은 인라인되지 않아 변환기가 실패한다.
- 엔진을 고치면 이 레포의 모든 조작 페이지가 바뀐다. 고친 뒤 모든 `wiki/visual/*.html` 을 브라우저로 연다.
- 구조(무엇이 무엇을 가지나)는 이 엔진으로 그리지 않는다. 정적 그림과 글로 쓴다.
- 이름이 `_` 로 시작하는 파일은 변환기가 `site/` 로 옮기지 않는다.

## 명령

```bash
./gradlew build                  # 두 모듈 빌드 · 테스트
uv run scripts/build_site.py     # wiki/ → site/
uv run scripts/check_visual.py   # 조작 페이지를 헤드리스 크롬으로 점검 (로컬, 크롬 필요)
```

`main` 에 push 하면 `.github/workflows/pages.yml` 이 `site/` 를 만들어 GitHub Pages 로 배포한다.

## push 계정

이 레포는 레포 주인 계정으로만 커밋하고 push 한다. 주인은 `origin` URL 의 owner 다. `gh` 활성 계정은 회사 계정 그대로 둔다. 전환하지 않는다.

| 장치 | 하는 일 |
|---|---|
| 레포 설정의 인증 도우미 | push 가 항상 주인 계정의 토큰을 쓴다. `gh` 활성 계정과 상관없다 |
| `.githooks/pre-push` | 주인 계정이 `gh` 에 없거나 고정 설정이 없으면 push 를 막는다 |
| `.githooks/pre-commit` | 작성자·커미터 메일이 주인의 메일이 아니면 커밋을 막는다 |

새로 clone 하면 아래를 한 번 실행한다. 레포 설정만 바꾼다. 전역 설정은 바꾸지 않는다.

```bash
sh .githooks/setup.sh
```

- `pre-commit` 은 `<owner>@...` 와 `...+<owner>@users.noreply.github.com` 메일만 통과시킨다. `user.name`·`user.email` 은 레포 설정에 직접 넣는다.
- hook 은 `git commit`·`git push` 만 막는다. `gh pr create` 같은 `gh` 명령은 활성 계정으로 실행된다. 이 레포에서 `gh` 로 글을 쓰는 명령은 실행 전에 사용자에게 계정을 확인받는다.
- `--no-verify` 는 hook 을 건너뛴다. 쓰지 않는다.
