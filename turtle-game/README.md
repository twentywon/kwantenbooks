# 거북이 키우기

three.js로 만든 3D 거북이 키우기 게임입니다. 방에서 거북이를 돌보고, 마을을 산책하며 텃밭·빵집·꽃집·연못·놀이터·정자나무·페더스의 집에 들르고, 경주와 말 훈련을 할 수 있습니다.

## 파일

- `index.html`, `game.js`, `village.js`, `assets/` — 게임 본체. Claude 아티팩트로 게시되는 파일 그대로입니다.
- `cutscene-src/` — 장소 컷신 부분의 원본. 고친 뒤 `python3 cutbuild.py`를 실행하면 `game.js`의 컷신 구간에 다시 들어갑니다.
- `tools/` — Playwright 검사 스크립트. `turtle-game/`을 `python3 -m http.server 8765`로 띄우고, three.js r147 패키지를 `lib/r147/package/`에 풀어 둔 상태에서 실행합니다.

## 참고

- three.js r147은 jsDelivr에서 불러옵니다.
- 저장, 음성 인식 등 일부 기능은 Claude 아티팩트 환경에서 동작하도록 만들어졌습니다.
