# Fog Hide-and-Seek — 브리프 (Tiny Fables No.14)

- 레인: noon(12:30 KST). noon 레인 '승인' 대기 없음 → 오늘 2026-12-31 12:30 게시 예정
- 시리즈 문서: docs/shorts/tiny-fables.md 15번 아이디어 · 로그라인 "안개 낀 날 숨바꼭질, 다들 길을 잃는다" · 반전 "한 발짝도 안 움직인 Moss 덕에 모두 Moss 곁으로 돌아온다" · 교훈 "Be the friend others can find."
- 13번 Kite Day 는 최근 14일 안에 게시한 Wuxia No.12 Catch the Wind(12-23, 연 날리기)와 소재가 겹쳐 이번에도 건너뜀(12-25 에 이어 두 번째, 아이디어 목록에서는 '예정' 그대로). 번호는 시리즈 제작 순서대로 No.14
- 방식: SVG(Tiny Fables 출연진은 3D 시트 승인 전). 출연: Clover·Moss·Nutmeg 만, 동물은 말하지 않고 내레이터가 읽음
- world.js 새로 추가(2026-12-31): `W.fogBank(t, k, {y0, y1, tint, n})` 흐르는 짙은 숲 안개 띠 + 흐린 막, `W.fogFlower(x, y, s, k)` 안개 속에서 반짝이는 작은 흰 꽃(Moss 등딱지 꽃 신호). 기존 장소·캐릭터 변경 없음
- 연출: S01 안개 낀 숲가, 뽐내는 Clover·졸린 Moss·걱정하는 Nutmeg 'HIDE-AND-SEEK!' → S02 안개 숲길로 깡충 숨으러 간 Clover(2.4)가 두리번 '?' → S03 안개 들판에서 술래 Nutmeg 가 큰 타원을 빙 돌며 발자국 동그라미 'SAME TREE...?' → S04 짙은 안개 빛망울, 서로 등진 둘 'HELLO?' 'ANYONE?' → S05 아주 짙은 안개 속 작은 흰 꽃이 반짝, 끝 0.6초 정지 줌 → S06 반전: 안개가 걷히며 처음 자리에 그대로 앉은 Moss, 양쪽에서 둘이 달려옴 'MOSS!' → S07 따뜻한 빛망울, 가운데 빙그레 웃는 Moss 와 양옆 둘 'FOUND!' → S08 노을 숲가에 나란히 앉은 셋 + 교훈 카드
- 지침: 1(반전 셋이 화면 가운데, 직전 0.6초 정지 줌, 직후 0.4초 줌), 2(--script 에서 S01·S06 영어 줄 폭·S06 KO 길이 고침, S01 은 녹음 뒤 891px 이라 한 번 더 줄여 그 문장만 다시 녹음(--only 후 manifest 전체 재작성), 64단어 29.59초 + 0.4 = 29.99초), 3, 4(BG 주석 장소-자리, scale 1.6/2.4, forestEdge 는 S01·S05·S06·S08 로 연속 3장면 없음), 5(처음 2.6초 y 340 위 비움, 오른쪽 한계 x 790, cover_at 23.0 — 화면 글자 없는 셋), 7(W.defs2·겹 배경·vignette), 9(W.bloom 0.22~0.28)
- 저장 유도 줄(2026-12-27 영주 결정 시험) caption 에 포함, 이어 보기 줄은 게시 도구가 자동으로 붙임
