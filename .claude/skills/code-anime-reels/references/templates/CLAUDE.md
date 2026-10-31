# <채널 이름> — Claude Code 작업 규칙

영어 내레이션 + 한글 자막(번인) 코드 애니메이션 릴스를 아이디어부터 게시·성과 관리까지 자동으로 만드는 저장소다. 제작 방식은 `code-anime-reels` 스킬을 따른다. 이 파일은 매 세션 시작 때 지킬 요약이다.

## 세션 시작 시

1. `git pull`로 최신 상태를 받는다.
2. `config/channel.yaml`을 읽는다. `TODO`가 남아 있으면 제작을 시작하지 말고 사용자에게 묻는다.
3. `data/posts.json`에서 '검수대기'·'승인' 상태 항목을 확인한다.
4. 요청받은 작업만 한다.

## 제작 순서

1. **아이디어**: `docs/season-1.md`에서 상태 '예정'인 가장 앞 편(승인된 시즌 문서만). `ideas/inbox.md`의 사용자 아이디어는 우선. 제작 전에 `docs/improvements.md` '적용 중'을 읽고 따른다. 브리프는 `episodes/<YYYYMMDD-slug>/brief.md`.
2. **대본·자막**: `script.md` — 맨 위 `LEAD: 0.4`, `## S01 | 장면명` 아래 `VO:`(영어 12단어 이하) / `KO:`(한글 한 줄 16자·2줄 이하) 짝, 반전 직전 `HOLD: 0.5`, 마지막 `HOLD: 1.0`.
3. **음성**: kokoro-narration 스킬, 문장별 파일(`S01-1`…). `subtitles.py build`로 `subtitles.json`.
4. **장면·렌더**: `characters/` 코드만 사용(캐릭터 v2 기준: 외곽선 바깥 굵게·안쪽 가늘게, 셀 셰이딩 `shade` 기본 켜짐). 배경·빛·글자는 `world.js` v2 도우미(`defs2`·장소 함수·`glow`·`textGlow`·`vignette`)로, 새 소품은 장면에 복붙하지 않고 `world.js` 함수로. `window.seek(t)`만 내보내고 시계·난수·CSS 애니메이션 금지. 자막은 `pipeline/subtitle_layer.js`가 그린다. `episode.json` `{"season","number","title","next"}`. 1080×1920, 30fps, H.264+AAC, -14 LUFS.
5. **검수**: `pipeline/qa.py` + 대표 프레임 직접 확인. 실패 시 1회만 재렌더, 또 실패하면 멈추고 보고.
6. **승인·게시**: <수동 승인("올려") 또는 자동 승인(auto-qa) 중 채널 규칙>. `ig-post.yml`이 정해진 시각에 '승인' 중 가장 오래된 1편을 게시.

## 반드시 지킬 것

- 자동 검수를 통과하지 못한 편은 게시하지 않는다. 게시물 삭제·수정은 사용자 지시가 있을 때만.
- 사용자가 요청하기 전에는 다시 만들지 않는다. 하루 1편, 장면마다 버전 하나.
- 수정은 요청받은 장면 번호만. 캐릭터·팔레트·자막 스타일 변경은 사용자 확인 후.
- 토큰·시크릿은 `tools/.ig_env`(gitignore)와 GitHub Secrets에만.
- AI 이미지·영상 생성, 비공식 인스타 자동화, 댓글 자동 답글, 기존 캐릭터·실존 인물 닮게 그리기, 저작권 음악, 확인 안 된 사실 금지.

## 커밋

에피소드 하나 = 커밋 하나 이상, 메시지 `episode <id>: <단계>`. `final.mp4`는 커밋하지 않는다.
