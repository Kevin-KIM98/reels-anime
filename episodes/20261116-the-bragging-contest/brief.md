# 20261116-the-bragging-contest — 브리프

- 시리즈 Tiny Fables(교훈 우화 코미디) · No.6 · **The Bragging Contest** (anthology_order: 직전 단편 Wuxia Tales No.5 The Teahouse Rumor → tiny-fables)
- 로그라인: 누가 최고인지 자랑 대회: 달리기 Clover, 나무 타기 Nutmeg
- 반전: 마지막 종목 '낮잠'에서 Moss 압승
- 교훈(카드): Everyone is the best at something.
- 출연: Clover·Nutmeg·Moss(시트 승인). 새 소품 world.js: `W.contestBanner`·`W.medal` (기존 `W.finishFlag`·`W.oak`·`W.acornPile` 재사용).
- 지침 5 개정(2026-11-16, 오른쪽 15% 안전 영역) 첫 적용 편: 모든 캐릭터 x ≤ 918 − 80·scale(1.6 → 790), 머리가 오른쪽으로 나오는 Moss 3.2 는 x 400, 끝 줌 정지 장면(S04)은 줌 끝 프레임 스틸(14.75초)도 확인.

## 구성 (30.29s + 0.4 = 30.69초, 62단어, 무음 4.15초, 반전 S05 49%)
| 장면 | 장소 | 내용 |
| --- | --- | --- |
| S01 | 아침 들판(meadow 0.05, 참나무 오른쪽) | BRAG CONTEST 현수막, 가슴 내민 둘, 조는 Moss (훅: 상황+질문) |
| S02 | 한낮 들판(meadow 0.4, 참나무 뺌) + 줌 1.3 | 종목 1 달리기, 2.0s! |
| S03 | 숲 가장자리 참나무(forestEdge 0.3) | 종목 2 나무 타기, TOP! |
| S04 | 늦은 오후 연못가(pond 0.55) | 1 : 1 티격태격 → 끝 0.5초 줌인 정지 |
| S05 | 노을 빛망울 클로즈업 | **반전**: 이미 잠든 Moss(3.2, 약 600px), NAP KING, 끝 0.4초 정지 |
| S06 | 노을 들판(meadow 0.8, 참나무 왼쪽) | 뒤척이는 Clover, 도토리 세는 Nutmeg |
| S07 | 해 질 녘 연못가(pond 0.85) | 잠든 Moss 에게 금메달, GOLD! |
| S08 | 밤 들판(meadow 1.7) | 나란히 잠든 셋(교훈 카드 자리 y 420~700 비움) |

## 적용한 improvements 지침
1(반전 대상 290px 이상·전후 정지), 2(62단어·무음 4.15초 — 70단어 안팎보다 조금 적음, 길이 30.7초로 기준 안), 3(2.0s!·TOP!·NAP KING·GOLD! 금색, 1 : 1 흰색 + 남색 외곽선), 4(들판→들판(hour 0.05→0.4 + 참나무 뺌 + 줌 1.3)→숲→연못→빛망울→들판→연못→들판, 3장면 연속 없음; scale 1.2/1.6/3.2), 5(LEAD 0.4, 처음 2.6초 y 340 위 비움, 오른쪽 15% 개정 지침), 7(defs2·glow·vignette, 새 소품 world.js), 9(블룸: 낮 0.25·클로즈업 0.3·노을/밤 0.35). 8번은 연재 전용.
