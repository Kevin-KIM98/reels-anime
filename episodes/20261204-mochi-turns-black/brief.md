# Mochi Turns Black — 브리프 (Season 1 · EP.24)

- 시즌 문서: docs/season-1.md 24번 '예정' 가장 앞 편 · 유형 M(미스터리) · Arc 4 The Shadow 세 번째 편
- 로그라인: Mochi가 갑자기 검게 변한다.
- 반전: 마왕의 마나 냄새를 맡았다. 전생에서 딱 한 번 본 색 — 마왕이 오던 날. Mochi는 탐지기.
- 떡밥: 22화 발자국·23화 '또 한 명'과 이어짐(발자국에서 검은 마나 연기). "The Demon King is closer." — 다음 편 Lina Won't Cry(마을 그림자 습격). 29화 He Remembers Too 전까지 정체는 밝히지 않음. NEXT 띠.
- 방식: 3D(three.js). 출연 Adam·Mochi(3D 시트 승인 2026-11-25). 립싱크 없음(내레이터 3인칭).
- Mochi 색: 모듈의 승인된 두 색(민트 ↔ 검정, Mochi3D.setDark) 사이를 이 편 common.js 의 EP.mochiDark(k)로 장면에서만 섞음(모듈 변경 없음). S06 기억 장면만 Mochi 를 2.2배로 크게 띄움(형태·색은 시트 그대로).
- 장소(world3d): room 아침(S01 room-bed·S02 room-rug·S03 room-basin — 대상·카메라가 달라 BG 이름 분리) · village 눈(S04) · forest 눈(S05·S07) · memory 붉은색(S06) · room 밤 벽 3,627 DAYS(S08). 눈은 23화와 이어서 snowCover·snow·windowView.
- world3d.js 새로 추가(소품만, places3d.png 변경 없음): `W3.prop.basin`(나무 대야·물·거품), `W3.prop.darkWisps`(검은·보라 마나 연기 가닥, 닫힌 식).
- 벽 날짜: 24화 = 3,651 − 24 = **3,627 DAYS**(지침 8).
- ideas/inbox.md: 비어 있음. 웹·insights: 시즌 문서 그대로(새 사실·통계 없음).
- 지침: 1(반전 = 기억 속 화면 높이 약 40% 크기 검은 Mochi + 하늘 덮는 검은 연기, S05 끝 0.5초 정지+Mochi 쪽 줌인, S06 끝 0.4초 줌인), 2(61단어·무음 4.35초·길이 30.9초 — 처음 34.3초라 문장 7개를 줄여 다시 녹음, 최종 렌더 전 selfcheck 예비 점검), 3('?!'·'...'·'DETECTOR' 금/흰색 + 남색 외곽선), 4(lift: 전신 230~300, 바닥 클로즈업 110, 기억 300 · 같은 BG 이름 3연속 없음 · 장면마다 `// BG:`), 5(LEAD 0.4·처음 2.6초·끝 1초 y 340 위 비움·next·커버 cover_preview 5.6/12.0/19.0 비교 → 12.0 은 제목이 얼굴을 가려 5.6 마법진 위 검은 Mochi), 7(3D 조명·안개·초록 치유 빛), 8(벽 날짜 1화 양식), 9(UnrealBloomPass)
