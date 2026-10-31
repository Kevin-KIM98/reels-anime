---
name: code-anime-reels
description: 코드(SVG·HTML)로만 그리는 세로 숏폼 애니메이션(인스타 릴스·쇼츠) 채널을 아이디어→대본·자막→무료 TTS 음성→장면 코드→렌더→자동 검수→자동 게시→성과 분석→개선 반영까지 매일 자동으로 돌리는 제작 방식. 새 장르(무협·SF·로맨스·일상 등)의 애니메이션 채널을 시작하거나, 시즌·에피소드 계획, 캐릭터 코드와 캐릭터 시트, window.seek(t) 장면 코드, 영어 내레이션 + 한글 번인 자막, 1080×1920 렌더·QA 파이프라인, GitHub Actions 예약 게시, 주간 리포트 개선 루프가 필요할 때 쓴다. "애니메이션 릴스 만들어줘", "캐릭터 시트", "에피소드/시즌 기획", "장면 코드", "코드 애니", "쇼츠 자동화", "reels-anime 같은 채널 하나 더"처럼 말하면 장르·플랫폼이 달라도 이 스킬을 먼저 연다.
---

# 코드 애니메이션 숏폼 제작 (code-anime-reels)

`Kevin-KIM98/reels-anime`(판타지 회귀물 @pocket.fantasy, 2026-10 가동)에서 실제로 돌린 방식이다. 그림은 전부 코드(SVG), 음성은 무료 Kokoro, 게시는 인스타 Graph API + GitHub Actions. 사람이 하는 일은 채널 설정·캐릭터 시트 승인·시즌 계획 승인뿐이고, 매일 1편은 예약 작업이 만든다. 장르를 바꿔도 바뀌는 것은 **채널 설정·팔레트·캐릭터·시즌 문서·장르 소품**뿐이며, 파이프라인·규칙·검수·개선 루프는 그대로 쓴다.

## 언제 무엇을 읽나

| 하려는 일 | 읽을 것 |
| --- | --- |
| 새 장르·새 채널 시작 (저장소 구조, 설정, 음성·폰트·인스타 연결) | `references/setup-new-channel.md` + `scripts/new_channel.py` |
| 시즌 문서·에피소드 계획 | `references/setup-new-channel.md` 4장 + `references/templates/season.md` |
| 캐릭터 코드·캐릭터 시트·승인(계약) | `references/characters.md` |
| **그림을 실제로 그리는 기준** — 캐릭터 v2(선·눈·손·관절·셀 셰이딩), 배경·빛·질감(world.js v2), 한 프레임의 층·자리·샷 크기, 시트·프로필·커버, 깨짐 점검표, 새 장르 적용 순서 | `references/visual-style.md` + `scripts/pose_grid.js` |
| 대본(영어 VO + 한글 KO), 음성, 자막 시간표 | `references/script-and-subtitles.md` |
| 장면 코드(seek(t)), 연출, 구도, 반전 | `references/scene-authoring.md` |
| 렌더·자동 검수·대표 프레임 확인·개선 지침·주간 리포트 | `references/qa-and-improvements.md` + `scripts/analyze_episode.py` |

`assets/`에는 그대로 복사해 쓰는 파일이 있다: `pipeline/`(render.py, qa.py, subtitles.py, subtitle_layer.js, host.html, frames.js, snapshot.js, scene.css), `characters/world.js`(배경·연출 도우미 v1+v2), `characters/adam.example.js`(메인 캐릭터 v2 예시)·`lina.example.js`(조연, 외곽선 필터 방식)·`mochi.example.js`(펫, onHat)와 시트·프로필 예시, `workflows/`(render.yml, ig-post.yml, insights.yml, render-setup 액션), `tools/`(ig_publish.py, ig_insights.py, ig_config.json). 음성은 `kokoro-narration` 스킬, 인스타 연결은 `instagram-graph-publish` 스킬을 그대로 쓴다.

## 전체 흐름 (매일 1편)

```
시즌 문서에서 '예정'인 가장 앞 편 → brief.md → script.md(VO/KO) → Kokoro 문장별 mp3
→ subtitles.py build(음성 길이 = 자막 시간) → scenes/S01.html…(seek(t)) → render.py(30fps 캡처 + 오디오)
→ qa.py(해상도·음량·자막·빈 프레임) + 대표 프레임 육안 확인 → 대장 '승인' → 21:00 ig-post.yml 렌더·게시
→ insights.yml 성과 수집 → 일요일 주간 리포트 → docs/improvements.md 지침 → 다음 화부터 반영
```

## 꼭 지키는 원칙 (왜 그런지와 함께)

- **같은 t는 항상 같은 화면.** 장면은 `window.seek(t)` 하나만 내보내고 시계·난수·CSS 애니메이션을 쓰지 않는다. 렌더러가 1/30초씩 t를 옮겨 캡처하므로, 결정적이지 않으면 게시 날 재렌더 결과가 검수한 영상과 달라진다.
- **문장 단위 음성 = 자막 시간.** VO 한 문장에 mp3 하나를 만들고 그 길이를 그대로 자막 시간으로 쓴다. 음성 인식 없이 타이밍이 정확하다.
- **캐릭터는 한 모듈에만.** `characters/<name>.js`의 `svg(opts)`는 opts만으로 결정되는 순수 함수. 새 캐릭터는 시트 PNG를 만들어 사람이 승인한 뒤에만 등장시킨다(한 번 나온 디자인은 모든 편에 영향).
- **그림체는 v2 기준으로 그린다**(2026-10-31): 바깥 외곽선 ≈10·안쪽 선 5, 눈동자 색 + 하이라이트 2개의 큰 눈, 벙어리장갑 손, 팔꿈치·무릎 관절, 셀 셰이딩 한 단계(`shade` 기본 켜짐), 배경은 `W.defs2()` + 겹이 있는 장소 함수 + `W.glow`·`W.textGlow`·`W.vignette`. 수치·코드는 `references/visual-style.md`. 그림은 전부 코드(SVG)이고 AI 이미지·영상 생성 도구는 쓰지 않는다(2026-10-30 결정).
- **안전 영역.** 위 8%(y<154)·아래 20%(y>1536)·오른쪽 15%(x>918)에는 얼굴·글자를 두지 않는다. 자막 띠는 y 1180~1380. 플랫폼 UI가 가리는 자리다.
- **하루 1편, 장면당 버전 하나.** 변형을 여러 개 만들지 않는다. 자동 검수 실패 시 1회만 재렌더, 또 실패하면 멈추고 보고.
- **영상 파일은 저장소에 두지 않는다.** 게시 날 Actions가 같은 코드·음성으로 재렌더해 임시 브랜치(`ig-stage`)로만 공개하고 지운다. 검수용 렌더는 로컬 또는 `render.yml` 아티팩트.
- **금지**: AI 이미지·영상 생성, 비공식 인스타 자동화, 댓글 자동 답글, 기존 작품·실존 인물 닮게 그리기, 저작권 음악, 확인 안 된 사실, 토큰·시크릿을 파일·채팅에 쓰기.

## 새 장르에 맞출 때 바꾸는 것

1. `config/channel.yaml`: 계정, 대상, 주제 범위, 메인 캐릭터(이름·성격 한 줄·색 2~3개), 그림체, 목소리(`voice_id`·`speed`), 고정 해시태그 3개.
2. `characters/world.js`의 팔레트 `P`와 장르 소품(판타지의 마법진·마왕 실루엣 → 무협의 검기·객잔, SF의 콘솔·우주선 등). 도우미(`seg/easeOut/camera/text/stars/burst/flash`)는 그대로.
3. 메인 캐릭터 모듈 + 시트 → 승인(`visual-style.md` 8장 순서: 팔레트 → `lina.example.js`를 복사해 외곽선 필터 방식으로 → `scripts/pose_grid.js` 격자 점검 → 시트). `world.js`는 `root.Adam || root.MainCharacter`에서 외곽선 색을 읽으므로 새 캐릭터는 `root.MainCharacter`로도 내보낸다.
4. `docs/season-1.md`: 시즌 로그라인, 시나리오 유형 표(장르에 맞게 6개), 등장인물 표(시트 상태), 30편 표(제목·유형·로그라인·반전·떡밥). 같은 유형을 이틀 연속 두지 않는다.
5. `CLAUDE.md`(템플릿에서), `docs/improvements.md`(기본 지침 6개는 장르와 무관하게 시작값으로 둔다).

## 산출물 형식

- 에피소드 폴더 `episodes/<YYYYMMDD-slug>/`: `brief.md`, `script.md`, `episode.json`, `audio/`(문장별 mp3 + manifest.json + vo.json), `subtitles.json`, `scenes/S01.html…`, `qa.json`, `out/cover.jpg` (`out/final.mp4`는 gitignore).
- 대장 `data/posts.json` 항목: `id, title, status(제작중→검수대기→승인→발행완료/보류), created_at, qa_passed_at, approved_at, approved_by, caption, hashtags, files, kind, url, media_id, posted_at`.
- 보고: 시즌·화·제목·유형, 적용한 개선 지침 번호, final.mp4·cover.jpg, 캡션(영어 훅 1줄 + 한국어 1줄 + 질문 1줄 + 태그 ≤5), 검수 요약, 발음 확인 단어, 다음 편 예고.

## 커밋

에피소드 하나 = 커밋 하나 이상, 메시지 `episode <id>: <단계>`. 작업은 `reel/<id>` 브랜치에서 하고 통과하면 main에 병합한다(예약 작업 기준). 영상·frames·tools/.ig_env는 커밋하지 않는다.
