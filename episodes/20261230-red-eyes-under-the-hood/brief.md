# Red Eyes Under the Hood — 브리프 (S2 EP.7)

- 레인: night(21:00 KST). night 레인에 먼저 승인된 S2 EP.6 Mochi Won't Go Near Him(오늘 12-30 21:00 게시 예정)이 있어 이 편은 다음 연재 날 2027-01-01 21:00 게시 예정
- 시즌 문서: docs/season-2.md 7번 · 유형 A(액션) · 로그라인 "실습 사고로 Noct의 후드가 벗겨진다" · 반전 "붉은 눈과 작은 뿔. 'Long time no see, Adam.' 마왕은 반 친구였다" · next "Truce Over Pudding"(Arc 2 시작)
- 벽 날짜: 3,621 − 7 = 3,614 DAYS(시즌 2 규칙). 기숙사 Adam 침대 위 벽(EP.4~6 과 같은 자리) 3,615→3,614
- 'Day 37'. Arc 1 마지막 화 — Noct 정체 공개(후드를 벗기는 것은 noct3d 의 setHood(false), 2026-12-18 승인 시 '7화' 용도로 만든 기능)
- 방식: 3D(three.js). 출연: Adam·Mochi·Noct·Cedric(모두 3D 승인)
- world3d.js 새로 추가(2026-12-30, 기존 장소 변경 없음): `W3.prop.fireball({r, seed, camera, light})` 실습용 불덩이(발광 코어·불꽃 껍질·불티·그림자 없는 점광), `W3.prop.shockRing({r})` 바닥 충격파 고리 + 바람 줄무늬, `W3.prop.flyingHood({s})` Noct 후드 색의 날아가는 천 — 소품만 추가라 places3d.png 는 다시 만들지 않음
- 쓴 장소: classroom(S01 칠판 'FIRE SPELL' 'PRACTICE' · S07 노을 창가) · academy(S02 불덩이 · S03 Adam · S04 폭발·후드 · S06 미소) · memory(S05 붉은 기억, 반전) · dorm(S08 밤 벽). academy 3장면 연속(S02~S04)은 실습장 한 사건이라 장소를 유지하고 BG 이름·카메라 방향을 장면마다 바꿈(academy-fire 정면 · academy-adam 3/4 근접 · academy-hood 뒤에서 성 쪽), qa.json manual 에 이유 기록
- 연출: S01 칠판 앞 신난 Adam '?' → S02 Cedric 의 불덩이가 흔들리다 큰 원을 그리며 빙빙 'UH-OH' → S03 지팡이를 들지만 불덩이가 앞을 휙 'TOO SLOW!' → S04 뒤에서 본 Noct 앞에 불덩이가 떨어져 번쩍·충격파, 후드가 날아감(얼굴은 반전까지 숨김), 끝 0.6초 정지 줌 → S05 반전: 붉은 기억 공간, 후드 벗은 Noct 정면 클로즈업 — 붉은 눈·작은 두 뿔, smug 윙크 → S06 연기 걷힌 안뜰, 얼어붙은 Adam 과 손 들어 인사하는 Noct '"Long time no see."' → S07 노을 교실, 덜덜 떠는 Mochi 와 굳은 Adam '...' → S08 밤 벽 3,614 DAYS
- 지침: 1(반전 Noct 얼굴 클로즈업이 화면 높이 약 40%, 직전 0.6초 정지 줌, 직후 0.4초 줌), 2(63단어 — --script 에서 S02·S07 KO 길이 고친 뒤 녹음, 31.06초 + 0.4 = 31.46초, 무음 4.55초), 3, 4(BG 주석, 2026-12-28 보강: 투샷 S06 카메라 거리 6.3m, S04 처음 카메라가 성 반대쪽(빈 하늘)을 봐서 Noct 방향을 바꿔 성을 배경으로), 5(S01 칠판 글씨가 처음 2.6초 제목 띠에 겹쳐 카메라·lift 조정, cover_at 16.8 — 붉은 눈 Noct, 제목은 머리 위), 7, 8(1화 벽 양식), 9(불덩이 점광 세기를 낮춰 바닥 과다 노출 줄임, 블룸 문턱 0.9~0.94)
- 결정성: S02 2.4초 두 번 렌더 cmp 동일
- 저장 유도 줄(2026-12-27 영주 결정 시험) caption 에 포함, 이어 보기 줄은 게시 도구가 자동으로 붙임
