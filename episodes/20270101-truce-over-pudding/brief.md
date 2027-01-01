# Truce Over Pudding — 브리프 (S2 EP.8)

- 레인: night(21:00 KST). night 레인에 먼저 승인된 S2 EP.7 Red Eyes Under the Hood(오늘 01-01 21:00 게시 예정)가 있어 이 편은 다음 연재 날 2027-01-03 21:00 게시 예정
- 시즌 문서: docs/season-2.md 8번 · Arc 2 'Enemy at the Desk' 첫 화 · 유형 C(코미디) · 로그라인 "급식실에서 Adam과 Noct가 대치한다" · 반전 "휴전 조건은 푸딩 반씩" · next "Why Did You Come Back?"
- 벽 날짜: 3,621 − 8 = 3,613 DAYS(시즌 2 규칙). 기숙사 Adam 침대 위 벽 3,614→3,613. 'Day 38'
- Noct 는 정체를 안 Adam 앞에서도 학교에서는 후드를 다시 씀(setHood(true))
- 방식: 3D(three.js). 출연: Adam·Mochi·Noct(모두 3D 승인), S03 기억 속 마왕은 기존 소품 W3.prop.demonKing 실루엣
- world3d.js 새로 추가(2027-01-01, 소품만 — places3d.png 다시 만들지 않음): `W3.prop.pudding({s, spoon})` 접시·크림 푸딩·캐러멜 윗면·숟가락, `set(split)` 로 두 반쪽이 벌어짐
- 쓴 장소: hall(S01 식탁 끝 대치 · S02 낮은 카메라 · S04 위에서 · S05 푸딩 클로즈업 · S06 가르기) · voidRealm(S03 전생 기억) · academy(S07 벤치) · dorm(S08 밤 벽). hall S04~S06 3장면 연속은 '마지막 푸딩' 한 순간이라 장소를 유지하고 카메라 높이·거리를 장면마다 바꿈(위에서 → 식탁 높이 클로즈업·끝 줌 → 식탁 끝 미디엄), BG 이름이 달라 selfcheck WARN 없음, qa.json manual 에 이유 기록
- 연출: S01 식탁 끝에서 본 마주 앉은 둘과 가운데 마지막 푸딩 'VS' → S02 노려보는 둘, Mochi 가 수프 뒤로 쏙 '!!' → S03 전생: 거대한 마왕 실루엣 앞 지팡이 든 Adam, 빛이 부딪혀 번쩍 → S04 Noct 의 손이 천천히 푸딩 쪽으로 'slowly...' → S05 두 손이 동시에 'GRAB!', 끝 0.6초 정지 줌 → S06 반전: 숟가락으로 반 갈라 한쪽을 밀어 줌 'TRUCE' → S07 안뜰 벤치에서 반쪽씩 먹는 둘, 한 입에 놀란 Adam '...so good' → S08 밤 벽 3,613 DAYS, 배부른 Mochi
- 캡션: 2026-12-31 바이럴 분석 규칙대로 영어 첫 줄에 결과(펀치라인)까지 — "The Demon King cut it in half."
- 지침: 1(반전 푸딩·두 인물이 한 화면, 직전 0.6초 정지 줌, 직후 0.4초 줌), 2(64단어 — --script 에서 S01·S04 영어 줄 폭·S02 KO 17자 고침, 첫 길이 28.88초라 S01~S03 HOLD 0.2→0.4 로 29.48초, 무음 5.05초), 3, 4(BG 주석, 2026-12-28 보강: 마주 앉은 둘은 처음에 바깥쪽으로 돌아 얼굴이 안 보여 turn 을 카메라 쪽으로 바꾸고 카메라 거리 7.0m), 5(cover_at 16.2 — 푸딩 클로즈업, 얼굴은 제목 칸 밖), 7, 8(1화 벽 양식), 9(블룸 문턱 0.9~0.94)
- 결정성: S06 1.5초 두 번 렌더 cmp 동일
