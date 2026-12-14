# My AI Engineering Path
<!-- Managed by the ai-engineering-from-scratch learning skills.
     Repo: https://github.com/rohitg00/ai-engineering-from-scratch -->

## Mission
AI 제품 만들기. 최종 목표: AI 에이전트를 직접 만들어 보기.
기업에 필요한 AI 애플리케이션을 만드는 게 목적이고, foundation model을 만들거나 fine-tuning할 계획은 없음 → 앱 개발 트랙(2026-09-26 선택).

## Placement
- Date: 2026-09-26 (2026-12-13 새 폴더로 옮김, 진도는 처음부터)
- Score: 4/10 (Math & Statistics 2/2, Classical ML 1/2, Deep Learning 0/2, NLP & Transformers 0/2, Applied AI 1/2)
- Entry point: Phase 11: LLM Engineering (Phase 7은 2026-12-13 Skip으로 변경, 07/01만 학습)
- Pace: ~2h/week

## Path
| Phase | Name | Status | Est. hours |
|-------|------|--------|------------|
| 0 | Setup & Tooling | Skip | -- |
| 1 | Math Foundations | Skip | -- |
| 2 | ML Fundamentals | Skip | -- |
| 3 | Deep Learning Core | Skip | -- |
| 4 | Computer Vision | Skip | -- |
| 5 | NLP — Foundations to Advanced | Skip | -- |
| 6 | Speech & Audio | Skip | -- |
| 7 | Transformers Deep Dive | Skip | -- |
| 8 | Generative AI | Skip | -- |
| 9 | Reinforcement Learning | Skip | -- |
| 10 | LLMs from Scratch | Skip | -- |
| 11 | LLM Engineering | Do | 19 |
| 12 | Multimodal AI | Skip | -- |
| 13 | Tools & Protocols | Do | 43 |
| 14 | Agent Engineering | Do | 55 |
| 15 | Autonomous Systems | Skip | -- |
| 16 | Multi-Agent & Swarms | Do | 28 |
| 17 | Infrastructure & Production | Review | 32 |
| 18 | Ethics, Safety & Alignment | Review | 31 |
| 19 | Capstone Projects | Skip | -- |
| | **Total** | | **222** |

## 레슨 순서
- 11/04-embeddings
- 11/06-rag
- 11/10-evaluation
- 11/12-guardrails
- 11/13-production-app
- phase 14

<!-- 2026-12-14 결정: 미션(AI 서비스 빨리 만들기)에 바로 쓰는 레슨을 먼저. 그다음 Phase 14 Agent Engineering.
     나머지 Phase 11(05, 11, 14, 15, 17)과 미룬 레슨 11/07 advanced RAG, 11/08 fine-tuning은 그 뒤 계획 순서대로 나온다.
     lesson.py next가 이 목록을 먼저 본다. 한 줄은 "- NN/MM-slug" 또는 "- phase NN". -->

## Progress log
| Date | Lesson | Quiz | Note |
|------|--------|------|------|
| 2026-09-27 | 07/01-why-transformers | 2/2 | N²은 바로 이해함. "GPU라서 병렬 이득"은 힌트 후 이해. 퀴즈 파일 없어 튜터 출제 |
| 2026-10-11 | 11/01-prompt-engineering | 5/5 | 웹앱(8787)에서 학습, 2026-12-13 옮겨 적음 |
| 2026-10-12 | 11/03-structured-outputs | 5/5 | 웹앱(8787)에서 학습, 2026-12-13 옮겨 적음 |
| 2026-10-13 | 11/09-function-calling | 5/5 | 웹앱(8787)에서 학습, 2026-12-13 옮겨 적음 |
| 2026-10-09 | 11/16-langgraph-state-machines | 4/5 | 웹앱(8787)에서 학습, 2026-12-13 옮겨 적음 |
| 2026-12-14 | 11/01-prompt-engineering | 3/3 | 터미널+lesson screen으로 다시 학습. LangChain을 wrapper로 본 이해가 맞았고, 회사별 클래스를 따로 써야 하는지(init_chat_model)를 궁금해함 |
| 2026-12-14 | 11/02-few-shot-cot | 2/3 | CoT가 왜 통하는지(풀이 token이 context가 됨)를 'token당 계산 증가'로 오해. ToT는 대략 이해, selector·DSPy 등 예고 없는 이름에 막힘 → 화면 방식 개편 |

## Review queue
- 11/02-few-shot-cot: CoT가 정답률을 올리는 기전(중간 풀이 token이 다음 token의 context가 됨, token당 계산은 그대로)
- 11/10, 11/11, 11/12, 11/13, 11/14: 웹앱에서 퀴즈를 2문항 이하만 풂(미완)

## 진행 중
- 11/04-embeddings | Problem 화면 11.04-2a 올림(복습 CoT 문제 포함). 다음은 Concept.
