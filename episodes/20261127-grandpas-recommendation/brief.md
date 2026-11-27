# Grandpa's Recommendation — 브리프 (Season 1 · EP.21)

- 시즌 문서: docs/season-1.md 21번 '예정' 가장 앞 편 · 유형 E(감동) · Arc 3 Academy 마지막 편
- 로그라인: Oren 이 추천서를 써 준다(15화 '현역 마법사의 추천서' 회수).
- 반전: 추천서 마지막 줄 "This child reminds me of my disciple." — 그런데 이번 생의 Oren 에겐 제자가 없다.
- 떡밥: Oren 도 무언가 기억한다? (마지막 문장 "Does Oren remember, too?"). 다음 편 Red Eyes in the Forest(NEXT 띠).
- 방식: 3D(three.js). 출연 Adam·Mochi·Oren(3D 시트 승인 2026-11-25). 립싱크 없음(내레이터 3인칭, EP.20 과 같음).
- 장소(world3d): academy(S01) → village 동틀 녘(S02) → village 벤치 낮은 클로즈업(S03) → **cottage 새로 추가**(S04) → village 노을 길(S05) → 편지 클로즈업(노을 마을 흐림, S06) → memory 금빛(S07) → room 밤 벽 3,630 DAYS(S08). 같은 장소 3장면 연속 없음.
- world3d.js 새로 추가: `W3.place.cottage`(Oren 의 오두막: 따뜻한 돌벽·벽난로 불빛·둥근 창·탁자·촛불·선반 병·회청 깔개), `W3.texLetter`·`W3.prop.letter`(추천서, 잉크 줄 수·마지막 줄·금빛 밑칠), `W3.prop.badge`(낡은 은빛 마법사 배지), `W3.prop.quill`(깃펜), `W3.prop.bench`(벤치). places.html 에 cottage 기본값, places3d.png 갱신.
- 벽 날짜: 21화 = 3,651 − 21 = **3,630 DAYS**(지침 8, 1화 양식: W3.place.room days).
- ideas/inbox.md: 비어 있음.
- 지침: 1(반전 = 편지 마지막 줄, 편지가 화면 높이 약 60%·글자 2줄, S05 끝 0.5초 정지+줌인, S06 끝 0.4초 줌인 정지), 2(66단어·무음 4.35초), 3(DUE: SUNSET·HO HO! 금색/흰색 + 남색 외곽선), 4(3장면 연속 없음, lift 로 얼굴을 자막 띠 위로), 5(LEAD 0.4·처음 2.6초·끝 1초 y 340 위 비움·next·오른쪽 15%·커버 cover_preview 2.0/9.6/26.0 비교 → 2.0), 7(3D 조명·안개·그림자로), 8(벽 날짜), 9(UnrealBloomPass, 편지 장면은 문턱 0.98 로 과다 노출 방지)
