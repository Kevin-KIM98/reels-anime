# reels-anime — Claude Code 작업 규칙

영어 내레이션 + 한글 자막(번인) 코드 애니메이션 인스타그램 릴스를 아이디어부터 게시·성과 관리까지 자동으로 만드는 저장소다. 2026-11-01부터 여러 장르 채널: 시리즈 목록은 `config/series.json`(연재 Adam = night 레인 21:00, 단편 Pocket Shorts = noon 레인 12:30). **2026-11-27부터 하루 1편, 연재·단편을 하루씩 번갈아**(2026-11-28 연재부터, `config/series.json` 의 `rotation`, 오늘 차례는 `python3 tools/ig_lane.py today` — GitHub Actions 무료 실행 시간 절약). 전체 설계는 `docs/work-order.md`(작업지시서)에 있고, 이 파일은 매 세션 시작 때 지킬 요약이다. 둘이 다르면 작업지시서를 따른다.

## 세션 시작 시

1. `git pull`로 최신 상태를 받는다.
2. `config/channel.yaml`을 읽는다. `TODO`가 남아 있으면 제작을 시작하지 말고, 남은 항목을 영주에게 묻는다.
3. `data/posts.json`에서 '검수대기'·'승인' 상태 항목을 확인한다.
4. 요청받은 작업만 한다. 매일 예약 작업이면 작업지시서 4~8장 순서를 따른다.
5. **매일 제작 예약 작업(연재·단편)이면 가장 먼저 `python3 tools/ig_lane.py today` 를 실행해, 출력이 그 작업의 레인(연재 = night, 단편 = noon)이 아니면 아무것도 만들지 않고 알림 없이 끝낸다**(2026-11-27 영주 결정: 하루 1편 번갈아. 예약 작업 지시문의 '하루 2편'보다 이 규칙이 우선).

## 제작 순서 (작업지시서 4~8장)

1. **아이디어**: 연재(night 레인)는 시즌제로 간다. 단편(noon 레인)은 `docs/shorts/README.md` 규칙대로 `config/series.json` 에서 `status: active` 인 단편 시리즈 중 `anthology_order` 로 직전 단편의 다음 시리즈의 아이디어 목록 '예정' 가장 앞 편을 만든다(`episode.json` 에 `series`·`lesson`, 교훈+코미디 공식과 끝 2.4초 TODAY'S LESSON 카드, 2026-11-01). `docs/season-1.md`에서 상태 '예정'인 가장 앞 편을 만든다(다 끝나면 `docs/season-2.md`, 그다음 `docs/season-3.md`·`docs/season-4.md` 순, 승인된 시즌 문서만 쓴다)(유형·반전·떡밥 유지, 새 인물·동물이 필요하면 승인 없이 코드·시트를 자동 생성해 바로 쓰고 자동 게시, 2026-11-01 영주 결정). `ideas/inbox.md`에 영주 아이디어가 있으면 그 편 대본에 녹이거나 영주에게 끼워 넣을지 묻는다. 웹 검색(최근 7일)·`data/insights.csv`는 훅·연출 참고용. 브리프는 `episodes/<YYYYMMDD-slug>/brief.md`.
   - 제작 전에 `docs/improvements.md`의 '적용 중' 지침을 읽고 따른다(주간 리포트가 찾은 개선점, 2026-10-30 영주 결정).
2. **대본·자막**: `script.md`에 `## S01 | 장면명` 아래 `VO:`(영어, 12단어 이하) / `KO:`(한글 자막, 한 줄 16자·2줄 이하) 짝으로 쓴다. 맨 위 `LEAD: 0.4`는 첫 문장 앞 무음(그림만), 문장 뒤 `HOLD: 초`는 그 장면 끝 정지.
3. **음성**: kokoro-narration 스킬, 문장별 파일(`S01-1`…). `manifest.json` 길이로 `subtitles.json`.
4. **장면·렌더 — 3D 전환(2026-11-25 영주 결정)**: 코드 애니메이션은 `code-anime-reels` 스킬의 **3D(three.js) 방식**으로 만든다. 연재는 EP.20(2026-11-26 제작분)부터 3D: `characters/adam3d.js`·`mochi3d.js`(3D 시트 `characters/sheets3d/adam3d-sheet.png`)와 `lina3d.js`·`cedric3d.js`·`oren3d.js`(공통 뼈대 `base3d.js`, 시트 `characters/sheets3d/<이름>3d-sheet.png`) — 모두 2026-11-25 영주 승인 — 와 `noct3d.js`(2026-12-18 영주 승인, `setHood(false)` 로 후드 벗음)·`marla3d.js`(2026-12-18 영주 승인, `setFlask(false)` 로 플라스크 숨김)·`vesper3d.js`(2026-12-18 영주 승인, 시즌 4, `setMask(false)` 로 가면 벗음)·`wren3d.js`(2026-12-18 영주 승인, 시즌 3, `setLetter(true)` 로 봉투)·`bramble3d.js`(2026-12-18 영주 승인, 시즌 3, `setProp('can'|'tea'|'bell'|'mask')` 손 소품)·`pell3d.js`(2026-12-18 영주 승인, 시즌 4, `setPlay(true)` 로 바이올린 연주), 재의 합창단은 `world3d.js` 의 `W3.prop.ashMember`·`W3.prop.ashChoir`(2026-12-18 영주 승인, 시트 `characters/sheets3d/choir3d-sheet.png`) 를 쓰고, **배경·장소·소품은 `characters/world3d.js`(`W3.stage`·`W3.place.room/academy/classroom/library/village/forest`·`W3.prop.*`, 미리보기 `characters/sheets3d/places.html?p=<장소>`, 모음 그림 `characters/sheets3d/places3d.png`)에서 불러 쓴다. 대본에 필요한 장소·소품이 world3d.js 에 없으면 장면을 만들기 전에 먼저 world3d.js 에 함수로 추가하고(SVG 판 world.js 의 색·느낌을 따름) places.html 스틸로 확인한 뒤 쓴다 — 장면 파일 안에 일회용 배경을 짓지 않는다(같은 장소가 편마다 같아 보이게, 2026-11-25 영주 요청).** 새 장면은 `episodes/_example3d/scenes/S01.html`을 복사해 시작한다(`vendor/three.min.js`·`three-bloom.js`, `window.seek(t)`만, 난수는 `rng(시드)`, 물리는 `fall` 닫힌 식, 립싱크는 `window.CTX.mouth`, 장면 맨 위에 `// BG: 장소이름` 주석(selfcheck 지침 4)). 스틸 미리보기·정식 렌더는 지금처럼 `render.py`(자막 호스트가 3D 장면도 그대로 겹침). **3D 시트가 승인되지 않은 캐릭터(단편 출연진 전부, 새 인물)는 3D 장면에 넣지 않는다** — 연재에서 그런 캐릭터가 꼭 나오는 편은 3D 모듈·시트(`characters/<이름>3d.js`, `base3d.js` 규약, `characters/sheets3d/cast.html` 방식)를 만들어 영주 승인을 받은 뒤 만든다(영주가 SVG 로 만들라고 하면 따른다). 단편(noon 레인)은 그 시리즈 출연진의 3D 시트가 승인될 때까지 SVG. 3D 편은 렌더가 느리다(로컬 약 0.6초/프레임, GitHub Actions 30초 편 약 25분 — 2026-11-25 render.yml 시험, ig-post 60분 한도 안): 그림자 내는 조명은 해 1개 + 타격 1개까지. 아래는 SVG 방식(예전 편·SVG 편)의 규칙이다.
   - SVG 방식: `characters/` 코드만 불러 쓴다(셀 셰이딩 `shade` 기본 켜짐 2026-10-30, 캐릭터 v2 2026-10-31 영주 승인: Adam 표정 10·동작 13, 팔굽혀펴기는 `pose: "pushup"` 옆모습). 배경·빛·글자는 `world.js` v2 도우미(`defs2`·`field2`·`room2`·`glow`·`textGlow`·`vignette`, improvements 7번)를 쓰고, 장면 마지막은 `W.stage(W.bloom(...))`로 후광 블룸을 씌운다(improvements 9번, 2026-11-07)를 쓴다. 장면은 `window.seek(t)`만 내보내고 시계·난수·CSS 자동 애니메이션 금지. 자막은 `pipeline/subtitle_layer.js`가 그린다. 편마다 `episodes/<id>/episode.json`(`{"season": S, "number": N, "title": "영어 제목", "next": "다음 편 영어 제목"}`)을 두면 처음 2.6초 동안 `SEASON S · EP.N` + 영어 제목 띠가 훅 위에 겹치고(2화부터, 2026-10-30 영주 승인, 한글 제목 없음), `next`가 있으면 끝 1초에 `NEXT · EP.N+1` 예고 띠가 뜬다(마지막 문장에 `HOLD: 1.0`). 1080×1920, 30fps, H.264+AAC, -14 LUFS, `-preset veryfast`. 커버는 `render.py`가 시리즈 커버(맨 위 시즌 줄 + `EP.N` + 제목 + 테두리(연재 노랑·단편은 시리즈별 색 `cover_color`, 2026-11-01), `pipeline/cover.py`)로 만들고 게시 때 `cover_url`로 올라가며, 캡션 첫 줄 `EP.N · 제목`은 게시 도구가 붙인다(2026-11-01 영주 승인, 6화부터). 커버에서 제목이 얼굴을 가리면 `episode.json`에 `cover_at`.
5. **자체 점검** (2026-10-31 영주 결정: 승인 절차 없이 자동 게시, 이 점검이 유일한 관문): `pipeline/qa.py` → `pipeline/selfcheck.py`(자동 항목 통과 필수, WARN 은 고치거나 이유 기록) → `frames/selfcheck-grid.png`를 직접 열어 작업지시서 7장 **자체 점검 체크리스트**(잘림·안전 영역·띠 겹침·캐릭터 시트 일치·그림 깨짐·동작이 읽히는지·립싱크·반전 크기·자막 맞춤법·14일 중복)를 항목별로 `qa.json` manual 에 기록. 미리보기 단계 수정은 제한 없음, 최종 렌더 후 재렌더는 1회, 또 실패하면 게시하지 않고 보고.
6. **자동 승인·보고** (2026-10-31 영주 결정: 모든 영상 승인 절차 없음): 5번 자체 점검을 모두 통과하면 사람 승인을 기다리지 않고 대장 상태를 '승인'(`approved_by: auto-qa`, `approved_at` KST)으로 바꾸고 main에 반영한다. 영주에게는 `final.mp4`, `cover.jpg`, 캡션(영어 훅 1줄 — **상황 + 웃긴 결과(펀치라인)까지 한 줄, 결과를 숨기는 예고형 금지**(2026-12-31 영주 요청, 근거 `docs/reports/viral-analysis-20261231.md`) — + 한국어 1줄 + 질문 1줄 + **저장 유도 1줄** + 해시태그 5개 이하 — 저장 유도 줄은 2026-12-27 영주 결정으로 12-28 편부터 2주 시험: 연재 `📌 저장해 두고 다음 화에서 이어 보자`, 단편 `📌 오늘의 교훈, 저장해 두고 다시 꺼내 봐`, 질문 줄 바로 다음·해시태그 앞, data/posts.json caption 에도 같은 줄, selfcheck 가 없으면 WARN). 게시 도구가 본문 끝에 이어 보기 줄(연재 `⏮ 지난 화 S2 EP.4 · 제목`, 단편 `⏮ 지난 편 Cozy Critters No.12 · 제목` + ` — 프로필에서 이어 보기`)을 자동으로 붙인다(2026-12-27 영주 요청 시험, `tools/ig_config.json` caption_prev_line, caption.txt 에 쓰지 않음), 자체 점검 요약, 발음 확인 단어를 보고만 한다.
7. **게시**: 매일 12:30(noon 레인)·21:00(night 레인) KST `ig-post.yml`이 그 레인의 '승인' 중 가장 오래된 1편을(`tools/ig_lane.py`, 고정 해시태그는 시리즈별) instagram-graph-publish 스킬 방식으로 게시한다. GitHub 예약 실행이 빠질 때를 대비해 예약 작업 'reels-anime 게시 보조 점검'(noon 12:33·13:33, night 21:03·22:03 — 2026-12-27 영주 요청으로 당김)이 미게시면 `ig-post.yml`을 id 없이 실행한다(레인당 슬롯 1편: 실행 시각이 아니라 레인 슬롯 기준으로 판단해 늦게 도착한 예약도 맞는 레인을 게시, 슬롯 뒤 12시간까지 `tools/ig_lane.py due`, 2026-11-03). 영주가 게시 전에 멈추라고 하면 그 편을 '보류'로 바꾼다.

## 반드시 지킬 것

- 자체 점검(qa.py + selfcheck.py + 격자 육안 체크리스트)을 통과하지 못한 편은 게시하지 않는다(최종 렌더 후 1회 재렌더, 또 실패하면 멈추고 보고). 통과한 편은 사람 승인 없이 게시한다. 게시물 삭제·수정은 영주의 지시가 있을 때만.
- 영주가 요청하기 전에는 다시 만들지 않는다(자동 검수 실패 시 1회 재렌더만 예외). 결과만 보고하고 결정을 기다린다.
- 주간 리포트(일요일) 때 `python3 tools/slim_posted.py --apply` 로 게시 14일 지난 편의 음성 mp3·커버 jpg 를 저장소 현재 파일에서 빼고 리포트 커밋에 함께 넣는다(2026-12-18 영주 결정, 기록에는 남아 되살릴 수 있음).
- 주간 리포트(일요일)는 성과 분석에 더해 지난주 편을 렌더해 프레임·대본을 보는 제작 품질 분석을 하고, 자동 반영 범위의 개선점을 `docs/improvements.md`에 추가한다(2026-10-30 영주 요청). 범위 밖은 제안만.
- 하루 1편: 그날 차례인 레인만 제작·게시(2026-11-27 영주 결정, 이전 2026-11-01 하루 2편에서 변경). 제작 예약 작업은 `ig_lane.py today` 가 자기 레인이 아니면 아무것도 하지 않는다. 장면마다 버전 하나. 변형을 여러 개 만들지 않는다. 승인되지 않은 시리즈(`status: draft`)는 만들지 않는다.
- 수정은 요청받은 장면 번호만. 캐릭터·팔레트·자막 스타일 변경은 영주 확인 후.
- 토큰·시크릿은 채팅·저장소 파일에 쓰지 않는다. `tools/.ig_env`(gitignore)와 GitHub Secrets에만 둔다.
- AI 이미지·영상 생성 도구, 비공식 인스타 라이브러리·브라우저 자동 게시, 댓글 자동 답글 금지.
- 기존 캐릭터·브랜드·실존 인물을 닮게 그리지 않는다. 저작권 있는 음악·가사 사용 금지.
- 확인하지 않은 사건·통계를 사실처럼 쓰지 않는다.

## 커밋

- 에피소드 하나 = 커밋 하나 이상, 메시지는 `episode <id>: <단계>` 형식.
- **저장소 용량(2026-12-18 영주 결정)**: 문장 음성은 `subtitles.py build` 가 자동으로 모노 24kHz 64kbps 로 다시 저장한다(편당 약 0.5MB → 0.2MB, 자막 시간 그대로). 커버는 `cover.py` 가 JPEG 품질 84(약 30% 작게)로 만든다. 시트·장소 모음 그림(png)은 다시 커밋할 때마다 기록에 약 1MB씩 쌓이니, `characters/sheets3d/places3d.png` 는 새 **장소**를 넣을 때만 다시 만들고(소품만 추가한 편은 `places.html` 스틸로 확인만, 커밋 안 함), 새로 만드는 시트 그림은 가로 1600px 이하로 저장한다.
- 영상(`final.mp4`)은 저장소에 커밋하지 않는다(`.gitignore`, 2026-10-30 영주 결정). 제작 세션은 검수용으로만 렌더하고, 게시 날 `ig-post.yml`이 장면 코드·음성으로 다시 렌더·자동 검수 → 임시 브랜치 `ig-stage`(Cloudflare 미리보기 `ig-stage.reels-anime.pages.dev`)로 공개 → 게시 → 브랜치 삭제. main 기록에 영상이 남지 않는다. 확인용 렌더는 `render.yml`(Actions 아티팩트 1일 — 저장 공간 절약, 2026-11-27 영주 결정: 게시 후 보관하지 않음).
