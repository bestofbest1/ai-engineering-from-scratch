# 개인 학습 브랜치 (study)

이 브랜치는 원본 코스를 포크해 집과 회사 컴퓨터에서 이어서 공부하는 용도다. 원본 규칙은 `AGENTS.md`를 따른다. 아래 규칙은 learn 스킬보다 우선한다.

## 세션 시작 순서 (/learn, "이어서", "다음 레슨" 등 공부 요청이면 항상)
1. `git pull --rebase origin study`. 진도는 다른 컴퓨터에서 바뀌었을 수 있다.
2. `python3 scripts/lesson.py next`. `RESUME` 줄이 나오면 그 레슨을 그 지점부터 이어서 가르친다. 복습 퀴즈(Step 1)는 건너뛰고, 이미 끝난 섹션은 다시 설명하지 않는다.
3. 묻지 말고 lesson screen을 바로 띄운다(learn 스킬의 "한 번 제안" 단계를 대신한다):
   - `node .claude/skills/lesson-screen/scripts/lesson-screen.mjs start` 로 서버를 켜고 출력의 `url`을 받는다.
   - Orca가 있으면(`command -v orca`) `orca tab list --worktree path:$(pwd)`로 "Lesson screen" 탭이 있는지 보고, 없으면 `orca tab create --url "<url>" --worktree path:$(pwd) --split right --focus`로 오른쪽에 연다.
   - `orca snapshot --compact --worktree path:$(pwd)`로 화면이 실제로 보이는지 확인한다. 확인하지 않고 "띄웠다"고 말하지 않는다.
   - Orca가 없으면 `start --open`으로 기본 브라우저에 연다.

## 수업 방식
- 모든 설명은 한국어로 한다.
- 강의 내용(설명, 표, 예시, 코드, 그림)은 터미널이 아니라 lesson screen에 올린다. 터미널에는 화면에 무엇을 올렸는지 한두 줄만 쓴다.
- lesson screen은 강의 사이트의 보조 교재다. 설명은 함축하지 말고 풀어서 쓴다: 무엇을 확인하려는지(질문) → 완전한 코드(조각 내지 않음, 주석으로 대응 관계 표시) → 실제 실행 결과 → 그래서 무엇을 알게 됐는지와 왜 중요한지, 순서로 단계(`h2.ls-step`)를 나눠 문장으로 설명한다. "9×9=81, 알겠지?"처럼 결론만 던지는 칩·한 줄 요약 화면은 금지. 코드는 세로로 쌓아 넓게 보여 주고(`ls-compare`는 한 열), 가능하면 라이브러리도 scratchpad venv에 설치해 실제로 돌려 비교한다. mermaid 노드 안 `<br/>`은 깨지니 쓰지 않는다. 레슨 원문은 라이브러리·클래스·데이터셋·약어(DSPy, selector, GSM8K, HotpotQA 등)를 예고 없이 꺼내는 일이 잦다. 화면을 쓰기 전에 그 섹션 원문을 훑어 이전 화면에서 설명하지 않은 이름을 모두 찾고, 화면 맨 위 "이 화면에 처음 나오는 이름" 표(이름 · 무엇인가 · 지금 알아야 하나)에 미리 적은 뒤, 본문에서 처음 쓸 때 무엇이고 왜 여기 나오는지를 먼저 설명하고 나서 코드로 들어간다. 원문 코드를 설명 없이 옮겨 붙이지 않는다.
- 화면 파일 이름은 사이트 레슨과 섹션 번호를 따른다: `<PP.LL>-<섹션번호><a,b,c>-<slug>.html` (예: `11.02-3a-concept.html`, 섹션 번호는 `lesson.py outline`의 번호, 퀴즈는 `q`). 첫 줄에 `<title>11.02 Few-Shot·CoT · 3 The Concept (1/3)</title>`을 넣는다. 이 제목이 화면 목록에 그대로 보인다.
- 질문·답·실습은 화면에서 한다. 객관식은 `ls-question` 버튼 + `data-submit` 제출 버튼, 주관식은 `textarea data-answer`, 코딩은 `data-play` 실습창(브라우저 Pyodide, 네트워크 안 됨, API 호출은 가짜 client로 바꿔서). 모든 화면 아래에 질문 상자가 자동으로 붙는다.
- 화면 이벤트를 받으려면 `scripts/screen-wait.sh`를 Bash `run_in_background`로 항상 하나 띄워 둔다. 끝나면(학습자가 보내기·제출함) 출력을 읽고, 답·채점·해설을 해당 화면 아래 `<div class="ls-answer">`로 덧붙이거나 다음 화면으로 올린 뒤, 감시를 다시 띄운다.
- 터미널은 진도, 설정, 화면 밖 이야기에만 쓴다.
- 강의를 계속 진행한다. 답마다 꼬리 질문을 붙이지 않는다. 질문은 섹션당 최대 하나, 퀴즈는 레슨 끝에서만. 학습자가 "다음"이라고 하면 다음 섹션 화면으로 넘어간다.

## 진도 저장과 동기화
- 섹션을 하나 끝낼 때마다 `LEARNING.md`의 `## 진행 중` 줄을 갱신한다. 형식은 정확히 `- NN/MM-slug | <어디까지 했고 다음은 무엇인지>` 한 줄이다. `lesson.py next`가 이 줄을 읽는다.
- 레슨을 다 끝내면 Progress log에 기록하고 `## 진행 중` 섹션의 줄을 지운다(제목만 남긴다).
- 진도를 바꾸거나 화면을 새로 쓰면 바로 커밋하고 push한다:
  `git add LEARNING.md && git add -f .lesson-screen/screens && git commit -m "study: <lesson> 진도" && git push origin study`
- 안전망: Stop hook(`.claude/settings.json` → `scripts/study-autopush.sh`)이 응답이 끝날 때마다 LEARNING.md와 화면 변경을 자동 커밋·push한다.
- 원본 업데이트를 받을 때: `git fetch upstream && git merge upstream/main`
