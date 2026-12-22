# The Letter Without a Name — 브리프 (S2 EP.3)

- 레인: night(21:00 KST). night 레인에 먼저 승인된 S2 EP.2 Suspect List(오늘 12-22 21:00 게시 예정)가 있어 이 편은 다음 연재 날 2026-12-24 21:00 게시 예정
- 시즌 문서: docs/season-2.md 3번 · 유형 T · 로그라인 "1년 뒤 일어날 사건을 정확히 적은 편지가 온다" · 반전 "필체가 Adam 자신의 것. 하지만 Adam은 쓴 적이 없다" · next "Roommates"
- 벽 날짜: 3,621 − 3 = 3,618 DAYS(시즌 2 규칙). S01 아침은 어제 날짜 3,619 DAYS(EP.2 마지막과 이어짐), S08 밤 3,619→3,618. EP.1 의 낯선 눈금(W3.prop.scratchMark) 그대로, 그 옆에 편지를 꽂음(연속성)
- 'Day 33'(EP.2 Day 32 다음 날)
- 방식: 3D(three.js). 출연: Adam·Mochi(3D 승인). 새 인물 없음
- 편지 내용(내년 겨울 정오 시계탑 종이 갈라짐)은 작품 속 사건(전생 기억)으로만 쓰고 실제 사건이 아님
- world3d.js 새로 추가(2026-12-22, 기존 함수는 바꾸지 않음): `W3.prop.handNote({lines, hand, title, mark, size, tint})` 손글씨 쪽지(글자마다 손 시드로 모양이 정해져 같은 hand 값이면 같은 글자가 똑같이 생김 — 'A' 는 크게 삐뚤어짐, set(k) 로 표시 글자에 빨간 동그라미), `W3.prop.clockTower({})` 시계탑(돌 탑 + 시계판 + 종루 속 종, update(t, {noon, swing, crack, shardT}) 시곗바늘 12시·종 흔들림·갈라짐·파편 W3.fall)
- 쓴 장소: room(S01 아침 바닥 · S02 편지 클로즈업 · S04 책상 · S08 밤 벽) · memory(S03 전생 시계탑) · library(S05 · S06 노을 책상) · village(S07 노을 길). BG 이름: room-floor · letter-close · memory-bell · room-desk · library-desk · desk-twist · village-dusk · room-wall. 같은 장소 3장면 연속 없음
- 연출: S01 바닥 편지를 줍는 Adam(NO NAME?) → S02 손글씨 클로즈업을 위에서 아래로 읽음 → S03 기억 공간의 시계탑, 바늘 12시 → 종 흔들림 → 쩍 갈라짐 + 파편 + 번쩍 CRACK! → S04 책상 위 Mochi 킁킁(SNIFF SNIFF) → 갸웃 ...? → S05 도서관에 편지와 공책을 나란히, 끝 0.6초 줌인 정지 → S06 반전: 위에서 본 두 종이, 똑같이 삐뚤어진 'A' 두 개에 빨간 동그라미 + 번쩍 SAME HAND → S07 노을 길에서 떨리는 자기 손바닥을 보는 Adam → S08 밤 벽 3,618 DAYS, 낯선 눈금 옆 편지, 뒷모습
- 지침: 1(반전 두 종이 화면 가로 약 70%, 직전 0.5초 정지 줌, 직후 0.4초 줌), 2(69단어, --script 에서 첫 예상 길이 31.7~37.6초라 75→69단어 + S05 영어 줄 폭 FAIL 고친 뒤 녹음, 30.71초 + LEAD 0.4), 3, 4(BG 주석, 3장면 연속 없음), 5(cover_at 8.7 — 3.0초는 NO NAME? 글자·벽 날짜가 EP 배지 뒤에 겹침), 7, 8(1화 벽 양식), 9(블룸 — 종이 장면은 문턱 0.96, 종이 tint 로 하얗게 날지 않게)
- 결정성: S03 1.9초 두 번 렌더 cmp 동일
