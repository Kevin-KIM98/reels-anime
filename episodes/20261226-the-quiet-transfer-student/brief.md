# The Quiet Transfer Student — 브리프 (S2 EP.5)

- 레인: night(21:00 KST). night 레인에 먼저 승인된 S2 EP.4 Roommates(오늘 12-26 21:00 게시 예정)가 있어 이 편은 다음 연재 날 2026-12-28 21:00 게시 예정
- 시즌 문서: docs/season-2.md 5번 · 유형 E(감동) · 로그라인 "후드를 깊이 쓴 전학생 Noct, 아무도 말을 걸지 않는다" · 반전 "혼자 밥 먹는 Noct에게 Lina가 사탕을 건넨다" · next "Mochi Won't Go Near Him"(S03·S08 Mochi 떨림으로 예고)
- 벽 날짜: 3,621 − 5 = 3,616 DAYS(시즌 2 규칙). 기숙사 Adam 침대 위 벽(EP.4 와 같은 자리) 3,617→3,616
- 'Day 35'(EP.4 Day 34 다음 날). Noct 의 정체(마왕)는 7화까지 숨김 — 이번 편은 후드·작은 뿔 끝·붉은 눈 반짝(S07 아주 잠깐)만
- 방식: 3D(three.js). 출연: Adam·Mochi·Noct(3D 2026-12-18 승인, setHood(true))·Lina(3D 승인). 다른 학생은 화면에 넣지 않고 빈 자리·속삭임 글자로 표현
- world3d.js 새로 추가(2026-12-26, 기존 장소 변경 없음): `W3.place.hall({hour})` 학교 식당(라벤더 돌벽·아치 창 셋·보라 깃발·매달린 등 둘·긴 식탁 둘과 긴 의자) — places.html 에 hall 기본값, places3d.png 에 '학교 식당' 칸 추가. `W3.prop.tray()` 식판, `W3.prop.candy({s,color})` 사탕
- 쓴 장소: classroom(S01 칠판 'NEW STUDENT' 'NOCT' · S02 뒤쪽 빈 의자) · academy(S03 안뜰) · hall(S04 혼자 · S05 통로 · S06 사탕 · S07 후드 클로즈업) · dorm(S08 밤 벽). hall 4장면 연속은 BG 이름(hall-alone·hall-aisle·hall-candy·hall-hood)과 카메라 방향·거리(옆 와이드 → 통로 원경 줌 → 반대편 미디엄 → 얼굴 클로즈업)를 장면마다 바꿈 — 학교 점심 한 장면 이야기라 장소를 바꾸지 않음(지침 4 의 '같은 배경 3장면 이상' 에 해당, selfcheck 는 BG 이름 기준이라 WARN 없음, qa.json manual 에 이유 기록)
- 연출: S01 칠판 앞 후드 쓴 Noct, 글씨가 써지고 WHO? → S02 창가 책상에 홀로, 빈 의자들 사이 psst... / who is he? / creepy... → S03 안뜰, 기둥 옆 Adam 이 지켜보고 멀리 혼자 걷는 Noct, Mochi 덜덜 → S04 긴 식탁 끝에 혼자 식판 → S05 식판 든 Adam 이 망설이는데 Lina 가 지나감, 끝 0.6초 줌 정지 → S06 반전: Lina 가 사탕을 톡 놓고 방긋, Noct 가 고개를 듦 ? → S07 후드 아래, 사탕을 두 손에 쥐고 살짝 웃는 Noct, 붉은 눈이 아주 잠깐 반짝 → S08 밤 벽 3,616 DAYS, 생각에 잠긴 Adam 과 계속 떠는 Mochi
- 지침: 1(반전 Lina·Noct·사탕이 화면 가운데, 직전 0.6초 정지 줌, 직후 0.4초 줌), 2(66단어 — --script 에서 S01·S05 영어 줄 폭·S08 KO 19자 고친 뒤 녹음, S05 는 녹음 뒤 줄 폭이 남아 두 번 다시 녹음(--only 후 manifest 전체 재작성), 30.76초 + 0.4 = 31.16초), 3, 4(BG 주석), 5(cover_at 24.5 — 웃는 Noct 클로즈업, 제목은 후드 위·눈 위), 7, 8(1화 벽 양식), 9(블룸 문턱 0.92~0.94)
- 결정성: S06 1.3초 두 번 렌더 cmp 동일
