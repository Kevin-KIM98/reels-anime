# The Borrowed Carrot — 브리프 (Pocket Shorts · Tiny Fables No.9)

- 시리즈 문서: docs/shorts/tiny-fables.md 9번. 로그라인: Clover 가 Moss 의 당근을 '잠깐' 빌려 다 먹는다. 반전: 미안해서 하루 종일 땅을 파 Moss 에게 당근밭을 선물한다. 교훈: Return a little more than you borrow.
- 공식: 훅(빌려도 돼? 잠깐만) → 한 입·두 입·전부(웃긴 시도) → 이파리만 남고 Moss 천천히 깜빡 → 말없이 사라짐 → 파고·심고·물 주기(정지 0.5) → 반전: 당근밭 전체(와이드, 폭 약 960px, HOLD 0.4) → Moss 가 하나 돌려주며 "잠깐만 빌려줄게"(콜백) → 교훈 + HOLD 1.0
- 출연: Clover·Moss(승인 코드), 동물은 말하지 않고 내레이터가 읽음(립싱크 WARN 은 의도)
- 새 소품: world.js `W.carrot`(남은 길이·베어 문 끝), `W.carrotPatch`, `W.wateringCan`, `W.dirtFly`
- 배경: 들판 → 빛망울 → 들판 → 숲 가장자리 → 들판(시간 경과) → 들판(노을) → 빛망울 → 들판(해 질 녘), 3연속 없음
- 끝 교훈 카드 자리(y 420~700) 비움: S08 머리 y 750 아래
- 커버: cover_preview 1.2·20.4·23.0 비교 → 20.4(당근밭 반전 + 얼굴 제목 아래)
- 지침: 1, 2(70단어), 3, 4, 5, 7, 9 (8번은 연재 전용)
- 첫 최종 렌더 selfcheck FAIL(en_line_width S04 880px) → S04 VO 'terrible'→'awful'(850px)로 바꿔 음성 다시 만들고 1회 재렌더
