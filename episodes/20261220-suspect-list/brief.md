# Suspect List — 브리프 (S2 EP.2)

- 레인: night(21:00 KST). night 레인에 먼저 승인된 S2 EP.1 A Mark I Didn't Make(오늘 12-20 21:00 게시 예정)가 있어 이 편은 다음 연재 날 2026-12-22 21:00 게시 예정
- 시즌 문서: docs/season-2.md 2번 · 유형 C(코미디) · 로그라인 "마을 사람들을 하나씩 '회귀자'로 의심한다" · 반전 "미래를 줄줄 말하던 이웃 할머니는 신문 별자리 운세 애독자" · next "The Letter Without a Name"
- 벽 날짜: 3,621 − 2 = 3,619 DAYS(시즌 2 규칙). S01 아침은 어제 날짜 3,620 DAYS(S2 EP.1 마지막과 이어짐), S08 밤 3,619 DAYS. EP.1 의 낯선 눈금(W3.prop.scratchMark)이 벽에 그대로 남아 있음(연속성)
- 방식: 3D(three.js). 출연: Adam·Mochi·Lina(3D 승인). 옆집 할머니는 새 인물이라 3D 시트가 없어 **뒷모습·손만**(얼굴을 만들지 않음, 신문이 얼굴을 가림, 머리는 회색 공) — 엑스트라 규칙
- world3d.js 새로 추가(2026-12-20): `W3.prop.suspectList`(용의자 목록 종이, 이름 셋 + 빨간 줄 지우기 + ?), `W3.prop.breadStall`(빵 가판대: 줄무늬 차양 + 빈 바구니 + 간판 SOLD OUT · 3 LOAVES A DAY), `W3.prop.newspaperReader`(의자에 앉아 신문 든 이웃의 뒷모습·손: 앞면 VILLAGE NEWS · 뒷면 HOROSCOPE). 기존 장소·소품은 바꾸지 않음(장소 추가 없음 → places3d.png 다시 만들지 않음, 저장소 용량 규칙)
- 쓴 장소: room(S01 아침 · S08 밤) · village(S02 빵 가판대 · S04~S07 이웃 집 앞) · academy(S03 안뜰). BG 이름은 장면마다 다름(room-desk · village-bakery · academy-yard · village-porch · village-snow-noon · porch-confront · porch-horoscope · room-list)
- 연출: S01 벽에 붙인 SUSPECT LIST 를 가리키는 Adam → 웃긴 헛다리 3번(빵 가판대 SOLD OUT 인데 하루 3개만 굽는 집 · 목검 연습에서 다 피하는 Lina, Adam 이 늘 왼쪽만 침 LEFT AGAIN! · 다 아는 옆집 할머니 SUSPECT #3) → S05 정오에 정말 눈(SNOW AT NOON!?) → S06 Adam 이 들이닥쳐 손가락질, 끝 0.5초 정지 + 얼굴 줌 → S07 반전: 할머니 어깨 너머 신문 뒷면 HOROSCOPE 운세 면이 화면 가득, 김빠진 Adam → S08 밤 방, 다 지운 목록 + 큰 ?, 낯선 눈금 쪽으로 고개, 새까만 Mochi
- 지침: 1(반전 운세 면 화면 가로 약 45%, 직전 0.5초 정지 줌, 직후 0.4초 줌), 2(68단어, --script 에서 S04 영어 줄 폭 FAIL 고친 뒤 녹음, 30.55초 + LEAD 0.4), 3, 4(BG 주석), 5(cover_at 3.0), 7, 8(1화 벽 양식), 9(손 소품 목록이 S08 얼굴을 가려 옆으로 옮김). 지난주 제안 'S08 같은 구도 9편 연속'을 피해 S08 을 비스듬한 낮은 카메라 + 목록 소품 구도로 바꿈
- 결정성: S06 1.5초·S03 1.1초 두 번 렌더 cmp 동일
