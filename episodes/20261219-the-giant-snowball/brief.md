# The Giant Snowball — 브리프 (Tiny Fables No.12)

- 레인: noon(12:30 KST, 단편 날 2026-12-19). noon 레인 '승인' 대기 단편 없음 → 오늘 12:30 게시 예정
- 시리즈: tiny-fables (anthology_order: 직전 단편 Wuxia No.11 Snow Meditation 다음)
- 아이디어 목록: docs/shorts/tiny-fables.md 12번 '예정' 가장 앞 편
- 방식: SVG (Clover·Moss·Nutmeg 3D 시트 미승인)
- 로그라인: Clover가 숲에서 제일 큰 눈덩이를 굴리겠다고 한다.
- 반전: 혼자 못 굴려 셋이 밀다 보니 눈덩이가 언덕에 쿵 박혀 셋의 눈집이 된다(SNOW HOUSE!).
- 교훈: Big ideas are better built together. (끝 2.4초 TODAY'S LESSON 카드, VO 'Lesson: big ideas are better built together.')
- 연출: 훅(첫눈에 신난 Clover 클로즈업, FIRST SNOW!) → 굴리기(눈덩이가 r 50→160, 굴린 자국) → 웃긴 시도 3번(혼자 밀어도 꿈쩍 UGH!·Nutmeg 발만 헛돌며 눈가루 SPIN! SPIN!·느릿느릿 Moss 등딱지 HEAVE!) → S06 셋이 함께 밀자 굴러감, 끝 0.5초 정지 + 눈덩이 쪽 줌인 → S07 반전: 언덕에 쿵(찌그러짐·THUMP!), 문·창이 파여 눈집(화면 폭 약 60%), SNOW HOUSE! → S08 노을, 불빛 새는 눈집 앞에 셋
- 새 소품·장소(world.js, 2026-12-19): `W.snowPine`(눈 모자 쓴 전나무), `W.snowMeadow(t, {hour, horizon, pines, hill, fall})`(눈 덮인 들판), `W.snowTrail`(굴린 자국), `W.bigSnowball(x, y, r, rot)`(결·박힌 잎이 함께 도는 큰 눈덩이), `W.snowHouse(x, y, s, k, glow)`(문·창이 파인 눈집). 기존 장소 함수는 바꾸지 않음. 아래쪽은 W.snowBank(지침 4)
- BG 이름: snow-meadow-hook · snow-field-roll · snow-field-stuck · snow-field-spin · snow-field-moss · snow-field-together · snow-hill-house · snow-house-dusk (모두 다른 이름)
- scale: 2.4(S01 Clover·S04 Nutmeg 클로즈업, 발 y 1150 이하)·1.6·1.2 세 단계. 미리보기에서 바닥선을 y 1400→1150 으로 올려 얼굴이 자막 띠(약 y 1180~1360)에 걸리지 않게 함
- 지침: 1(반전 눈집 화면 폭 약 60%, 직전 0.5초 정지 줌), 2(64단어, 대본 단계 --script 점검 후 음성, 28.86초), 3, 4(BG 주석·눈 둑), 5(cover_at 26.0), 7, 9
