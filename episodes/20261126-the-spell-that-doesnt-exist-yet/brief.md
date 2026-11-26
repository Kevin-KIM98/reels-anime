# The Spell That Doesn't Exist Yet — 브리프 (시즌 1 · 20화 · M 미스터리) — 3D 첫 편

- 방식: **3D(three.js)** — 2026-11-25 영주 결정, 연재 EP.20부터. 캐릭터 adam3d·mochi3d(3D 승인), 무대 characters/world3d.js.
- 시즌 문서: docs/season-1.md 20번. 로그라인: 도서관 고서에 Adam이 만든 마법진이 그려져 있다. 반전·떡밥: 저자 이름 'A.', 날짜는 10년 뒤.
- 흐름: 훅(20일 차 도서관, 왜 한 권만 빛나지?) → 먼지투성이 고서를 꺼냄(따뜻함) → 마법진 페이지, 얼어붙음 → 기억 속 공간: 자기가 만든 마법진 → 누가 썼지? 마지막 장(장 넘기다 멈춤, 정지 0.5초) → 반전: 서명 "— A." + "Spring of 1372" + 화면 글자 TEN YEARS FROM NOW(오른쪽 면 화면 폭 약 60%, HOLD 0.4) → 미래를 아는 누군가가 또 → 벽 3,631 DAYS "누군가도 세고 있다"(떡밥: 시즌 2 '세 번째 회귀자' 쪽으로)
- 벽 카운트다운: 3,651 − 20 = 3,631(지침 8, W3.place.room 의 벽 날짜 = 1화 양식)
- world3d 장소·소품: library(dusk·어두운 밤 두 가지 조명), memory(새로 추가), room(벽 날짜), prop.book·openBook(쪽별 텍스처 추가)·flipPage(새로)·W3.texPage(새로: 글줄·마법진·서명 쪽). 장면 파일 안에 일회용 배경 없음. places3d.png 갱신.
- 새 공용: W3.stage lift 옵션(피사체를 화면 위로 올려 자막 띠 피하기), wallDays/칠판 글꼴 로드 뒤 다시 그리기.
- BG 순서: library → library-shelf → library-tome → memory → library-tome → library-sign → library-dark → room (같은 BG 3연속 없음)
- 커버: cover_preview 1.5·20.8·23.8 비교 → 20.8 은 제목이 서명 페이지 글자와 겹쳐 제외, cover_at 23.8(Adam 얼굴 제목 아래, 고서를 안은 모습)
- 지침: 1, 2(66단어), 3, 4, 5, 7(3D 조명·안개·그림자), 8, 9(UnrealBloomPass)
- 결정성: 같은 t(6.5초) 두 번 렌더 → 픽셀 동일
- ideas/inbox.md: 비어 있음
