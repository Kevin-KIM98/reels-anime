# The Box Is Mine

- id: 20261108-the-box-is-mine
- 시리즈: Pocket Shorts · Cozy Critters No.3 (한 편 완결 단편, noon 레인 12:30)
- 길이 목표: 30초 · 시리즈 문서: docs/shorts/cozy-critters.md 아이디어 3
- 시리즈 선택: 직전 단편 20261107-moss-is-late-again(Tiny Fables) → anthology_order 다음 active = Cozy Critters. No.3 = 이미 만든 2편 + 1.

## 로그라인
새 택배 상자를 두고 Tofu 와 Bean 의 영토 전쟁 — 먼저 올라앉기(Tofu) → 상자째 밀기(Bean) → 날개 물고 당기기.

## 반전
싸우다 넘어진 상자에서 굴러 나온 건 둘을 위한 새 방석 두 개(분홍·하늘)와 쪽지 FOR TOFU & BEAN. 할머니의 선물이었고 상자는 포장일 뿐(S06~S07).

## 교훈 (TODAY'S LESSON 카드)
Fight over the box, and you miss the gift. — 상자로 싸우면 선물을 놓친다.

## 연출 메모
- 한낮 거실 가운데(S01) → 소파 앞 클로즈업(S02) → 창가 오후(S03) → 러그 위 늦은 오후(S04) → 노을 직전(S05) → 노을 바닥(S06) → 노을 거실(S07) → 저녁(S08). 창 위치·빛이 장면마다 바뀐다.
- world.js 추가: parcelBox(날개·테이프·넘어짐)·cushion·noteCard (기존 cozyRoom·stamp·grandmaHands·dustCloud·sparks 재사용).
- 할머니는 손(소매)만. 동물은 말하지 않고 내레이터가 속마음을 읽는다.
- 반전 대상(방석 두 개 + 쪽지, 높이 약 300px·폭 약 800px)은 S06 시작부터 굴러 나오며 줌, 직전 S05 끝 0.5초 줌인 정지, S06 끝 0.4초 정지.

## 화면 속 영어 글자
`?`, `MINE`(도장), `GRR`, `...!`, `FOR TOFU & BEAN`(쪽지), 교훈 카드

## 적용한 개선 지침
1 반전 대상 크기·직전 HOLD 0.5·직후 HOLD 0.4 / 2 70단어·무음 4초 이상 / 3 효과 글자 금색·흰색+남색 외곽선(쪽지는 손글씨 갈색 소품) / 4 장면마다 창 위치·빛 바꿈, 동물 scale 1.6·2.4, 클로즈업 발 y 1150 위 / 5 LEAD 0.4, 처음 2.6초 y 340 위 비움(No.3 띠), 마지막 HOLD 1.0 / 7 빛·질감(햇살 기둥·빛망울·비네트, 새 소품은 world.js 함수) / 8 해당 없음(벽 날짜는 연재 전용) / 9 후광 블룸 W.bloom(낮 0.25, 클로즈업·노을 0.3, 반전 방석 0.35)

## 참고
창작 이야기. 고정 출연진 Tofu·Bean(시트 승인 2026-11-01)만. 새 캐릭터 없음.
