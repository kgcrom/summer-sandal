# 변경 기록

위키에 일어난 일을 날짜순으로 덧붙인다. 지난 항목은 고치지 않는다.

## [2026-11-16] setup | 위키 뼈대 생성

- 기준 태그를 정했다: spring-framework `v7.0.10`, spring-boot `v4.1.2`.
- `summer-sandal` 이 `summer-framework` 를 `api` 로 의존하게 했다.

## [2026-11-17] query | XML 빈 로딩 사용법과 호출 흐름

`ClassPathXmlApplicationContext` 사용 예시와 `spring-beans.xsd` 기능을 정리했다. XML → BeanDefinition 등록 → getBean 생성 흐름을 `wiki/spring/xml-bean-loading.md` 에 남겼다.

## [2026-11-17] setup | 조작 페이지 형식 추가

`wiki/visual/xml-to-bean.html` 을 만들었다. XML 등록과 객체 생성을 한 걸음씩 본다. 변환기는 `wiki/` 의 `.html` 에 공통 CSS 를 넣어 옮긴다.

## [2026-12-15] setup | 조작 페이지를 스크롤 엔진으로 바꿈

`wiki/visual/xml-to-bean.html` 의 버튼식 조작 영역을 스크롤 엔진(`scripts/site/scrolly.js`)으로 바꿨다. 걸음은 하는 일에 따라 장으로 묶는다. 새 페이지는 `wiki/visual/_template.html` 에서 시작하고 `scripts/check_visual.py` 로 점검한다.

## [2026-12-19] setup | 학습 고리와 단계 목록

`AGENTS.md` 에 「학습 고리」와 「시작」 작업을 더했다. 넣기는 사람이 쓴 「내 말로 3줄」에서 시작한다. `wiki/roadmap.md` 에 갈래 1 을 8단계로 나눴다.

## [2026-12-19] query | 등록과 꺼내기의 뼈대

01 단계 카드를 위해 정의 맵, 싱글톤 캐시, `getBean` 의 캐시 확인 자리를 찾아 `wiki/spring/xml-bean-loading.md` 에 남겼다.

## [2026-12-19] setup | 01 단계 시작

`wiki/roadmap.md` 의 01(이름으로 등록하고 꺼내기)을 「진행」으로 바꾸고 단계 카드를 적었다. 범위는 카드 그대로 정했다.

## [2026-12-19] setup | 무엇을 언제 보나

`AGENTS.md` 에 「사용법은 구현 전, 안쪽 구조는 구현 후」 기준을 더했다. `wiki/roadmap.md` 의 동작 설명과 01 카드에서 설계 답이 드러나는 표현을 뺐다. Spring 지도의 안쪽 구조 섹션과 조작 페이지 머리에 「구현 후」 표시를 붙였다.

## [2026-12-26] setup | 구현 중 AI 도움을 사용법으로 좁힘

`AGENTS.md` 의 힌트 단계에서 Spring 코드 설명과 코드 예시를 뺐다. 구현 중에는 라이브러리 사용법만 돕고, 답은 `wiki/howto/` 에 쌓는다. 단계마다 배운 것은 `wiki/steps/` 에 간단한 그림 페이지(`.html`)로 남긴다. 변환기가 깨진 링크, 닿지 않는 페이지, 노트 없이 끝난 단계를 막는다.

## [2026-12-26] setup | 조작 페이지에서 바뀐 곳을 보이게 함

Python Tutor, Learnable Programming, Distill 과 견주어 스크롤 엔진을 고쳤다. 직전 걸음에서 바뀐 값에 밑줄을, 실험을 켜면 기본 흐름과 다른 걸음에 「기본과 다름」을 붙인다. 호출 스택을 맨 위로 올려 낮은 화면에서도 보이게 했다. 근거는 GitHub 의 그 줄로 연결한다.
