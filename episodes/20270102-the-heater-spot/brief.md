# The Heater Spot — 브리프 (Cozy Critters No.14)

- 레인: noon(12:30 KST). noon 레인 '승인' 대기 없음 → 오늘 2027-01-02 12:30 게시 예정
- 시리즈 문서: docs/shorts/cozy-critters.md 14번 · 로그라인 "추운 밤, 난로 앞 따뜻한 자리를 두고 둘이 신경전을 벌인다" · 반전 "할머니가 담요 두 장을 겹쳐 깔자 Tofu가 Bean 등 위에서 잠든다" · 교훈 "Warm spots get warmer when shared."
- 2026-12-31 바이럴 분석으로 앞당긴 '물건 하나·작은 욕심(따뜻한 자리 쟁탈)' 아이디어 첫 편. 캡션 영어 첫 줄은 펀치라인형(Grandma's fix: Tofu sleeps on Bean)
- 방식: SVG(Cozy Critters 출연진은 3D 시트 승인 전). 출연: Tofu·Bean 만, 할머니는 손만, 동물은 말하지 않고 내레이터가 읽음
- world.js 새로 추가(2027-01-02): `W.heater(x, y, s, k, t)` 작은 거실 난로(달아오른 창살·빛 웅덩이), `W.floorBlanket(x, y, w, color, k, id)` 바닥 체크 담요, `W.foldedBlankets(x, y, s)` 개킨 담요 두 장. 기존 장소·캐릭터 변경 없음
- 밤 분위기: cozyRoom hour 1(노을빛) 위에 남색 막 0.24 를 깔고 그 위에 난로 빛을 얹음(장면 안 한 줄, 장소 모양·색 자체는 그대로)
- 연출: S01 난로 앞 명당을 사이에 둔 둘 'MINE!' → S02 Tofu 가 먼저 식빵 자세 'LOAF MODE' → S03 Bean 이 밀고 들어와 Tofu 가 밀려남 'SCOOT...' → S04 빛망울, 어깨 밀치기 'PUSH!' 'SHOVE!' 'GRR...' → S05 할머니 손이 개킨 담요 두 장을 들고 옴 '?', 끝 0.6초 정지 줌 → S06 반전: 겹쳐 깐 담요 위에 Bean 이 눕고 Tofu 가 폴짝 그 등 위에서 식빵 'PERFECT.' → S07 포개져 잠든 둘 Zzz → S08 밤 거실 난로 빛 속 둘 + 교훈 카드
- 지침: 1(반전 둘이 화면 가운데, 직전 0.6초 정지 줌, 직후 0.4초 줌), 2(--script 에서 S01 영어 줄 폭 고친 뒤 녹음, 65단어 28.86초 + 0.4 = 29.26초), 3, 4(BG 주석 장소-자리, scale 1.6/2.4, cozyRoom 은 자리·난로 위치를 바꿔 씀 — S01~S03 연속 3장면은 난로 가운데·클로즈업·오른쪽으로 자리가 다름), 5(처음 2.6초 y 340 위 비움, cover_at 23.0 — 포개져 잠든 둘, 화면 글자 없음), 7, 9(W.bloom 0.3~0.35)
- 저장 유도 줄 caption 에 포함, 이어 보기 줄은 게시 도구가 자동으로 붙임
