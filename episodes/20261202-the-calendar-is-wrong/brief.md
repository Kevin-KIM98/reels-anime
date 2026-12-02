# The Calendar Is Wrong — 브리프 (Season 1 · EP.23)

- 시즌 문서: docs/season-1.md 23번 '예정' 가장 앞 편 · 유형 T(시간·회귀) · Arc 4 The Shadow 두 번째 편
- 로그라인: 기억보다 사건이 일찍 일어난다.
- 반전: 기억 속 첫눈은 90일째인데 23일째에 눈이 내린다(67일 이르다). Adam 이 바꾼 건 자기 자신뿐 — 누군가 미래를 바꾸고 있다. Adam 말고 또 한 명.
- 떡밥: 눈 위의 커다란 사람 발자국(22화 '밤 숲을 걷는 또 한 명'과 이어짐), "The calendar isn't only his." — 다음 편 Mochi Turns Black(마왕의 마나 냄새, 29화 He Remembers Too 의 복선). 정체는 화면에 밝히지 않는다. NEXT 띠.
- 시즌 설정 메모: 마왕도 기억을 가지고 단련 중(29화) — 이번 편은 '또 한 명'까지만 암시.
- 방식: 3D(three.js). 출연 Adam·Mochi(3D 시트 승인 2026-11-25). 립싱크 없음(내레이터 3인칭).
- 장소(world3d): room 아침(S01 room-desk·S02 journal·S03 room-window — 카메라·대상이 달라 BG 이름을 나눔) · village 눈(S04 village-snow·S05 village-palm) · memory 하늘색(S06) · forest 눈(S07) · room 벽 3,628 DAYS(S08).
- world3d.js 새로 추가(장소 없음, 소품만 → places3d.png 변경 없음):
  - `W3.texJournal` — 미래 일기장 쪽('FUTURE' + DAY n — 사건, 금빛 밑줄 mark, 붉은 줄 strike). openBook 의 pageR 로 씀.
  - `W3.prop.snow` — 함박눈(Points, 닫힌 식 낙하 + 흔들림, W3.rng 씨앗).
  - `W3.prop.snowCover` — 땅을 덮는 눈 판(불투명도 = 덮인 정도).
  - `W3.prop.windowView` — 방 창 앞에 덧대는 흐린 하늘 + 먼 지붕 실루엣 판(낮 창이 하얗게 날아가 눈이 안 보이던 문제 해결).
  - 기존 openBook 은 그대로 두고, 이 편 common.js 에서만 펼친 쪽을 평평하게 놓음(넓은 책에서 쪽 안쪽이 표지에 묻혀 글자가 잘리던 문제).
- 벽 날짜: 23화 = 3,651 − 23 = **3,628 DAYS**(지침 8). 첫눈 90 − 23 = 67일.
- ideas/inbox.md: 비어 있음. 웹·insights: 이번 편은 시즌 문서 그대로(새 사실·통계 없음).
- 지침: 1(반전 = 눈 덮인 마을 전체 + '67 DAYS EARLY' 글자 84px, S03 끝 0.5초 정지+창 쪽 줌인, S04 끝 0.5초 살짝 줌인 정지), 2(62단어 — 화면 동작 위주로 짧게, 무음 4.35초, 길이 30.92초, 최종 렌더 전 selfcheck 예비 점검), 3('67 DAYS EARLY' 금색 #FFD166 + 남색 외곽선), 4(lift: 전신·미디엄 230~320, 책상 위 내려다보기 90, 숲 낮은 전진 90 · 같은 BG 이름 3연속 없음 · 장면마다 `// BG:`), 5(LEAD 0.4·처음 2.6초·끝 1초 y 340 위 비움·next·커버 cover_preview 2.5/12.4/16.8 비교 → 12.4 눈 속 Adam 얼굴이 제목과 안 겹침), 7(3D 아침 햇살·회청색 눈 하늘·안개·촛불), 8(벽 날짜 1화 양식), 9(UnrealBloomPass, 일기장 클로즈업은 문턱 0.98로 과다 노출 방지)
