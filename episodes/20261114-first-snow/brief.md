# 20261114-first-snow — 브리프

- 시리즈 Cozy Critters(냥멍 작전 일지) · No.5 · **First Snow** (anthology_order: 직전 단편 Tiny Fables No.5 One Leaf Umbrella → cozy-critters)
- 로그라인: 처음 눈을 본 Tofu, 하늘에서 떨어지는 적을 막는다
- 반전: 눈사람 머리 위에 올라간 Tofu, 눈사람 모자가 된다
- 교훈(카드): New things look scary until you sit on them.
- 출연: Tofu·Bean(시트 승인). 동물은 말하지 않고 내레이터가 작전을 읽는다. 할머니는 장갑 낀 손만. 새 소품 world.js: `W.snowman`·`W.snowmanTop`·`W.mittenHand` (기존 `W.seasonField` winter·`W.snowfall` 재사용).

## 구성 (30.61s + 0.4 = 31.01초, 70단어, 무음 4.15초, 반전 S05 52%)
| 장면 | 장소 | 내용 |
| --- | --- | --- |
| S01 | 아침 눈 마당(winter 0.1, 나무 왼쪽) | 하늘을 노려보는 Tofu, 신난 Bean, '?' (훅: 상황+질문) |
| S02 | 한낮 마당(winter 0.45, 나무 뺌) + 줌 1.3 | 작전 1 눈송이 쳐내기, SWAT! |
| S03 | 겨울 빛망울 클로즈업 | 작전 2 숨기, 코 위에 눈송이 BOOP |
| S04 | 늦은 오후 마당(winter 0.7, 나무 오른쪽) | 뒹구는 Bean, 째려보는 Tofu → 끝 0.5초 줌인 정지 |
| S05 | 노을 겨울 빛망울 | **반전**: 눈사람(약 730px) 머리 위에 털썩, FLOP!, 끝 0.4초 정지 |
| S06 | 노을 마당(winter 0.85, 나무 왼쪽) | 할머니 장갑 손이 당근 코, 하트 |
| S07 | 밤 마당(winter 1.2, 나무 뺌) + 줌 1.35 | 골골 Tofu, purr~ |
| S08 | 밤 거실(cozyRoom 0.9) | 나란히 앉은 둘(교훈 카드 자리 y 420~700 비움) |

## 적용한 improvements 지침
1(반전 대상 290px 이상·전후 정지), 2(70단어·무음 4.15초), 3(?·FLOP!·purr~ 금색, SWAT!·BOOP 흰색 + 남색 외곽선), 4(마당→마당(hour 0.1→0.45 + 나무 뺌 + 줌 1.3)→빛망울→마당→빛망울→마당→마당(hour 0.85→1.2 + 나무 뺌 + 줌 1.35)→거실, 3장면 연속 없음; scale 1.6/2.4), 5(LEAD 0.4, 처음 2.6초 y 340 위 비움), 7(defs2·glow·vignette, 새 소품 world.js), 9(블룸: 낮 0.25·클로즈업 0.3·노을/밤 0.35). 8번은 연재 전용.
