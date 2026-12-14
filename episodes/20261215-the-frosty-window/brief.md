# The Frosty Window — 브리프 (Cozy Critters No.11)

- 레인: noon(12:30 KST, 단편 날 2026-12-15). noon 레인 '승인' 대기 단편 없음 → 오늘 12:30 게시 예정
- 시리즈: cozy-critters (anthology_order: 직전 단편 Tiny No.11 The First Frost 다음)
- 아이디어 목록: docs/shorts/cozy-critters.md 11번 '예정' 가장 앞 편
- 방식: SVG (Tofu·Bean 3D 시트 미승인)
- 로그라인: 겨울 아침, Tofu가 유리창에 피는 성에 무늬를 잡으려 한다.
- 반전: 성에를 그린 건 창밖에서 코를 대고 김을 불던 Bean.
- 교훈: Some magic is just a friend saying hi. (끝 2.4초 TODAY'S LESSON 카드, VO 'Lesson: some magic is just a friend saying hi.')
- 연출: 훅(창에 피는 성에 꽃, FROST?) → 작전 3번(PLAN 1 덮치기 SQUISH! · PLAN 2 앞발로 지우자 다시 피어남 AGAIN?! · PLAN 3 커튼 뒤 매복, 끝 0.5초 줌 정지) → S06 반전: 창밖에서 쑥 올라온 Bean(3.2, 화면 높이 약 30%)이 유리에 코를 대고 HAAA 입김 → 성에 무늬, 끝 0.4초 줌 → S07 유리 너머 코 맞대기, 김서림에 하트 → S08 러그 위 둘.
- 새 소품(world.js, 2026-12-15): `W.frostFern(x, y, ang, len, k, seed)` 성에 고사리 무늬, `W.frostWindow(t, {frost, swirl, wipe, fog, heart, outside})` 성에 낀 창 유리 클로즈업(바깥 눈 마당·소나무·눈 → 바깥 캐릭터 → 김서림 → 성에 → 창틀). 기존 함수는 바꾸지 않음
- 배경: cozyRoom 창가(hour 0, 줌 1.35) → frostWindow → 빛망울(차가운 아침) → frostWindow(왼쪽 칸 줌 1.12) → cozyRoom 커튼(창 x 620, hour 0.15) → frostWindow(바깥 Bean) → frostWindow(와이드 0.98, 하트) → 빛망울(따뜻한 노을). 3장면 연속 없음(S06·S07 연속 2장면은 바깥 Bean 크기·카메라·하트로 구분)
- scale: 1.6·2.4·3.2(동물 세 단계)
- 동물은 말하지 않음(내레이터) — 립싱크 해당 없음
- 지침: 1, 2(63단어·무음 4.75초, 음성 전 --script 로 영어 줄 길이 FAIL 4줄을 녹음 전에 고침), 3, 4, 5(cover_at 20.9), 7, 9
