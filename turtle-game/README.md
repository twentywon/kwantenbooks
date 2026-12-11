# 거북이 키우기

three.js로 만든 3D 거북이 키우기 게임입니다. 방에서 거북이를 돌보고, 마을을 산책하며 텃밭·빵집·꽃집·연못·놀이터·정자나무·페더스의 집에 들르고, 경주와 말 훈련을 할 수 있습니다.

## 파일

- `index.html`, `game.js`, `plants.js`, `village.js`, `assets/` — 게임 본체. Claude 아티팩트로 게시되는 파일 그대로입니다.
- `build/` — 블렌더(bpy)로 자산을 만드는 스크립트. `turtle_room.py`는 거북이 방을 모델링하고 구워 `room_*` 그림과 방 모델을 내고, `glbmerge.py`는 그 방 모델을 `assets/scene-glb.b64.txt`(거북이·먹이·장식이 든 파일)에 합칩니다. `plants_build.py`, `tiles_build.py`는 나무·덤불과 바닥 무늬를 만듭니다.
- 시작할 때 받는 `assets/scene-glb.b64.txt`는 Draco로 압축되어 있습니다. `turtle_room.py`로 방을 새로 구웠다면 `glbmerge.py`로 합친 뒤 `node build/draco.js` 로 다시 압축하고(`npm i gltf-pipeline@4` 필요), `env-hdr.b64.txt`는 `python3 build/hdrrle.py` 로 무손실 압축합니다.
- `cutscene-src/` — 장소 컷신 부분의 원본. 고친 뒤 `python3 cutbuild.py`를 실행하면 `game.js`의 컷신 구간에 다시 들어갑니다.
- `tools/` — Playwright 검사 스크립트(`lab.js WxH 스크립트.js [저장.json]`는 게임 안에서 코드를 실행해 보는 틀). 저장소 루트를 `python3 -m http.server 8765`로 띄우고, three.js r147 패키지를 `lib/r147/package/`에 풀어 둔 상태에서 실행합니다.

## 참고

- three.js r147은 jsDelivr에서 불러옵니다.
- 저장, 음성 인식 등 일부 기능은 Claude 아티팩트 환경에서 동작하도록 만들어졌습니다.
- 녹음된 효과음의 출처는 `assets/sfx-credits.md`에 있습니다.
