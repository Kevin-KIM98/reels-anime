# Mirror Rival — 브리프 (Cozy Critters No.7)

- 레인: noon(12:30 KST). noon 레인에 먼저 승인된 The Mushroom That Moved(11-20 게시)가 있어 게시 예정 2026-11-21
- 시리즈: cozy-critters (anthology_order: 직전 Tiny Fables No.7 다음)
- 아이디어 목록: docs/shorts/cozy-critters.md 7번 '예정' 가장 앞 편
- 로그라인: Tofu 가 새 전신 거울 속 '다른 고양이'와 하루 종일 결투한다.
- 반전: 하루 종일 지고(똑같이 따라 해서 이길 수 없음) 해 질 녘 털썩, 거울 앞에서 코를 맞대고 같이 잠든다.
- 교훈: The toughest rival is the one in the mirror. (끝 2.4초 TODAY'S LESSON 카드)
- 공식: 훅(낯선 고양이, 누구냐?) → 털 세우기 → 덮치기 BONK → 살금살금 COPIED → Bean 갸웃(정지 0.5초) → 반전 털썩(거울 유리 440×760) → 코 맞대고 잠 → 교훈
- 캐릭터: Tofu·Bean(말하지 않음, 내레이터가 속마음을 읽음 → 립싱크 WARN 은 의도)
- 새 소품: world.js `W.standMirror`(나무 테 전신 거울, 유리 모양 clipPath 로 거울 속 그림), `W.mirrorRoom`(거울 속 방)
- 배경: cozyRoom(S01·S02 시간·카메라·자세 변경) → bokeh → cozyRoom ×2(S04·S05 시간·소품·카메라 변경) → bokeh → cozyRoom ×2(S07·S08 시간·조명·카메라 변경)
- 지침: 4(배경 3연속 금지·scale 1.6 한 종), 5(얼굴 x ≤ 918 − 80·scale = 790), 1(반전 전 정지 0.5·반전 HOLD 0.4), 9(블룸)
