# 개인 학습 브랜치 (study)

이 브랜치는 원본 코스를 포크해 집과 회사 컴퓨터에서 이어서 공부하는 용도다. 원본 규칙은 `AGENTS.md`를 따른다.

## 동기화
- 세션을 시작하면 먼저 `git pull --rebase origin study`를 실행한다. 진도는 다른 컴퓨터에서 바뀌었을 수 있다.
- 레슨 기록(learn Step 4)을 남기거나 lesson screen 화면을 새로 쓰면 바로 커밋하고 push한다:
  `git add LEARNING.md .lesson-screen/screens && git commit -m "study: <lesson> 진도" && git push origin study`
- 원본 업데이트를 받을 때: `git fetch upstream && git merge upstream/main`

## 수업 방식 (/learn)
- 모든 설명은 한국어로 한다.
- 강의 내용(설명, 표, 예시, 코드, 그림)은 터미널이 아니라 lesson screen에 올린다. 터미널에는 화면에 무엇을 올렸는지 한두 줄만 쓴다.
- lesson screen은 Orca가 있으면 현재 워크트리 오른쪽 Orca 브라우저 탭(`orca tab create --url <url> --worktree path:<repo> --split right`)에 띄우고, 실제로 보이는지 `orca snapshot`으로 확인한다. Orca가 없으면 `start --open`으로 기본 브라우저에 연다.
- 새 화면은 `.lesson-screen/screens/`에 다음 번호로 쓴다. 이전 화면은 git에 있으니 다른 컴퓨터에서도 Prev로 볼 수 있다.
- 강의를 계속 진행한다. 답마다 꼬리 질문을 이어 붙이지 않는다. 질문은 섹션당 최대 하나, 퀴즈는 레슨 끝에서만 낸다. 학습자가 "다음"이라고 하면 다음 섹션 화면으로 넘어간다.
