# 인스타 성과 분석 — 바이럴 대상 확인 (2026-12-31, 영주 요청)

## 범위와 한계

- 자료: `data/insights.csv`(Graph API 로 모은 우리 계정 게시물의 조회·도달·좋아요·댓글·저장·공유, 7d 값이 있으면 7d, 없으면 24h)와 `data/posts.json`·`episodes/<id>`(시리즈·화·캡션·대본·장면 방식). 발행완료 72편(2026-10-30 ~ 12-30).
- 다른 계정의 릴스·해시태그 인기 게시물은 보지 않았다. 공식 Graph API 로는 우리 계정 자료만 받고, 비공식 수집 도구·브라우저 자동화는 저장소 규칙상 쓰지 않는다. 그래서 '바이럴 대상'은 우리 72편 안에서 확인한 것이다.
- 저장·공유·댓글이 거의 0(저장 2편 각 1, 공유 2편, 댓글 0)이라 순위는 조회 기준으로만 매길 수 있다. 조회 500 이상은 7편뿐이라 아래 공통점은 경향이지 증명이 아니다.

## 1. 바이럴 7편(조회 500 이상)

| 조회 | 편 | 시리즈 | 게시 | 캡션 첫 줄 |
| --- | --- | --- | --- | --- |
| 1,799 | The Strongest Spell, Kid Size | 연재 S1 EP.1 | 10-30 | I killed the Demon King. Then I woke up seven. |
| 1,350 | First Snow | Cozy No.5 | 11-15 | Tofu declared war on the first snow. Then sat on it and became a hat. |
| 1,249 | One Leaf Umbrella | Tiny No.5 | 11-14 | One leaf, two polite friends, zero dry fur. The turtle had it figured out. |
| 845 | The Secret Manual | Wuxia No.7 | 11-22 | Yun stole her master's secret manual. Page one: brew tea. |
| 610 | The Teahouse Rumor | Wuxia No.5 | 11-16 | The whole town knew who the greatest master was. Except his own student. |
| 542 | The Thunder Night | Cozy No.9 | 11-29 | Thunder night. Bean hides. Tofu stands guard… with a very puffy tail. |
| 534 | The Borrowed Carrot | Tiny No.9 | 11-26 | Clover borrowed one carrot "just for a second"... and ate all of it. |

시리즈 평균(전 기간): Wuxia 284 · Cozy 272 · Tiny 246 · 연재 207. 중앙값은 125~172 로 비슷하고, 평균 차이는 위 바이럴 몇 편이 만든다.

## 2. 공통점(경향)

1. **단편 6편 + 연재 1화.** 연재는 1화(높은 설정 한 줄: 마왕을 죽였더니 7살) 뒤로 500 을 넘은 편이 없다.
2. **물건 하나·욕심 하나를 둘러싼 작은 장난/소동.** 첫눈과의 전쟁, 잎사귀 하나 양보, 몰래 본 비급, 빌린 당근 한 개, 천둥 무서워하기, '최고의 고수' 소문. 큰 사건이 아니라 누구나 겪는 작은 상황 + 몸 개그 반전.
3. **캡션 첫 줄이 웃긴 결과까지 말한다.** 7편 모두 '설정 + 결과(펀치라인)' 한 줄(“…and ate all of it”, “Page one: brew tea”, “became a hat”). 조회 하위 6편(0~110, 0 은 수집값 이상 가능) 중 3편은 결과를 숨긴 예고형이었다 — “has three plans to stop him”(30), “does something nobody expected”(109), “is determined to catch the artist”(110). 그 위 117~125 에도 “It did not go well…”(117)·“But someone else is counting too.”(115) 같은 예고형이 몰려 있다. 7편 대 3편이라 차이는 작고, 경향으로만 본다.
4. 게시 시각·길이·단어 수·장면 수는 바이럴 편과 나머지가 같다(28.4~31.0초, 63~83단어, 8장면, 단편 13:2x).

## 3. 12월 하락은 계정 전체 현상

- 주별 평균 조회: 11월(44~48주) 151~540, 최고 1,799 → 12월(49~53주) 104~168, 최고 175. 12월 27편 중 175 를 넘은 편이 없다.
- 12월만 보면 SVG 13편 평균 129, 3D 14편 평균 127 — **3D 전환이 원인이 아니다.** 날씨 단편(Rainy Day Walk 112, The Frosty Window 110, Snow Meditation 143)도 12월에는 뜨지 않아, 지난 리포트의 '날씨·계절 소재 = 1위' 경향은 11월에만 맞았다.
- 하루 2편 → 1편(11-27)과 겹치지만, 원인은 이 자료로 가릴 수 없다.

## 4. 새 애니메이션에 적용한 것 (2026-12-31 영주 요청으로 적용, 다음 제작부터)

1. **캡션 첫 줄 = 펀치라인.** 영어 훅 한 줄은 상황 + 웃긴 결과(반전)를 함께 말한다. 결과를 숨기는 예고형(“nobody expected”, “determined to”, “has a plan”, “did not go well…”)은 쓰지 않는다. 15단어 안팎. 연재도 같은 규칙(정체·반전을 다 말하지 않되 한 줄 안에서 웃음이나 충격이 닫히게: 1화 “I killed the Demon King. Then I woke up seven.” 꼴). `CLAUDE.md` 6번 캡션 형식에 반영.
2. **단편 다음 순서를 '물건 하나·작은 욕심' 아이디어로 앞당김**(각 시리즈 문서 아이디어 표의 '예정' 행 순서만 바꿈, 번호·내용 그대로):
   - Cozy Critters: 14 The Heater Spot(따뜻한 자리 쟁탈) → 16 The Icicle(고드름 따기 작전) → 19 The Snowman Guard → 나머지
   - Wuxia Tales: 18 Hot Spring Training(극한 수련인 줄 알았는데 목욕) → 17 The Lost Gourd → 15 Snow Master → 나머지
   - Tiny Fables: 26 The Quiet Game(조용히 하기 실패) → 27 The Snow Statue(자랑 조각상) → 24 The Sled Plan → 13 Kite Day → 나머지
3. 대본·연출 규칙(지침 1~9)은 바이럴 편과 다르지 않아 바꾸지 않았다.

## 5. 영주 확인이 필요한 것(제안만)

- 12월 계정 전체 하락의 원인 확인: 하루 2편 복귀 시험(1~2주), 게시 시각 다른 슬롯 시험 등 운영 규칙 변경.
- 연재는 1화 뒤 500 을 넘은 편이 없다. 연재 캡션·커버에 1화의 높은 설정 한 줄을 반복해 새 시청자가 들어오게 하는 방안(커버 틀·캡션 규칙).
- 다른 계정 트렌드 분석이 필요하면 영주가 참고 릴스 링크를 보내 주면 reels-analysis 방식으로 분석할 수 있다.
