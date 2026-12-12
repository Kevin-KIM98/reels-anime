# The First Frost — 브리프 (Tiny Fables No.11)

- 레인: noon(12:30 KST, 단편 날 2026-12-13). noon 레인 '승인' 대기 단편 없음 → 오늘 12:30 게시 예정
- 시리즈: tiny-fables (anthology_order: 직전 단편 Wuxia No.10 Master's Birthday 다음)
- 아이디어 목록: docs/shorts/tiny-fables.md 11번 '예정' 가장 앞 편(2026-12-11 새 목록 첫 편)
- 방식: SVG (Clover·Moss·Nutmeg 3D 시트 미승인)
- 로그라인: 새벽 서리에 Nutmeg가 겨울이 왔다며 숲 구멍마다 도토리를 쑤셔 넣는다.
- 반전: 정오가 되자 서리는 다 녹았다. 아직 가을이었다(커다란 단풍잎이 툭, STILL AUTUMN!).
- 교훈: Don't panic before the sun is up. (끝 2.4초 TODAY'S LESSON 카드, VO 'Lesson: don't panic before the sun is up.')
- 연출: 훅(서리에 깬 Nutmeg 클로즈업, 덜덜·입김) → 웃긴 시도 3번(나무 구멍 펑!·자는 Clover 통나무에 도토리 HEY!·Moss 등딱지에 쏙쏙 READY!) → S06 해가 천천히 언덕 위로(끝 0.5초 정지 + 해 줌인) → S07 반전: 서리가 0.7초에 녹고 주황 들판, 단풍잎(높이 약 330px) 툭 + 0.5초 줌 정지 → S08 노을 참나무 아래 도토리 범벅 셋.
- 새 소품(world.js, 2026-12-13): `W.frost(t, k, {horizon})` 새벽 서리 덧칠(녹을 때 k↓), `W.treeHole(x, y, s, n, burst)` 도토리 찬 나무 구멍, `W.mapleLeaf(x, y, s, rot)` 큰 단풍잎. 기존 장소 함수는 바꾸지 않음
- 배경: 들판(새벽 서리) → 빛망울(차가운 새벽) → 숲 가장자리(서리) → 들판(통나무, 서리·카메라 왼쪽 줌 1.12) → 연못(서리) → 가을 들판(해돋이, 나무 없음) → 가을 들판(단풍 나무, 정오) → 들판(노을 참나무). 3장면 연속 없음
- scale: 2.4(S01 클로즈업, 발 y 1130)·1.6·1.2(S06) 세 단계
- 지침: 1, 2(64단어·무음 4.75초, 대본 단계 --script 점검 후 음성), 3, 4, 5, 7, 9
