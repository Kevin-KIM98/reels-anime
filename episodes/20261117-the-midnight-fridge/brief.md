# 20261117-the-midnight-fridge — 브리프

- 시리즈 Cozy Critters(냥멍 작전 일지) · No.6 · **The Midnight Fridge** (anthology_order: 직전 단편 Tiny Fables No.6 The Bragging Contest → cozy-critters)
- 로그라인: 한밤중 Bean의 냉장고 침투 작전
- 반전: 냉장고 문을 연 건 Bean이 아니라 잠 못 든 할머니. 셋이 나눠 먹는 우유
- 교훈(카드): Snacks taste better shared than stolen.
- 출연: Bean·Tofu(시트 승인). 동물은 말하지 않고 내레이터가 작전을 읽는다. 할머니는 손·다리(털실 양말·슬리퍼)만. 새 소품 world.js: `W.cozyKitchen`(밤 부엌·냉장고 열림 빛)·`W.milkBottle`·`W.milkBowl`·`W.grandmaLegs`·`W.grandmaHand`.
- 지침 5(오른쪽 15%): 모든 캐릭터 x ≤ 790(1.6), S04 줌 끝 프레임(14.9초)에서 Bean 얼굴 x 약 590·CREAK 글자 x ≤ 860 확인.

## 구성 (29.22s + 0.4 = 29.62초, 65단어, 무음 4.15초, 반전 S05 52%)
| 장면 | 장소 | 내용 |
| --- | --- | --- |
| S01 | 한밤 달빛 부엌(cozyKitchen lamp 0) | 냉장고 올려다보는 Bean, '?' (훅: 상황+질문) |
| S02 | 밤 거실(cozyRoom + 밤 덮개) | 1단계: 잠든 Tofu 옆 살금살금, shh... |
| S03 | 달빛 부엌 + 줌 1.35·중심 오른쪽 | 2단계: 손잡이에 점프, MISS! |
| S04 | 달빛 부엌 넓게(줌 1.0·중심 왼쪽) | 3단계: 큰 점프 → 문이 저절로 끼익, 끝 0.5초 줌인 정지 |
| S05 | 냉장고 빛 클로즈업(어두운 빛망울 + 냉장고 안쪽 빛) | **반전**: 할머니 다리·슬리퍼(약 600px) + 우유병 든 손, GRANDMA!, 끝 0.4초 정지 |
| S06 | 전등 켠 부엌(lamp 1) | 그릇 셋에 우유 따르기 |
| S07 | 부엌 바닥 낮은 클로즈업(따뜻한 빛망울, 줌 1.3) | Tofu까지 셋이 할짝, SLURP |
| S08 | 밤 거실 | 배부르게 붙어 잠든 둘(교훈 카드 자리 y 420~700 비움) |

## 적용한 improvements 지침
1(반전 대상 290px 이상·전후 정지), 2(65단어·무음 4.15초), 3(?·GRANDMA! 금색, shh...·MISS!·CREAK...·SLURP 흰색 + 남색 외곽선), 4(부엌→거실→부엌→부엌(줌 1.35→1.0 + 중심 이동 + 냉장고 빛)→냉장고 빛 클로즈업(빛망울)→부엌(전등)→바닥 클로즈업(빛망울)→거실, 같은 배경 함수 최장 2장면 연속; scale 1.6), 5(LEAD 0.4, 처음 2.6초 y 340 위 비움, 오른쪽 15%), 7(defs2·glow·vignette, 새 소품 world.js), 9(블룸: 밤 0.35·클로즈업 0.3). 8번은 연재 전용.
