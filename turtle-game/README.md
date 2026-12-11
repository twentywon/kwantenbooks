# 거북이 키우기

three.js로 만든 3D 거북이 키우기 게임입니다. 방에서 거북이를 돌보고, 마을을 산책하며 텃밭·빵집·꽃집·연못·놀이터·정자나무·페더스의 집에 들르고, 경주와 말 훈련을 할 수 있습니다.

## 성장 단계

새로 시작하면 핑크·초록·하늘 알 가운데 하나를 고릅니다. 알은 수조 옆 난로로 온도(26~30°C)를, 난로 위 냄비에 끓인 물로 습도(80% 이상)를 맞춰 줘야 자랍니다. 장작은 마당의 장작 패기 미니게임으로, 물은 펌프 물 긷기 미니게임으로 얻습니다.

1. 알 — 조건이 맞는 시간이 4분 쌓이면 깨어납니다.
2. 아기 거북이 — 배에 노란 영양 주머니(난황)가 있고 수조 안에서만 지냅니다. 온도·습도를 지키고 배불리 먹이면 자랍니다.
3. 어린 거북이 — 수조 밖 방에서 지내며 지금까지의 돌보기를 모두 할 수 있지만, 걸음이 느려 산책은 다녀오는 길 55m 안쪽만 갈 수 있습니다.
4. 어른 거북이 — 이전과 똑같습니다. 성장 단계가 생기기 전의 저장은 어른 거북이로 이어집니다.

성장 부분의 코드는 `game.js`의 `/* ============ growing up` 구간에 있습니다.

## 파일

- `index.html`, `game.js`, `plants.js`, `village.js`, `assets/` — 게임 본체. Claude 아티팩트로 게시되는 파일 그대로입니다.
- `android/` — 휴대폰 앱(안드로이드). 위의 게임 파일을 그대로 담아 전체 화면 웹뷰로 보여 주는 앱입니다. three.js r147과 Jua 글꼴은 `android/vendor/`에 넣어 두고 앱이 네트워크 대신 건네주므로 인터넷 없이도 실행됩니다. `android/`에서 `ANDROID_HOME=/opt/android-sdk gradle assembleRelease`로 빌드합니다(`local.properties`에 `sdk.dir`). `TURTLE_KEYSTORE`/`TURTLE_KEYSTORE_PASS`가 없으면 디버그 키로 서명합니다.
- `dist/turtle-game.apk` — 빌드해 둔 안드로이드 앱. 휴대폰에서 내려받아 설치합니다(출처를 알 수 없는 앱 설치 허용 필요). 서명 키가 다른 판으로 덮어 설치할 수 없을 때는 저장 코드를 적어 둔 뒤 지우고 다시 설치합니다.
- `build/` — 블렌더(bpy)로 자산을 만드는 스크립트. `turtle_room.py`는 거북이 방을 모델링하고 구워 `room_*` 그림과 방 모델을 내고, `glbmerge.py`는 그 방 모델을 `assets/scene-glb.b64.txt`(거북이·먹이·장식이 든 파일)에 합칩니다. `plants_build.py`, `tiles_build.py`는 나무·덤불과 바닥 무늬를 만듭니다.
- 시작할 때 받는 `assets/scene-glb.b64.txt`는 Draco로 압축되어 있습니다. `turtle_room.py`로 방을 새로 구웠다면 `glbmerge.py`로 합친 뒤 `node build/draco.js` 로 다시 압축하고(`npm i gltf-pipeline@4` 필요), `env-hdr.b64.txt`는 `python3 build/hdrrle.py` 로 무손실 압축합니다.
- `cutscene-src/` — 장소 컷신 부분의 원본. 고친 뒤 `python3 cutbuild.py`를 실행하면 `game.js`의 컷신 구간에 다시 들어갑니다.
- `tools/` — Playwright 검사 스크립트(`lab.js WxH 스크립트.js [저장.json]`는 게임 안에서 코드를 실행해 보는 틀). 저장소 루트를 `python3 -m http.server 8765`로 띄우고, three.js r147 패키지를 `lib/r147/package/`에 풀어 둔 상태에서 실행합니다.

## 참고

- three.js r147은 jsDelivr에서 불러옵니다.
- 저장, 음성 인식 등 일부 기능은 Claude 아티팩트 환경에서 동작하도록 만들어졌습니다.
- 녹음된 효과음의 출처는 `assets/sfx-credits.md`에 있습니다.
