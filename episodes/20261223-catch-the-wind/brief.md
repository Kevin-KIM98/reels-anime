# Catch the Wind — 브리프 (Wuxia Tales No.12)

- 레인: noon(12:30 KST, 단편 날 2026-12-23). noon 레인 '승인' 대기 단편 없음 → 오늘 12:30 게시 예정
- 시리즈: wuxia-tales (anthology_order: 직전 단편 Cozy No.12 Rainy Day Walk 다음)
- 아이디어 목록: docs/shorts/wuxia-tales.md 12번 '예정' 가장 앞 편
- 방식: SVG (Yun·Gu 3D 시트 미승인)
- 로그라인: "바람을 잡아라"는 사부의 말에 Yun이 하루 종일 허공을 벤다.
- 반전: 사부가 건넨 건 연. 바람을 타는 연을 보며 깨닫는다.
- 교훈: Don't fight the wind. Ride it. (끝 2.4초 TODAY'S LESSON 카드)
- 연출: 훅(바람 부는 마당, 졸던 사부가 손가락 콕, CATCH THE WIND?) → 웃긴 시도 셋(대나무 숲 허공 베기 WHOOSH! → 0 CAUGHT · 도관 문 앞 낙엽 점프 베기, 낙엽이 쏙 피함 MISS! · 해 질 녘 지쳐서 ACHOO! 잡은 건 감기) → 소나무 아래 사부가 눈을 뜨고 등 뒤에 연 끝이 삐죽(끝 0.5초 줌 정지) → S06 반전: 먹빛 산 하늘, 흰 번쩍 + 사부가 손을 놓자 연이 바람 타고 솟음 A KITE! → S07 저녁 마당, 연줄을 잡고 활짝 CAUGHT! → S08 노을 언덕, 차 마시는 사부와 연 날리는 Yun.
- 새 소품(world.js, 2026-12-23, 기존 함수는 바꾸지 않음): `W.kite(x, y, s, rot, t)` 옥색·주홍 마름모 연 + 펄럭이는 꼬리 리본, `W.kiteLine(x1, y1, x2, y2, sag)` 연줄, `W.wxGust(t, k, dir, n)` 바람 줄 + 날리는 낙엽(캐릭터 앞에 덮음)
- 배경: courtyard(바람) → bambooGrove → templeGate → courtyard(해 질 녘 hour 0.6, 클로즈업 2.4) → pineNook → wxSky(바위 언덕) → courtyard(저녁 hour 0.4) → wxSky(노을 hour 0.45). 같은 배경 3장면 연속 없음
- scale: 1.6·2.4(사람 세 단계 안)
- 사부 Gu 는 대사 없이 손짓만, 내레이터가 읽음(립싱크 해당 없음, 시리즈 이전 편과 같음)
- 지침: 1, 2(67단어, --script 에서 S01·S03·S05 영어 줄 폭 FAIL 고친 뒤 녹음, 28.73초 + LEAD 0.4 = 29.13초), 3, 4, 5(cover_at 22.2 — 23.0초는 CAUGHT! 글자가 배지 뒤에 겹침), 7, 9
