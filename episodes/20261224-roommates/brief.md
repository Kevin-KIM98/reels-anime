# Roommates — 브리프 (S2 EP.4)

- 레인: night(21:00 KST). night 레인에 먼저 승인된 S2 EP.3 The Letter Without a Name(오늘 12-24 21:00 게시 예정)이 있어 이 편은 다음 연재 날 2026-12-26 21:00 게시 예정
- 시즌 문서: docs/season-2.md 4번 · 유형 D(일상) · 로그라인 "마법학교 기숙사 첫날" · 반전 "룸메이트는 Cedric. 둘 다 질색, Mochi만 신났다" · next "The Quiet Transfer Student"(S08 'hooded stranger' 로 예고)
- 벽 날짜: 3,621 − 4 = 3,617 DAYS(시즌 2 규칙). 기숙사로 옮겨 Adam 침대 위 벽에 같은 1화 양식 벽 날짜(3,618→3,617)
- 'Day 34'(EP.3 Day 33 다음 날). 편지 떡밥은 이번 편에서 꺼내지 않음(일상 편)
- 방식: 3D(three.js). 출연: Adam·Mochi·Cedric(3D 승인). 새 인물 없음
- world3d.js 새로 추가(2026-12-24, 기존 장소 변경 없음): `W3.place.dorm({night, days})` 기숙사 방(라벤더 돌벽·나무 바닥·침대 둘 보라/초록·가운데 아치 창·책상 둘·랜턴·왼쪽 벽 문, update(t,{door, daysK, tally})) — places.html 에 dorm 기본값 추가, places3d.png 에 '기숙사 방' 칸 추가. `W3.prop.chalkLine({len})` 바닥 분필 선(update(k) 뒤에서 앞으로), `W3.prop.blanket({color,w,d})` 이불 한 장
- 쓴 장소: academy(S01 오후 정문 · S07 밤) · dorm(S02 문 · S04 분필 선 · S06 자정 · S08 벽) · classroom(S03 'ROOM CHANGE?' 'NO.') · memory(S05). 같은 장소 연속은 최대 1장면(dorm 사이에 다른 장소)
- 연출: S01 정문을 걸어오는 Adam(ROOMMATE?) → S02 문이 열리고 Cedric, UGH. UGH. + 모자 위 Mochi 통통 YAY! → S03 칠판 앞에서 두 손 모아 빌다 NO. + DENIED → S04 위에서 본 방, Cedric 이 분필 선을 쭉(ADAM'S / CEDRIC'S) → S05 기억 공간, 전생의 둘이 등을 돌리고 멀어짐, 끝 0.6초 줌 정지 → S06 반전: 자정, 선 위에서 잠든 Mochi 에게 양쪽에서 보라·초록 이불이 슬쩍, 둘 다 시치미 → S07 밤 학교, 탑 창의 불이 꺼지고 "Goodnight." "...Night." → S08 벽 3,617 DAYS 와 이불 덮은 Mochi
- 지침: 1(반전 이불 둘이 화면 가운데, 직전 0.5초 정지 줌, 직후 0.4초 줌), 2(60단어 — 첫 녹음 32.40초(+0.4 = 32.8초)로 32초를 넘어 S04·S08 문장 줄이고 S03 HOLD 0.4→0.2, S04·S07 HOLD 0.2→0 으로 31.48초 + 0.4 = 31.88초, 무음 4.35초), 3, 4(BG 주석, 같은 장소 3장면 연속 없음), 5(cover_at 4.5 — 문간 Adam 과 Cedric, 제목이 얼굴을 가리지 않음), 7, 8(1화 벽 양식), 9(블룸 — 낮 창 발광 0.12 로 낮춰 하얗게 날지 않게)
- 결정성: S06 1.2초 두 번 렌더 cmp 동일
