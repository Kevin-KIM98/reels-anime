# Lina Won't Cry — 브리프 (Season 1 · EP.25)

- 시즌 문서: docs/season-1.md 25번 '예정' 가장 앞 편 · 유형 E(감정) · Arc 4 The Shadow
- 로그라인: 마을에 그림자 습격, Lina가 처음으로 울지 않는다.
- 반전: Adam을 지키려고. 늘 울던 Lina가 눈물을 닦고 한 번 휘둘러 그림자를 둘로 가른다 — 미래의 검성이 깨어난다.
- 떡밥: 그림자는 24화 검은 마나 연기·22화 발자국과 같은 계열(얼굴 없는 덩어리로만, 정체는 28화 'Long time no see, Adam.'까지 숨김). 다음 편 Oren's Last Lesson. NEXT 띠.
- 방식: 3D(three.js). 출연 Adam·Mochi·Lina(3D 시트 승인 2026-11-25). 립싱크 없음(내레이터 3인칭).
- 그림자: 캐릭터가 아니라 얼굴 없는 연기 덩어리 효과(world3d 소품). 눈·입 없음.
- 장소(world3d): village 해 질 녘(hour 1.25, 녹는 눈 snowCover 0.55 — 23·24화 눈과 이어짐; S01 village-dusk·S02 village-road·S03 village-corner — 대상·카메라가 달라 BG 이름 분리) · memory 코랄빛(S04) · village(S05 step·S06 slash·S07 smile) · room 밤 벽 3,626 DAYS(S08).
- world3d.js 새로 추가(소품만, places3d.png 변경 없음): `W3.prop.shadowMass`(얼굴 없는 그림자 덩어리 — 꿈틀·촉수 뻗기·좌우로 갈라져 사라짐), `W3.prop.slashArc`(금빛 초승달 검기, 가산 혼합).
- 벽 날짜: 25화 = 3,651 − 25 = **3,626 DAYS**(지침 8).
- ideas/inbox.md: 비어 있음. 웹·insights: 시즌 문서 그대로(새 사실·통계 없음).
- 지침: 1(반전 = 옆 구도 대결, 금빛 검기 반지름 1.0(화면 폭 약 70%) + 그림자 갈라짐 + 번쩍, S05 끝 0.5초 정지+Lina 얼굴 줌인, S06 끝 0.4초 줌인), 2(65단어·길이 약 30.1초 — selfcheck 줄 너비 때문에 S01·S02·S05 문장을 줄여 다시 녹음, 최종 렌더 전 selfcheck 예비 점검), 3(화면 글자 없음 — 표정·검기로만), 4(lift 240~300 · 같은 BG 이름 3연속 없음 · 장면마다 `// BG:`), 5(LEAD 0.4·처음 2.6초·끝 1초 y 340 위 비움·next·커버 cover_preview 18.3/21.3/27.0 비교 → 18.3·21.3 은 제목이 Lina·Adam 얼굴에 걸려 27.0 (방 벽 날짜 앞 Adam·Mochi) 선택), 7(해 질 녘 역광·보라 그림자 빛·안개), 8(벽 날짜 1화 양식), 9(UnrealBloomPass, 번쩍은 0.3 으로 과다 노출 억제)
