# The Leaf Pile — 브리프 (Cozy Critters No.13)

- 레인: noon(12:30 KST, 단편 날 2026-12-27). noon 레인 '승인' 대기 단편 없음 → 오늘 12:30 게시 예정
- 시리즈: cozy-critters (anthology_order: 직전 단편 Tiny No.13 The Hibernation Plan 다음)
- 아이디어 목록: docs/shorts/cozy-critters.md 13번 '예정' 가장 앞 편
- 방식: SVG (Tofu·Bean 3D 시트 미승인)
- 로그라인: 할머니가 쓸어 모은 낙엽 더미를 둘이 지키기로 한다.
- 반전: 먼저 뛰어든 건 지키자던 Tofu. 할머니도 갈퀴를 놓고 웃는다.
- 교훈: Some piles are made for jumping. (끝 2.4초 TODAY'S LESSON 카드)
- 연출: 훅(늦가을 마당, 할머니 다리·갈퀴로 쌓은 큰 더미, GUARD IT?) → 빛망울 클로즈업 둘이 비장하게 ON DUTY → 위협 1 바람, Bean 이 날아가는 낙엽을 펄쩍 SNAP! → 위협 2 Tofu 가 더미를 뚫어지게 crunchy...(끝 0.6초 줌 정지) → S05 반전: Tofu 가 먼저 풍덩, 낙엽 폭발 CRUNCH! → Bean 도 풍덩 WHEE! → 할머니 두 손이 낙엽을 하늘로 HA HA! → 노을 들판, 더미에서 고개 내민 둘.
- 새 소품(world.js, 2026-12-27, 기존 함수는 바꾸지 않음): `W.leafPile(x, y, s, burst, t)` 낙엽 더미(burst 0~1 낙엽 폭발), `W.rake(x, y, s, rot)` 갈퀴, `W.leafScatter(n, y0, y1)` 땅에 흩어진 낙엽. 마당은 No.12 의 W.rainYard(rain 0) 재사용
- 배경: rainYard → bokeh → seasonField(autumn) → bokeh → rainYard → seasonField → rainYard → seasonField(노을). 같은 배경 3장면 연속 없음
- scale: 1.6·2.4(동물 세 단계 안)
- 동물은 말하지 않음(내레이터) — 립싱크 해당 없음. 할머니는 손·다리만
- 지침: 1, 2(65단어, --script 에서 S01·S03 영어 줄 폭·S02 KO 17자 고친 뒤 녹음, 첫 대본 60단어라 S05·S06 문장을 늘림, 29.20초 + 0.4 = 29.60초), 3, 4, 5(cover_at 26.6 — 더미에서 고개 내민 둘, 화면 글자 없음), 7, 9
