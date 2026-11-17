# 20261118-lightness-skill — 브리프

- 시리즈 Wuxia Tales(무협 소동) · No.6 · **Lightness Skill** (anthology_order: 직전 단편 Cozy Critters No.6 The Midnight Fridge → wuxia-tales)
- 로그라인: 경공을 배워 지붕 위를 달리고 싶은 Yun
- 반전: 첫 성공은 사부의 호리병을 쫓다가. 본인은 모른다
- 교훈(카드): You learn fastest when you forget to worry.
- 출연: Yun·사부 Gu(시트 승인). 싸움 없음. 새 소품 world.js: `W.gourd`(사부 호리병)·`W.wxRooftops`(지붕 위 풍경, 가로로 흐르는 지붕).
- 지침 5(오른쪽 15%): Yun·Gu 모두 x ≤ 918 − 80·scale, S04 줌 끝 프레임(14.9초) 확인.

## 구성 (29.34s + 0.4 = 29.74초, 73단어, 무음 4.15초, 반전 S05 50%)
| 장면 | 장소 | 내용 |
| --- | --- | --- |
| S01 | 아침 도관 마당(courtyard 0.1) | 지붕 올려다보는 Yun, 차 마시는 사부, '?' (훅: 상황+질문) |
| S02 | 도관 문 앞 돌담(templeGate 0.3) | 시도 1 도움닫기 → 벽에 BONK! |
| S03 | 대나무 숲 통나무(bambooGrove 0.4) | 시도 2 균형 → WOBBLE·FLOP! |
| S04 | 늦은 오후 마당(courtyard 0.55, 카메라 위로) | 바람에 호리병이 지붕 위로, WHOOSH! → 끝 0.5초 줌인 정지 |
| S05 | 해 질 녘 지붕 위(wxRooftops 0.7) | **반전**: 지붕에서 지붕으로 달려 호리병 낚아챔(Yun 1.6, 약 610px), GOT IT!, 끝 0.4초 정지 |
| S06 | 노을 장터 거리(wxStreet 0.8) | 지붕 위 Yun, 아래서 박수 치는 사부 |
| S07 | 밤 지붕 위 클로즈업(wxRooftops 0.9) | 내려다보고 얼어붙은 Yun(2.4) |
| S08 | 밤 도관 마당(courtyard 1.0) | 호리병 든 Yun·차 마시는 사부(교훈 카드 자리 비움) |

## 적용한 improvements 지침
1(반전 대상 290px 이상·전후 정지), 2(73단어·무음 4.15초), 3(?·GOT IT! 금색, BONK!·WOBBLE·WHOOSH!·CLAP CLAP·...! 흰색 + 남색 외곽선), 4(마당→문→숲→마당→지붕→거리→지붕→마당, 3장면 연속 없음; scale 1.2/1.6/2.4), 5(LEAD 0.4, 처음 2.6초 y 340 위 비움, 오른쪽 15%), 7(defs2·glow·vignette, 새 소품 world.js), 9(블룸: 낮 0.25·클로즈업 0.3·노을/밤 0.35). 8번은 연재 전용.
