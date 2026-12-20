# Rainy Day Walk — 브리프 (Cozy Critters No.12)

- 레인: noon(12:30 KST, 단편 날 2026-12-21). noon 레인 '승인' 대기 단편 없음 → 오늘 12:30 게시 예정
- 시리즈: cozy-critters (anthology_order: 직전 단편 Tiny No.12 The Giant Snowball 다음)
- 아이디어 목록: docs/shorts/cozy-critters.md 12번 '예정' 가장 앞 편
- 방식: SVG (Tofu·Bean 3D 시트 미승인)
- 로그라인: 비 때문에 산책이 취소되자 Bean이 목줄을 몇 번이고 물어 온다.
- 반전: 할머니가 옷장에서 작은 노란 우비를 꺼내 빗속 산책 — 소파에서 낮잠을 자랑하던 Tofu가 창가에서 부러워한다.
- 교훈: Rain changes the plan, not the fun. (끝 2.4초 TODAY'S LESSON 카드)
- 연출: 훅(목줄 문 Bean, WALK?) → 할머니 손이 고리에 걸면 점프해 다시 낚아챔(AGAIN!) → 빛망울 클로즈업 슬리퍼 앞 목줄 두 번 + 조르기(2.4) → 소파 위 Tofu NAP TIME → 옷장 문 열림, 노란 빛(끝 0.5초 줌 정지, 우비는 아직 안 보임) → S06 반전: 비 오는 마당, 노란 우비 Bean TA-DA → 웅덩이 첨벙 SPLASH! → S07 거실 안에서 본 창, 창밖 첨벙 Bean 과 유리를 톡톡 치는 부러운 Tofu → S08 비 갠 마당 무지개, 우비 Bean·할머니 다리·웅덩이에 앞발 대는 Tofu.
- 새 소품(world.js, 2026-12-21, 기존 함수는 바꾸지 않음): `W.rainWindow(t, wx, {gloom, outside, id})` cozyRoom 창을 비 오는 창으로 덮어 그림, `W.leash(x, y, ex, ey, s, color)` 목줄, `W.leashHook(x, y, s, hung)` 현관 고리, `W.closet(x, y, s, open, coat)` 옷장, `W.raincoat(x, y, scale, flip, dy)` Bean 노란 우비 덧그림(서기·걷기·점프 몸 좌표), `W.puddle(x, y, w, splash, t)` 웅덩이·물보라, `W.rainYard(t, {rain, window})` 할머니 집 앞 비 오는 마당(rain 0 = 비 갠 오후)
- 배경: cozyRoom 현관 쪽(줌 1.1) → cozyRoom 고리(1.08, 중심 600) → 빛망울 바닥 클로즈업 → cozyRoom 소파 → cozyRoom 옷장 → rainYard(비) → cozyRoom 창(windowX 380, 줌 1.3) → rainYard(비 갠). 같은 배경 3장면 연속 없음
- scale: 1.4·1.6·1.8·2.4(Bean 우비 마당 1.8)
- 동물은 말하지 않음(내레이터) — 립싱크 해당 없음
- 지침: 1, 2(65단어, 29.12초 — 처음 28.72초라 S01·S04 HOLD 0.2→0.4), 3, 4, 5(cover_at 19.1), 7, 9
