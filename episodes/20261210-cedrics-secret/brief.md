# Cedric's Secret — 브리프 (Season 1 · EP.27)

- 시즌 문서: docs/season-1.md 27번 '예정' 가장 앞 편 · 유형 M(미스터리) · Arc 4 The Shadow
- 로그라인: Cedric이 밤마다 숲에 간다.
- 반전: 그림자 숭배자가 아니라 병든 동생의 약초(빛나는 달빛꽃)를 구하러. Adam 이 같이 꽃을 따며 동료가 된다.
- 이어짐: 17화(금발 라이벌 Cedric)·19화(결투)·22~26화(숲의 그림자). 동생은 화면에 나오지 않는다(3D 시트 없는 새 인물 — 대사로만). 다음 편 Four Against a Shadow, NEXT 띠.
- 방식: 3D(three.js). 출연 Adam·Mochi·Cedric(3D 시트 승인 2026-11-25). 립싱크 없음(내레이터 3인칭, S07 Cedric 의 말은 내레이터 인용).
- 장소(world3d): academy 밤(밤하늘 덮음, S01 academy-night) · room 밤(S02 room-window, S08 room-wall 3,624 DAYS) · forest 밤(S03 forest-follow · S04 forest-clearing · S05 forest-snap · S06 forest-herbs · S07 forest-friends — 대상·카메라 방향이 장면마다 달라 BG 이름 분리).
- world3d.js 새로 추가(소품만, places3d.png 변경 없음): `W3.prop.moonflower`(달빛꽃 — 줄기·잎·옅은 하늘색 발광 꽃잎 다섯·노란 꽃술·떠오르는 빛 알갱이, ring 옵션으로 동그랗게 핌). 기존 lantern·magicCircle·tree 재사용.
- 벽 날짜: 27화 = 3,651 − 27 = **3,624 DAYS**(지침 8).
- ideas/inbox.md: 비어 있음. 웹·insights: 시즌 문서 그대로(새 사실·통계 없음). 달빛꽃은 지어낸 판타지 약초.
- 지침: 1(반전 = 빛나는 달빛꽃 다발 클로즈업(화면 높이 약 25%) + 번쩍 0.25, S05 끝 0.5초 정지+Cedric 얼굴 줌인, S06 끝 0.4초 줌인), 2(12-07 보강: 음성 전 `selfcheck.py --script` 에서 S01 953px·S06 893px·KO 17자 2줄 FAIL → 녹음 전에 세 번 고쳐 PASS, 다시 녹음 0회, 64단어, 길이 31.52초, 무음 4.75초), 3(화면 글자 'SNAP!' 흰색+남색 외곽선), 4(lift 230~290 · 같은 BG 이름 3연속 없음 · 장면마다 `// BG:`), 5(LEAD 0.4·처음 2.6초·끝 1초 y 340 위 비움·next·커버 cover_preview 12.4/13.6/27.2 비교 → 27.2 는 제목이 Adam 모자에 겹쳐 12.4(빛나는 원 안 Cedric 뒷모습) 선택), 7(밤 달빛·랜턴 주황·달빛꽃 하늘색), 8(벽 날짜 1화 양식), 9(12-07 3D 보강: 꽃다발이 얼굴 앞이라 S06 블룸 [0.3, 0.4, 0.97]·꽃 빛 0.7 이하로 시작 — 미리보기 첫판에서 꽃이 얼굴을 하얗게 덮어 고침).
