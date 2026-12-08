# Oren's Last Lesson — 브리프 (Season 1 · EP.26)

- 시즌 문서: docs/season-1.md 26번 '예정' 가장 앞 편 · 유형 E(감동) · Arc 4 The Shadow
- 로그라인: 전생에서 Oren이 죽던 바로 그날.
- 반전: 이번엔 Adam이 막는다. Oren이 그때처럼 팔을 벌려 막아서지만, Adam의 금빛 방패가 먼저 펼쳐져 그림자가 터진다. Oren: "This time, I'm the one who learned."(이번엔 내가 배웠구나)
- 이어짐: 16화(Oren은 전생에 Adam을 지키다 죽음)·21화(Oren도 무언가 기억한다?)·25화(그림자 덩어리). 그림자 정체는 28화까지 숨김(얼굴 없는 덩어리). 다음 편 Cedric's Secret, NEXT 띠.
- 방식: 3D(three.js). 출연 Adam·Mochi·Oren(3D 시트 승인 2026-11-25). 립싱크 없음(내레이터 3인칭, S07 Oren 의 말은 내레이터가 인용).
- 장소(world3d): village 새벽(hour 1.05 + 분홍빛 하늘, S01 village-dawn) · memory 붉은빛 #FF8A80(S02) · forest 새벽(S03 forest-walk · S04 forest-bush 어둡게 · S05 forest-step · S06 forest-shield · S07 forest-kneel — 카메라·밝기·대상이 장면마다 달라 BG 이름 분리) · room 밤 벽 3,625 DAYS(S08).
- world3d.js 새로 추가(소품만, places3d.png 변경 없음): `W3.prop.barrier`(금빛 방패 마법 — 세로 마법진 + 반투명 돔 + 맞을 때 번지는 고리·빛). 기존 shadowMass·darkWisps 재사용.
- 벽 날짜: 26화 = 3,651 − 26 = **3,625 DAYS**(지침 8).
- ideas/inbox.md: 비어 있음. 웹·insights: 시즌 문서 그대로(새 사실·통계 없음).
- 지침: 1(반전 = 금빛 방패 반지름 0.95·화면 폭 약 60% + 그림자 터짐 + 번쩍 0.3, S05 끝 0.5초 정지+Oren 얼굴 줌인, S06 끝 0.4초 Adam 줌인), 2(**2026-12-07 보강 적용**: 음성 전에 `selfcheck.py --script` — 첫 대본에서 S06 896px FAIL 을 녹음 전에 잡아 문장을 줄이고, 예상 길이 상한이 높아 S03·S08 을 한 단어씩 줄임 → 68단어, 다시 녹음 0회, 길이 31.28초, 무음 4.75초), 3(화면 글자 없음 — 방패·표정으로만), 4(lift 260~300 · 같은 BG 이름 3연속 없음 · 장면마다 `// BG:`), 5(LEAD 0.4·처음 2.6초·끝 1초 y 340 위 비움·next·커버 cover_preview 12.6/19.0/24.5 비교 → 19.0 은 반전(방패)이 보이고 24.5 는 제목이 Oren 얼굴에 걸려 12.6(솟아오르는 그림자) 선택), 7(새벽 역광·분홍 안개·보라 그림자 빛), 8(벽 날짜 1화 양식), 9(**2026-12-07 3D 보강**: UnrealBloomPass 문턱 0.9~0.93, 흰 면 큰 장면 없음, 빛나는 소품(방패)은 얼굴 앞 0.4m 밖 — 방패 x 0.45, Adam 얼굴 x 약 0.0~0.1, 번쩍 0.3).
