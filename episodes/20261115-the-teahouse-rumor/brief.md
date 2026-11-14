# 20261115-the-teahouse-rumor — 브리프

- 시리즈 Wuxia Tales(무협 소동) · No.5 · **The Teahouse Rumor** (anthology_order: 직전 단편 Cozy Critters No.5 First Snow → wuxia-tales)
- 로그라인: 찻집에서 "천하제일 고수가 이 마을에 산다"는 소문
- 반전: 손님들이 가리킨 건 늘 외상만 하는 졸린 노인, 사부 Gu
- 교훈(카드): Don't judge a master by his naps.
- 출연: Yun·사부 Gu(시트 승인). 엑스트라(덩치 아저씨·검은 옷 아줌마·손님)는 뒷모습과 손만(`W.villagerBack`·`W.pointHand`). 싸움 없음. 새 소품 world.js: `W.wxStreet`(무협 장터 거리)·`W.cleaver`·`W.steamer`·`W.creditScroll`·`W.pointHand`·`W.fly`.
- 파리를 젓가락으로 잡는 장면은 유명 영화 장면과 겹쳐 쓰지 않고, 자면서 손가락으로 튕기는 것으로 바꿈.
- 기본 레이아웃(레터박스 시험은 No.4 한 편만, 주간 리포트에서 비교).

## 구성 (28.52s + 0.4 = 28.92초, 71단어, 무음 4.15초, 반전 S05 47%)
| 장면 | 장소 | 내용 |
| --- | --- | --- |
| S01 | 아침 찻집(teahouse 0.1) | 수군대는 손님(뒷모습), 귀 쫑긋 Yun, 'No.1 ?' (훅: 상황+질문) |
| S02 | 오전 장터 거리(wxStreet 0.3) | 후보 1: 큰 칼 멘 덩치 아저씨(뒷모습) |
| S03 | 빛망울 클로즈업 | 그 칼은 고기칼, CHOP! 머쓱한 Yun(2.4) |
| S04 | 늦은 오후 장터(wxStreet 0.65, 집 배치 반전) | 후보 2: 검은 옷 아줌마 → 만두 찜통, 끝 0.5초 줌인 정지 |
| S05 | 해 질 녘 찻집(teahouse 0.6) | **반전**: 조는 Gu(2.4, 약 790px)를 손가락들이 가리킴, MASTER?!, 끝 0.4초 정지 |
| S06 | 저녁 찻집(teahouse 0.9) + 줌 1.35 | 주르륵 펼쳐지는 외상 장부 GU 卌 |
| S07 | 노을 소나무 아래(pineNook 0.8) | 자면서 파리를 손가락으로 톡, FLICK! |
| S08 | 밤 도관 마당(courtyard 1.0) | 조는 사부에게 포권(교훈 카드 자리 y 420~700 비움) |

## 적용한 improvements 지침
1(반전 대상 290px 이상·전후 정지), 2(71단어·무음 4.15초), 3(No.1 ?·MASTER?! 금색, CHOP!·FLICK!·STEAM~ 흰색 + 남색 외곽선), 4(찻집→거리→빛망울→거리→찻집→찻집(hour 0.6→0.9 + 줌 1.35·중심 이동)→소나무→마당, 3장면 연속 없음; scale 1.2/1.6/2.4), 5(LEAD 0.4, 처음 2.6초 y 340 위 비움), 7(defs2·glow·vignette, 새 소품 world.js), 9(블룸: 낮 0.25·클로즈업 0.3·노을/밤 0.35). 8번은 연재 전용.
