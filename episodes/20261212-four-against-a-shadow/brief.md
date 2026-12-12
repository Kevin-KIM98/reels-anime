# Four Against a Shadow — 브리프 (Season 1 · EP.28)

- 시즌 문서: docs/season-1.md 28번 '예정' 가장 앞 편 · 유형 A(액션) · Arc 4 The Shadow 마지막 편
- 로그라인: Adam·Lina·Cedric·Mochi의 첫 팀 전투.
- 반전: 이긴 뒤 흩어지는 연기가 남긴 말 — "Long time no see, Adam." (화면 글자 + 내레이터 인용). 그림자 정체는 여전히 얼굴 없는 덩어리, 29화 He Remembers Too(마왕도 기억한다) 떡밥.
- 팀 역할(작은 마법의 조합, 유형 A): Cedric 초록 마법진으로 묶기(19·27화의 천재 마법사) → Mochi 약점 감지(24화 탐지기) → Lina 검기로 촉수 베기(25화 검성) → Adam 빛줄기로 붉은 심장 관통.
- 방식: 3D(three.js). 출연 Adam·Mochi·Lina·Cedric(3D 시트 승인 2026-11-25). 립싱크 없음(내레이터 3인칭).
- 장소(world3d): forest 밤 — 장면마다 구도·대상이 달라 BG 이름 분리(S01 forest-standoff · S02 forest-bind · S03 forest-sniff · S04 forest-cut · S05 forest-aim · S06 forest-burst · S07 forest-whisper) · room 밤 벽 3,623 DAYS(S08). 같은 숲 7장면이지만 BG 이름이 모두 달라 selfcheck 3연속 규칙 통과, 격자에서도 카메라 방향이 매번 바뀜(뒤·옆·정면·클로즈업).
- world3d.js 새로 추가(소품만, places3d.png 변경 없음): `W3.prop.lightBeam`(빛줄기 — 흰 심 + 금빛 번짐 원기둥 + 끝 빛 구슬, 가산 혼합). 기존 shadowMass·slashArc·magicCircle·darkWisps 재사용, 붉은 심장은 장면 공통 도우미(작은 발광 구).
- 벽 날짜: 28화 = 3,651 − 28 = **3,623 DAYS**(지침 8).
- ideas/inbox.md: 비어 있음. 웹·insights: 시즌 문서 그대로(새 사실·통계 없음).
- 지침: 1(반전 = 화면 위쪽 'LONG TIME NO SEE, ADAM.' 78·104px 두 줄 + 연기 소용돌이 + Adam 클로즈업, S06 끝 0.5초 정지+줌인, S07 끝 0.4초 줌인), 2(12-07 보강: 음성 전 `selfcheck.py --script` 첫 대본에서 PASS, 다시 녹음 0회, 64단어, 길이 29.85초, 무음 4.75초), 3(화면 글자 흰색 + 남색 외곽선), 4(lift 190~290 · 같은 BG 이름 연속 없음 · 장면마다 `// BG:`), 5(LEAD 0.4·처음 2.6초·끝 1초 y 340 위 비움·next·커버 cover_preview 2.6/12.4/18.0 비교 → 12.4 는 제목이 Lina 얼굴에, 18.0 은 Adam 얼굴에 걸려 2.6(그림자 앞에 선 셋의 뒷모습) 선택), 7(밤 달빛·초록 마법진·금빛 검기·붉은 심장 — 색으로 팀 역할 구분), 8(벽 날짜 1화 양식), 9(3D 보강: 빛 구슬은 미리보기에서 Cedric 얼굴을 하얗게 덮어 크기를 줄임, 번쩍 0.2~0.3).
