# Fetch, But Make It Weird — 브리프 (Cozy Critters No.8)

- 레인: noon(12:30 KST). noon 레인에 먼저 승인된 Counting Stars(11-23 게시)가 있어 게시 예정 2026-11-24
- 시리즈: cozy-critters (anthology_order: 직전 Tiny Fables No.8 다음)
- 아이디어 목록: docs/shorts/cozy-critters.md 8번 '예정' 가장 앞 편
- 로그라인: Bean 이 공 대신 온갖 물건(슬리퍼·양말·숟가락·리모컨)을 물어 온다.
- 반전: 마지막으로 물어 온 건 할머니가 실눈으로 찾던 안경(폭 약 400px). 엉망 더미의 마지막 물건이 보물이 된다.
- 교훈: Your mess can be someone's treasure. (끝 2.4초 TODAY'S LESSON 카드)
- 캐릭터: Tofu·Bean(말하지 않음, 내레이터가 속마음), 할머니는 다리·손만(엑스트라 규칙)
- 새 소품: world.js `W.fetchThing`(ball·slipper·sock·spoon·remote·glasses·treat). Bean 입 위치에 장면에서 얹음(캐릭터 코드 변경 없음)
- 배경: 거실(아침·소파) → 거실(한낮·바닥 줌 1.3) → 빛망울 → 거실(러그 더미) → 거실(소파·노을·소파 밑 줌) → 금빛 빛망울 → 거실(창가) → 거실(밤·줌 1.1), 3연속 없음
- 커버: 지침 5(2026-11-23 보강)대로 `tools/cover_preview.py` 로 2.9·12.8초를 비교, 얼굴이 제목 칸 밖인 12.8초를 `cover_at` 으로
- 지침: 1, 2(63단어·무음 4.15초), 3, 4(scale 1.6/2.4/3.2), 5(커버 포함), 7, 9
