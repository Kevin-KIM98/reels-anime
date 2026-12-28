# Mochi Won't Go Near Him — 브리프 (S2 EP.6)

- 레인: night(21:00 KST). night 레인에 먼저 승인된 S2 EP.5 The Quiet Transfer Student(오늘 12-28 21:00 게시 예정)가 있어 이 편은 다음 연재 날 2026-12-30 21:00 게시 예정
- 시즌 문서: docs/season-2.md 6번 · 유형 M(미스터리) · 로그라인 "Noct 근처에서 Mochi가 검게 변하려다 멈춘다" · 반전 "Noct가 쓰다듬자 Mochi가 다시 민트색이 된다" · next "Red Eyes Under the Hood"(S08 'Noct는 대체 누구지?' 로 예고)
- 벽 날짜: 3,621 − 6 = 3,615 DAYS(시즌 2 규칙). 기숙사 Adam 침대 위 벽(EP.4·5 와 같은 자리) 3,616→3,615
- 'Day 36'(EP.5 Day 35 다음 날). Noct 의 정체(마왕)는 7화까지 숨김 — 이번 편은 Mochi 가 '어둠의 마나' 근처에서 검어진다는 S1 EP.24 설정만 다시 쓰고, Noct 손길에 민트로 돌아오는 것으로 수수께끼를 남김
- 방식: 3D(three.js). 출연: Adam·Mochi(3D 승인)·Noct(3D 2026-12-18 승인, setHood(true)). Mochi 색 변화는 S1 EP.24 와 같이 승인된 두 색(민트↔검정, Mochi3D.setDark) 사이를 장면에서 보간(모듈 변경 없음)
- world3d.js 새로 추가: 없음. 쓴 장소·소품: academy(S01 아침 · S05·S06 오후 벤치) · classroom(S02 앞자리 · S07 노을 창가) · memory(S03 붉은 기억, S1 EP.24 연출) · hall(S04) · dorm(S08 밤 벽) / W3.prop.desk·bench·tray·darkWisps
- 연출: S01 통통 튀던 Mochi 가 뒤로 지나가는 Noct 를 보고 얼어붙음, '?' → S02 칠판 쪽에서 본 앞자리, Mochi 가 검게 깜빡깜빡 'flicker...' → S03 붉은 기억 속 새까만 Mochi 와 검은 마나 연기 → S04 식당, Adam 이 Mochi 를 두 손에 들고 Noct 에게 다가갈수록 검어지고 덜덜 'closer...' → S05 안뜰 벤치, Mochi 가 모자에서 미끄러져 Noct 옆에 툭 'plop!' 새까맣게, 끝 0.6초 정지 줌 → S06 반전: Noct 가 손을 뻗어 쓰다듬자 민트로 돌아와 방긋 'pat pat', Noct 도 미소 → S07 노을 교실 창가, 굳은 Adam 과 졸린 Mochi '???' → S08 밤 벽 3,615 DAYS, 생각하는 Adam, 새근새근 Mochi
- 지침: 1(반전 Mochi·Noct 손이 화면 가운데 클로즈업, 직전 0.6초 정지 줌, 직후 0.4초 줌), 2(첫 녹음 66단어 34.17초 → S01·S03·S04·S08 줄여 62단어, 31.42초 + 0.4 = 31.82초, 무음 4.55초; --script 에서 S01·S03 KO 길이·S03 영어 줄 폭 고친 뒤 녹음), 3, 4(BG 주석, 2026-12-28 보강: 세로 가로 시야 ≈ 0.47·거리 — S01 Adam·Mochi 가 왼쪽에 잘려 중심을 옮김, S02 두 책상 간격을 줄이고 카메라 거리 4.5→5.3m, S05 Adam 이 왼쪽 가장자리에 잘려 옮김; 끝 줌 프레임 S05 18.75초 스틸 확인), 5(cover_at 21.8 — 웃는 Noct 와 민트 Mochi, 제목은 Noct 머리 위), 7, 8(1화 벽 양식), 9(블룸 문턱 0.9~0.94)
- 결정성: S06 1.3초 두 번 렌더 cmp 동일
