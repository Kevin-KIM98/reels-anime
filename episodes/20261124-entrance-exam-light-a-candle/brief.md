# Entrance Exam: Light a Candle — 브리프 (시즌 1 · 18화 · T 반전)

- 시즌 문서: docs/season-1.md 18번. 로그라인: 입학시험 과제가 '촛불 켜기'다(2화 회수). 반전: 이번엔 성냥 대신 마나로, 딱 촛불 하나. 합격.
- 2화 회수: 2화 대사 "3 boards. 40 minutes. 0 flames." → 이번 화 "Last time: three boards of theory. Zero flames." + 2화와 같은 시험지(TEST: LIGHT A CANDLE)·0 도장·"Nice handwriting." 메모를 세피아 회상으로, S07 에서 같은 시험지에 PASS 도장.
- 대비: Cedric(17화 라이벌)은 불길로 초 3개를 모두 녹여 "과해, 다음" → Adam 은 숨 한 번에 딱 하나, 흔들림 없는 작은 불꽃. 힘이 아니라 조절이 답.
- 감독관은 새 인물 대신 2화 `W.teacherHand`(손만) 재사용 → 새 캐릭터 없음.
- 다음 편: EP.19 Duel in the Courtyard.
- 흐름: 훅(18일 차 입학시험, 과제: 촛불) → 지난번 0점 회상 → Cedric 화르륵, 초 전부 녹음 → "과해. 다음." → Adam 차례, 숨 한 번(정지 0.5초+줌) → 반전: 초 하나 클로즈업(약 600px, HOLD 0.4) → 쾅, PASS, Cedric 입이 떡 → 벽 3,633 DAYS "이번엔, 합격"
- 벽 카운트다운: 3,651 − 18 = 3,633(지침 8)
- 새 소품: world.js `W.examCandle`(받침·녹음·불꽃·steady), `W.blaze`(거대한 불길)
- 배경: 시험장(낮) → 세피아 빛망울 회상 → 시험장 불빛 주황 → 연기 빛망울 클로즈업 → 시험장 → 어두운 빛망울 클로즈업 → 시험장 → 밤 방(3연속 없음). 첫 최종 렌더에서 selfcheck WARN(교실 S03~S07 연속) → S02·S04·S06 배경을 bokeh 로 바꿔 1회 재렌더
- 커버: 지침 5대로 cover_preview 2.0·20.5·23.8초 비교 → 20.5는 불꽃이 제목에 가려짐, cover_at 2.0(세 얼굴이 제목 칸 아래)
- 지침: 1, 2(57단어), 3, 4, 5, 7, 8, 9
- ideas/inbox.md: 비어 있음
