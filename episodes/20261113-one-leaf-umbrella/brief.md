# 20261113-one-leaf-umbrella — 브리프

- 시리즈 Tiny Fables(교훈 우화 코미디) · No.5 · **One Leaf Umbrella** (anthology_order: 직전 단편 Wuxia Tales No.4 Bamboo Leaf Duel → tiny-fables)
- 로그라인: 소나기, 큰 잎사귀 하나로 Clover 와 Nutmeg 가 서로에게 양보한다
- 반전: 서로 기울여 주다 둘 다 흠뻑. 등딱지 속 Moss 만 뽀송
- 교훈(카드): Share it together, not one at a time.
- 출연: Clover·Nutmeg·Moss(시트 승인). 새 소품 world.js: `W.bigLeaf`·`W.rainTint`·`W.wetDrops`·`W.rainbow`·`W.leafSplash`.
- 기본 레이아웃(레터박스 시험은 Wuxia No.4 한 편만).

## 구성 (28.37s + 0.4 = 28.77초, 72단어, 무음 4.15초, 반전 S05 50%)
| 장면 | 장소 | 내용 |
| --- | --- | --- |
| S01 | 흐린 아침 들판(meadow 0.15) | 소나기, 잎 하나, '?' (훅: 상황+질문) |
| S02 | 한낮 들판(meadow 0.5, 참나무 뺌) + 줌 1.3 | Clover 가 잎을 Nutmeg 쪽으로, 자기는 젖음 |
| S03 | 연못가(pond 0.3) | Nutmeg 가 다시 Clover 쪽으로 |
| S04 | 늦은 오후 들판(meadow 0.8, 참나무 오른쪽) | 잎이 왔다 갔다, 둘 다 흠뻑, SPLASH! → 끝 0.5초 줌인 정지 |
| S05 | 비 오는 빛망울 클로즈업 | **반전**: 등딱지 속 Moss(3.2, 약 600px) 뽀송, DRY!, 끝 0.4초 정지 |
| S06 | 숲 가장자리 + 통나무(hour 0.6) | 고개 내민 Moss, Nutmeg 번뜩 '!' |
| S07 | 노을 연못가(pond 0.85) | 잎을 가운데 들고 붙어 선 둘, 하트 |
| S08 | 비 갠 저녁 들판 + 무지개 | 나란히 앉은 셋(교훈 카드 자리 y 420~700 비움) |

## 적용한 improvements 지침
1(반전 대상 290px 이상·전후 정지), 2(72단어·무음 4.15초), 3(?·DRY!·! 금색, SPLASH 흰색 + 남색 외곽선), 4(들판→들판(hour 0.15→0.5 + 줌 1.3 + 참나무 뺌)→연못→들판→빛망울→숲→연못→들판, 3장면 연속 없음; scale 1.6/3.2), 5(LEAD 0.4, 처음 2.6초 y 340 위 비움), 7(defs2·glow·vignette, 새 소품 world.js), 9(블룸: 낮 0.25·클로즈업 0.3·노을 0.35). 8번은 연재 전용.
