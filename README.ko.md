<a id="top"></a>

<div align="center">

[English](README.md) | **한국어**

<img src="assets/cover.png" alt="Queue Visualizer: 데모 브로커의 상태 표시줄 항목과 겹쳐 놓은 패널" width="100%">

<h1><img src="assets/icon.png" alt="" width="40" align="center">&nbsp;Queue Visualizer: RabbitMQ &amp; SQS</h1>

<p><b>Orca에서 RabbitMQ와 Amazon SQS를 바로 관리하세요.</b><br>
실시간 상태 표시줄, 사이드바 관리 콘솔, DLQ 재처리, 에이전트용 MCP 서버.</p>

<p>
<img alt="version 1.3.0" src="https://img.shields.io/badge/version-1.3.0-8b5cff?style=flat-square">
<img alt="license MIT" src="https://img.shields.io/badge/license-MIT-22e1ff?style=flat-square">
<img alt="Orca 1.4.276 이상" src="https://img.shields.io/badge/Orca-%E2%89%A5%201.4.276-6d4bff?style=flat-square">
<img alt="MCP ready" src="https://img.shields.io/badge/MCP-ready-ff4fd8?style=flat-square">
<img alt="빌드 단계 없음" src="https://img.shields.io/badge/build%20step-none-4ade80?style=flat-square">
<img alt="테스트 183개 통과" src="https://img.shields.io/badge/tests-183%20passing-4ade80?style=flat-square">
</p>

<p>
<a href="#-빠른-시작">빠른 시작</a> ·
<a href="#-기능">기능</a> ·
<a href="#amazon-sqs">Amazon SQS</a> ·
<a href="#-스크린샷">스크린샷</a> ·
<a href="#%EF%B8%8F-설정">설정</a> ·
<a href="#-에이전트용-mcp-서버">MCP</a> ·
<a href="#-문제-해결">FAQ</a>
</p>

</div>

---

## 왜 필요한가

코드에 집중하는 동안 큐는 쌓이고, RabbitMQ Management UI는 잊어버린 브라우저 탭에 있습니다.
Queue Visualizer는 브로커를 지금 일하는 곳으로 가져옵니다. DLQ가 차면 노랗게 바뀌는 상태 표시줄 항목과,
큐를 살펴보고 테스트 메시지를 보내고 dead letter를 읽고 되돌리는 사이드바 콘솔을 Orca를 떠나지 않고 씁니다.
코딩 에이전트도 로컬 MCP 서버로 같은 화면을 보며, 쓰기는 직접 허용할 때까지 꺼져 있습니다.

## ✨ 기능

<table>
<tr>
<td width="33%" valign="top"><b>📟 실시간 상태 표시줄</b><br>모든 워크스페이스에서 메시지 수, 유입/처리 속도, dead letter를 보여주고 툴팁에 자세한 내용이 나옵니다. 클릭하면 패널이 열립니다.</td>
<td width="33%" valign="top"><b>🧭 관리 콘솔</b><br>Overview, Flow, Connections, Channels, Exchanges, Queues, Topology, Admin 탭. 정렬되는 표와 상세 화면.</td>
<td width="33%" valign="top"><b>✉️ Publish, Get, Purge</b><br>헤더·properties를 넣어 publish하고, JSON을 보기 좋게 정렬해 peek하고, 두 단계 확인으로 purge·삭제합니다.</td>
</tr>
<tr>
<td valign="top"><b>♻️ DLQ 재처리</b><br>DLQ의 원래 큐를 찾아 메시지를 되돌리고, <code>x-death</code> 헤더를 지울 수도 있습니다.</td>
<td valign="top"><b>📌 감시 큐와 알림</b><br>큐마다 임계값을 두고 고정합니다. Critical 레벨, 새 dead letter, consumer 0개를 데스크톱 알림으로 받습니다.</td>
<td valign="top"><b>📈 추세</b><br>5분 / 1시간 / 24시간 backlog와 속도 스파크라인. 재시작해도 유지됩니다.</td>
</tr>
<tr>
<td valign="top"><b>🕸️ 토폴로지와 DLX 체인</b><br>exchange에서 큐까지의 라우팅 트리와 DLQ로 끝나는 dead-letter 체인. 순환과 버려지는 메시지를 표시합니다.</td>
<td valign="top"><b>🔀 프로필과 .env 감지</b><br>로컬·스테이징·운영 브로커를 전환하거나, 포커스된 워크스페이스의 <code>.env</code>에서 <code>RABBITMQ_URL</code>을 가져옵니다.</td>
<td valign="top"><b>🤖 MCP 서버</b><br>overview, 큐 조회, peek, publish, redrive 도구 6개를 <code>127.0.0.1</code>에서만 제공합니다.</td>
</tr>
<tr>
<td valign="top"><b>🌊 Live flow</b><br>producer → exchange → 큐 → consumer를 움직이는 그림으로 보여줍니다. 메시지 속도, dead-letter 경로, 쌓인 양을 한눈에 봅니다.</td>
<td valign="top"><b>📡 Live tap</b><br>큐, exchange, flow edge를 지나가는 메시지를 소비하지 않고 들어오는 대로 봅니다.</td>
<td valign="top"><b>🐇 패널 하나</b><br>관리 콘솔과 live flow가 사이드바 패널 하나에 들어 있고, Orca 액티비티 바에는 토끼 버튼 하나만 생깁니다.</td>
</tr>
<tr>
<td valign="top" colspan="3"><b>🛡️ 읽기 전용 안전장치</b>: 스위치 하나로 모든 변경을 숨기고 거부합니다. 운영처럼 보이는 프로필은 읽기 전용으로 시작하고, 비밀번호는 Orca의 암호화된 secret 저장소에 둡니다.</td>
</tr>
</table>

## 🆕 새로운 기능

**1.3.0**
- **새 디자인**: 유리 패널, 은은한 브랜드 빛, 한 줄로 스크롤되는 탭, 하단 상태 줄 하나. Orca 다크·라이트 테마를 모두 지원합니다.
- **Overview**: 큰 대기 메시지 수, in/out/unacked/consumers 요약 줄, 추세 화살표가 붙은 깊이 막대, "empty in ~40 min" 같은 비는 시간 예측, 데이터 범위에 맞춘 처리량 차트.
- **큐 상세**: 깊이와 in/out 속도 차트(최고치 포함), 가져온 메시지의 페이로드 형태와 변화 감지, "Find in code".
- **Dead letter**: x-death로 본 실패 이유, 최근 dead letter, 원래 큐나 다른 큐로 redrive·이동, 내보낸 메시지 다시 보내기.
- **Exchange와 binding**: exchange 추가·삭제, binding 추가·해제. 지우는 동작은 한 번 더 확인하고, 읽기 전용 모드에서는 거부합니다.
- **Cluster 화면**: 노드, 메모리·디스크 경보, Erlang 프로세스, 큐 배치. MCP 도구 `rabbitmq_cluster`, `rabbitmq_dlq_summary` 추가.
- **Stream과 tap**: stream 큐를 offset부터 보기, 파일로 메시지 publish, Live tap의 firehose(패널 전용, 켜기 전에 확인).
- **Flow**: 큐가 많은 브로커는 이름 접두사로 묶고, 묶음은 직접 펼치고 접습니다. 긴 이름은 잘리지 않고 줄바꿈됩니다.

**1.2.0**
- **패널 하나, 아이콘 하나**: live flow가 RabbitMQ 패널의 **Flow** 탭으로 들어가서 액티비티 바 버튼이 두 개에서 토끼 하나로 줄었습니다. **RabbitMQ: Toggle live flow** 명령은 없어졌고 **RabbitMQ: Toggle panel**로 전부 엽니다.
- Flow 탭은 열려 있을 때만 폴링하고 움직이며, 다른 탭으로 가면 완전히 멈춥니다.
- 사이드바가 좁으면 탭 줄이 줄바꿈되어 모든 탭에 닿을 수 있습니다.

**1.1.0**
- **Live flow**: 속도, dead-letter edge, vhost 선택, Hide idle, Pause가 있는 브로커 애니메이션 그래프.
- **Live tap**: 큐, exchange, flow edge의 메시지를 실시간으로 보는 피드. 필터, 일시정지, JSON 내보내기.

## 📸 스크린샷

<table>
<tr>
<td width="50%"><img src="assets/screenshots/01-status-overview.png" alt="감시 큐, 추세, 상태 표시줄 항목이 있는 Overview"><p align="center"><sub><b>상태 표시줄과 Overview</b></sub></p></td>
<td width="50%"><img src="assets/screenshots/02-queues-detail.png" alt="Queues 표와 큐 상세"><p align="center"><sub><b>큐 목록과 큐 상세</b></sub></p></td>
</tr>
<tr>
<td><img src="assets/screenshots/03-publish-inspect.png" alt="Publish 폼과 가져온 JSON 메시지"><p align="center"><sub><b>메시지 보내기와 살펴보기</b></sub></p></td>
<td><img src="assets/screenshots/04-topology.png" alt="라우팅 트리와 dead-letter 체인"><p align="center"><sub><b>토폴로지와 dead-letter 체인</b></sub></p></td>
</tr>
<tr>
<td><img src="assets/screenshots/05-dlq-watchlist.png" alt="감시 큐, 알림, x-death로 확인한 메시지 실패 원인"><p align="center"><sub><b>DLQ 재처리, 감시 큐, 알림</b></sub></p></td>
<td><img src="assets/screenshots/06-mcp-agents.png" alt="MCP 도구와 에이전트 대화"><p align="center"><sub><b>에이전트용 MCP 도구</b></sub></p></td>
</tr>
<tr>
<td colspan="2"><img src="assets/screenshots/07-sqs.png" alt="FIFO와 지연 메시지가 표시된 SQS 개요와 DLQ 이동 작업"><p align="center"><sub><b>Amazon SQS 개요와 DLQ 재처리</b></sub></p></td>
</tr>
</table>

<sub>모든 스크린샷은 가상 데이터를 사용합니다.</sub>

## 🚀 빠른 시작

1. **설치**: Orca 플러그인 디렉터리에서 설치하거나 터미널에서:
   ```sh
   orca plugin install slg1119/orca-rabbitmq-visualizer
   ```
   Orca가 보여주는 권한을 확인하고 승인합니다.
2. **브로커가 없다면** 로컬에 띄웁니다:
   ```sh
   docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:4-management
   ```
3. **패널 열기**: 상태 표시줄의 RabbitMQ 항목을 클릭하거나 명령 팔레트에서 **RabbitMQ: Toggle panel**을 실행합니다(**RabbitMQ: Refresh now**는 즉시 폴링).
   기본값은 `http://localhost:15672`, 사용자 `guest`입니다.
4. **비밀번호 설정**: 패널의 **Connection** 섹션에서 넣습니다. Orca의 암호화된 secret 저장소에 보관되며, **Clear**를 누르면 기본 비밀번호 동작으로 돌아갑니다.
5. 다른 브로커는 **Settings → Plugins → Queue Visualizer**에서 바꾸거나 [브로커 프로필](#-브로커-프로필과-워크스페이스-env-감지)을 추가합니다.

> Orca **1.4.276** 이상 데스크톱 플러그인입니다. npm 설치도 빌드 단계도 없습니다.

## 🧭 패널 사용법

- **탭**: Overview, Flow, Connections, Channels, Exchanges, Queues, Topology, Admin. 표를 정렬하고 큐나 exchange를 선택하면 properties, 속도, consumers, bindings를 볼 수 있습니다. **Open Management UI**는 설정한 관리 URL로 연결됩니다.
- **Auto refresh**: Off, 2, 5, 10, 30, 60초(기본 5초)로 패널이 보이는 동안 현재 화면을 새로고침합니다. 상태 표시줄은 별도로 백그라운드 폴링을 계속합니다. 선택한 탭과 새로고침 간격은 패널을 다시 열어도 유지됩니다.
- **헤더**: 전체 레벨 배지, 새로고침, 브로커 프로필 선택, 클러스터·버전·호스트.
- **아이콘**: 모든 화면이 패널 하나에 들어 있어서 Orca 오른쪽 사이드바 액티비티 바에 버튼도 하나(직접 만든 토끼 아이콘)만 생깁니다. 상태 표시줄 항목은 사용자 지정 아이콘을 지원하지 않아서 Orca 기본 아이콘 세트(`layers`)를 씁니다.

<details>
<summary><b>관리 기능</b>: publish, get, 검색, 템플릿, purge, 삭제, 큐 추가, exchange·binding, 연결 닫기, redrive</summary>

<br>RabbitMQ Management 웹 콘솔처럼 패널에서 직접 큐를 조작할 수 있습니다.

- **큐 상세 → Publish message**: 기본 exchange(라우팅 키 = 큐 이름)로 메시지를 보냅니다. Delivery mode(persistent), Headers(`key=value` 한 줄에 하나, 숫자·true/false는 자동 변환), Properties(`content_type`, `correlation_id`, `message_id`, `reply_to`, `expiration`, `priority`, `type`, `app_id`), Payload, 인코딩(string/base64), Repeat(1–100)를 지원합니다. content_type이 JSON인데 payload가 JSON이 아니면 경고만 하고, 60 KiB(Orca 요청 한도 64 KiB)를 넘는 payload는 막습니다. 입력 중인 초안은 큐별로 메모리 atom에 저장되어 자동 새로고침이나 hot reload로 지워지지 않습니다.
- **큐 상세 → Get messages**: "Nack message requeue true"(기본, 메시지를 큐에 되돌림) 또는 "Ack message requeue false"(메시지 삭제, 파괴적). 메시지마다 exchange, routing key, redelivered, properties, 크기와 payload(JSON이면 보기 좋게 정렬)를 보여줍니다. 자동 새로고침은 절대 Get을 호출하지 않습니다.
- **Get messages → 검색·내보내기**: 결과 위의 "Filter messages"에 일반 텍스트(대소문자 무시) 또는 `/regex/i`를 넣으면 payload·헤더·properties·routing key(base64 payload는 디코드한 텍스트도)로 카드를 걸러 "N of M match"를 보여줍니다. 잘못된 정규식은 오류만 표시하고 거르지 않습니다. "Fetch for search (up to 500)"(requeue 모드 전용)는 최대 500개를 한 번에 가져옵니다. requeue는 redelivered 플래그를 세우고 순서를 바꿀 수 있으며, 응답 1 MiB 한도 때문에 긴 payload는 잘립니다. 카드는 최대 100개만 그리고, "Export JSON"은 걸러진 메시지 전체를 `files.saveAs`(`<queue>-messages.json`)로 저장합니다.
- **Publish 폼 → Templates / Recent**: 현재 폼(헤더, properties, payload, 인코딩, persistent, exchange는 routing key까지)을 이름 붙여 저장하고(대상별 `queue:<vhost>/<name>` · `exchange:<vhost>/<name>`, 또는 "Global"), Templates에서 고르면 폼이 채워집니다. 성공한 publish는 대상별 최근 20개가 저장되며(payload는 8 KiB까지) "Load"로 폼에 불러오거나 "Resend"로 다시 보냅니다(8 KiB에서 잘린 항목은 Resend 불가). 둘 다 `persist: 'plugin'` atom이라 패널을 다시 열어도 남습니다.
- **큐 상세 → Danger zone**: Purge messages, Delete queue(if-empty / if-unused). 두 단계 확인: 첫 클릭은 "Confirm …" 버튼만 띄우고, 10초가 지나거나 다른 화면으로 이동하면 해제됩니다. 삭제 후에는 목록으로 돌아갑니다.
- **Exchange 상세**: 라우팅 키 입력이 있는 같은 Publish 폼. **···** 메뉴에 **Delete exchange**가 있습니다(두 단계 확인, "Only if unused" 기본 켜짐). 기본 exchange와 `amq.*` exchange는 지울 수 없습니다.
- **Exchanges 탭 → Add exchange**: vhost, 이름, 타입(direct, fanout, topic, headers), durable, auto delete, internal. `amq.`으로 시작하는 이름은 거부합니다.
- **Bindings** (큐 상세와 exchange 상세): **Add binding**은 반대쪽 이름, 라우팅 키, arguments(`key=value`)를 받습니다. **Unbind**는 binding 행에 마우스를 올리면 나타나고, 한 번 더 눌러 확인해야 합니다.
- **큐 상세 → Rates**: 패널이 모은 샘플의 publish·deliver 속도 차트와 현재값·최댓값.
- **Queues 탭 → Add queue**: vhost, 이름, durable, auto-delete, arguments(`key=value`).
- **Connections 탭**: 행을 선택하면 두 단계 "Close connection" 버튼이 나타납니다.
- **큐 상세 → Redrive messages** (DLQ 재처리): 이 큐(보통 DLQ)의 메시지를 원래 큐로 옮깁니다. 펼치면 같은 vhost에서 `arguments['x-dead-letter-routing-key']`가 이 큐 이름인 큐를, 없으면 이름에서 DLQ 접미사(`.dlq`, `-dlq`, `.dead`, `.dlx` …)를 뗀 큐를 대상으로 자동 선택합니다(Select로 변경 가능). 개수는 `all`(빌 때까지, 한 번에 최대 10,000) 또는 1–10,000, "Remove x-death headers"(기본 켜짐)는 `x-death`, `x-first-death-*`, `x-last-death-*` 헤더를 지웁니다. 두 단계 확인("Confirm move N messages to &lt;대상&gt;") 후 실행됩니다.
  - shovel 플러그인(`GET /api/shovels`가 200)이 켜져 있고 x-death 제거를 끈 경우: 임시 dynamic shovel(`src-delete-after` = 개수 또는 `queue-length`, `ack-mode: on-confirm`)로 브로커가 직접 옮기고, 끝나면 파라미터를 지웁니다. 이동 개수는 큐 통계(약간 지연될 수 있음)로 계산합니다. shovel은 헤더를 바꿀 수 없으므로 x-death 제거가 켜져 있으면 아래 방식을 씁니다.
  - 그 외: 50개씩 `get`(ack, payload 자르지 않음) → 기본 exchange로 대상 큐에 다시 publish(properties·헤더·payload 인코딩 유지). publish가 실패하거나 라우팅되지 않으면 가져온 나머지 메시지를 원래 큐로 되돌리고 멈춘 뒤 개수를 보고합니다(되돌린 메시지는 큐 끝에 붙습니다).

설정의 **Read-only mode**(`readOnly`)를 켜면 위의 모든 변경 컨트롤이 숨겨지고, 워커도 `rmq.publish`, `rmq.peek`, `rmq.purge`, `rmq.deleteQueue`, `rmq.declareQueue`, `rmq.declareExchange`, `rmq.deleteExchange`, `rmq.bind`, `rmq.unbind`, `rmq.closeConnection`, `rmq.redrive`, `rmq.searchFetch` 요청을 `not_permitted`로 거부합니다. API 오류는 400/404 → `invalid_params`, 401/403 → `not_permitted`, 그 외 → `action_failed`로 매핑되며 패널에서 해당 컨트롤 옆에 표시됩니다.
</details>

<details>
<summary><b>감시 큐, 알림, 추세</b></summary>

<br>브로커에는 읽기 요청만 보냅니다. 감시 목록과 추세 기록은 플러그인 자체 저장소(`storage:own`)에 보관합니다.

- **Watched queues** (Overview 맨 위): "Watch a queue"에서 큐를 고르고 **Watch**를 누르면 고정됩니다. 행마다 ready / unacked / consumers, 레벨 배지, 최근 1시간 미니 스파크라인, 삭제 버튼이 있고, **Thresholds**를 펼치면 큐별 Warn at / Critical at 값을 넣을 수 있습니다(기준 지표는 설정의 Threshold metric이고, 비우거나 0이면 꺼짐). 큐별 임계값과 "queue not found"는 전체 레벨과 Alerts에도 반영됩니다. 상위 300개 목록이나 Queue regex에 걸리지 않는 큐도 찾지만, Virtual host 설정 밖의 큐는 "outside vhost"로 표시됩니다.
- **상태 표시줄**: 감시 큐가 있으면 `orders 120 · payments 3 · DLQ 1.5k`처럼 감시 큐를 먼저 보여줍니다(48자를 넘으면 `+N more`). 툴팁 맨 위에는 감시 큐마다 R(ready) / U(unacked) / C(consumers)가 나옵니다. 목록이 비어 있으면 원래 표시로 돌아갑니다.
- **데스크톱 알림** (`notifications:show`): 설정에서 각각 끌 수 있습니다. `notifyLevel`은 전체 레벨이 Critical로 오를 때와 그 뒤 OK로 회복될 때, `notifyDlq`는 DLQ 메시지 합계가 늘었을 때, `notifyWatch`는 감시 큐의 consumer가 0이 되거나 자기 임계값을 넘었을 때 알립니다. 조건이 연속 2회 폴링 동안 유지되어야 하고, (종류, 큐)마다 5분에 한 번까지만 보냅니다. 시작 직후 첫 폴링은 기준값만 기록합니다.
- **Trends** (Overview): 5분 / 1시간 / 24시간 범위(선택값 유지)로 messages, ready, unacked, publish rate, deliver rate의 스파크라인(최대 60칸), 현재값, 최소/최대, 범위 시작 대비 변화량(▲/▼, backlog가 늘면 경고색)을 보여줍니다. 워커가 기록을 `history` 키에 저장하므로 재시작해도 유지됩니다. 최근 1시간은 5초 간격(최대 720점), 그 이전은 24시간까지 1분에 1점(최대 1,380점)이며 합계 2,100점이 상한입니다. 감시 큐별 기록은 최근 1시간 30초 간격, 그 이전은 1분 간격으로 큐당 1,500점까지입니다. 기록은 최대 1분마다 저장합니다.
</details>

<details>
<summary><b>토폴로지와 Admin 탭</b> (읽기 전용)</summary>

<br>두 탭 모두 브로커에서 읽기만 합니다(GET). 만들기·수정·삭제는 RabbitMQ Management UI에서 하세요.

- **Topology 탭** (`rmq.topology`, `/api/exchanges`·`/api/bindings`·`/api/queues?columns=name,vhost,arguments,messages,consumers`; 설정의 vhost가 있으면 그 vhost만): 상단 라디오로 두 보기를 고르고, 선택은 저장됩니다.
  - **Routing tree**: exchange → routing key → 목적지 큐/exchange. 큐에는 메시지 수·consumer 수가 붙습니다. 기본 exchange는 "(AMQP default)"로 보이며, 큐마다 생기는 암묵적 바인딩은 "Show default exchange" 스위치를 켜야 펼쳐집니다.
  - **Dead-letter chains**: DLX가 있는 큐만 보입니다. 큐 → `x-dead-letter-exchange`(''은 기본 exchange) + `x-dead-letter-routing-key`(없으면 원래 routing key) → 실제로 받는 DLQ, DLQ가 또 dead-letter하면 다음 단계까지. direct/fanout/topic은 바인딩으로 계산하고, headers 등 판단할 수 없는 경우는 "if the key matches"로 표시합니다. 같은 큐로 돌아오면 "cycle"로 끝내고, 없는 exchange/큐로 가면 "dead letters are dropped"로 경고합니다. 메시지가 쌓인 DLQ는 ⚠ 아이콘과 상단 경고 Callout(이름·건수 Badge)으로 강조됩니다.
  - Filter 입력은 exchange·routing key·큐 이름으로 좁히고 남은 항목을 모두 펼칩니다. 트리는 최대 1500개 항목까지 그립니다.
  - 큐/exchange 항목에서 Enter(또는 선택 후 "Open …" 버튼)를 누르면 기존 큐 상세 / exchange 상세로 이동합니다.
- **Admin 탭** (`rmq.admin { section }`): Vhosts(메시지·ready·unacked·tracing·기본 큐 타입), Users(이름·태그만 — 비밀번호 해시는 요청 단계에서 `columns=name,tags`로 빼고 워커에서도 필드를 골라 담아 절대 나가지 않습니다), Permissions(configure/write/read 정규식), Policies(pattern·apply-to·priority·definition 압축 JSON), Feature flags(state·stability), Node info(RabbitMQ/Erlang 버전, uptime, 활성 플러그인 목록). 사용자에게 `administrator`(정책은 `policymaker`) 태그가 없어 401/403이 오면 오류 대신 안내 Callout을 보여줍니다.
</details>

<details>
<summary><b>Live tap</b>: 오가는 메시지를 실시간으로 보기</summary>

<br>임시 큐 `orca.tap.*`로 메시지를 복사해서 보여줍니다. 기존 consumer에는 영향이 없습니다. 기본 exchange로 큐에 바로 보낸 메시지는 볼 수 없습니다.

- **위치**: 모든 큐 상세와 exchange 상세 맨 아래의 **Live tap** 섹션. **Start**를 누르면 섹션이 열려 있는 동안 1초마다 가져와 최신 200개를 위에서부터 보여줍니다(시각, exchange → routing key, 크기, redelivered). 행을 고르면 properties와 보기 좋게 정리한 JSON payload가 나옵니다. **Filter feed**는 메시지 검색과 같은 텍스트 또는 `/regex/i`를 받고, **Pause**는 tap을 유지한 채 새 메시지를 **Resume**까지 모아 두며, **Clear**는 목록을 비우고, **Export JSON**은 보이는 메시지를 저장합니다. 배지는 `live · N msgs · dropped M` 형식입니다.
- **동작 방식**: 워커가 대상 vhost에 `orca.tap.<16진수 8자리>` 큐(classic, non-durable, `x-expires: 60000`, `x-max-length: 1000`, `x-overflow: drop-head`)를 만들고 대상과 같은 바인딩을 건 뒤, Management API get(`ack_requeue_false`)으로 비웁니다. 지우는 건 tap 자신의 복사본뿐입니다. **큐**는 기본 exchange를 뺀 모든 바인딩을 복사합니다(기본 exchange에만 묶인 큐는 거절되며, 그때는 firehose tracing을 켜세요). **exchange**는 입력한 routing key를, 없으면 topic은 `#`, fanout은 전부, direct는 기존 바인딩 키들, headers는 기존 바인딩 인자나 `{"x-match":"any","type":"order"}` 같은 JSON 조건을 씁니다.
- **정리**: 섹션을 닫거나 상세에서 나가거나 탭을 바꾸면 tap을 멈추고 큐를 지웁니다. 브로커 프로필을 바꾸거나 플러그인을 끌 때도 마찬가지입니다. 10분 동안 poll이 없으면 워커가 멈추고, 그것마저 실패해도 마지막 읽기 60초 뒤 브로커가 큐를 지웁니다. 동시에 최대 3개까지 돌릴 수 있습니다. tap 큐에 1000개 넘게 쌓이면 오래된 것부터 버려지고 "dropped"로 셉니다.
- **권한**: 큐를 만들고 묶고 읽고 지우므로 vhost에 configure·write·read 권한이 필요하고, **읽기 전용 모드**에서는 꺼집니다(워커가 `rmq.tap.start`를 `not_permitted`로 거절).
- **에이전트**: MCP 도구 `rabbitmq_tap` `{ vhost?, exchange? | queue?, routing_key?, seconds? (1–30, 기본 10), max_messages? (1–200, 기본 50) }`이 몇 초 동안 tap한 뒤 tap 큐를 지우고 본 메시지를 돌려줍니다(payload는 4 KiB까지). 쓰기로 취급하므로 읽기 전용이거나 `mcpAllowWrites`가 꺼져 있으면 거절됩니다.
</details>

<details>
<summary><b>Live flow</b>: 브로커를 오가는 메시지를 실시간으로</summary>

<br>**Flow** 탭이 브로커를 왼쪽에서 오른쪽으로 그립니다: producer(publish하는 연결, 앱별로 묶음) → exchange → 큐 → consumer(앱별로 묶음). 모든 edge 위로 점이 일정한 속도로 흐르고, 밀도는 log(msg/s)에 비례해서 바쁜 경로는 쏟아지고 한가한 경로는 멈춰 있습니다. edge에는 속도가 붙고, dead-letter edge(큐 → `x-dead-letter-exchange` → DLQ)는 빨간 점선입니다. 큐는 쌓인 메시지만큼 커지고 빛나며 경고/위험 임계값 색을 따르고, 메시지가 쌓인 DLQ는 깜빡입니다.

- **조작**: vhost 선택, **Hide idle**, **Pause**(poll과 애니메이션 정지), 범례, 마우스를 올리면 툴팁(이름, 초당 in/out, 쌓인 수, consumer 수), 노드나 edge를 클릭하면 아래에 상세가 나옵니다. 선택한 exchange·큐·edge에서 **Tap messages**를 누르면 그 경로의 Live tap 피드가 그래프 아래에 열립니다(닫으면 tap도 멈춥니다).
- **데이터** (`rmq.flow { vhost?, maxNodes? }`, 읽기 전용, GET만): 매 tick마다 열 필터를 건 목록 6개(큐, exchange, 바인딩, 채널, 연결, consumer), `/api/overview`의 rates mode(최대 30초에 한 번), 가장 바쁜 exchange 최대 30개의 `GET /api/exchanges/{vhost}/{name}`. 여기의 `incoming`/`outgoing`이 채널별·큐별 정확한 속도를 줍니다. RabbitMQ는 `management.rates_mode = detailed`일 때만 이 값을 채우므로, 기본값 `basic`에서는 바인딩과 객체별 속도로 edge를 추정하고(추정이라고 표시), 첫 빈 응답 뒤로는 상세 요청을 보내지 않습니다. `rates_mode = none`이면 속도 없이 바인딩만 보여주고 그렇다고 알려줍니다.
- **큰 브로커**: 가장 바쁜 노드 40개만 남기고(메시지가 쌓인 DLQ는 항상 남김), 나머지는 열마다 "+N more" 노드로 접습니다. 노드 id와 순서는 tick 사이에 유지되어 화면이 튀지 않고, 새 노드는 이웃 옆에 끼워지며 위치는 부드럽게 옮겨갑니다.
- **부하**: 탭이 열려 있고 패널이 보일 때만 `flowSeconds`(기본 2, 최소 1)초마다, 한 번에 하나씩 요청하며 상태 표시줄 poll과는 따로 돕니다. 입자는 최대 600개, `requestAnimationFrame`으로 그리고, 패널이 가려지면 애니메이션이 멈추고 다른 탭으로 가면 모두 멈춥니다.
- **브로커 없이 보기**: `node scripts/flow-demo.mjs`를 실행하면 가상의 쇼핑몰 브로커로 `http://127.0.0.1:47680/src/flow/index.html?demo`에서 flow 화면을 띄웁니다.
</details>

## 🔀 브로커 프로필과 워크스페이스 .env 감지

여러 브로커(로컬, 스테이징, 운영 …)를 프로필로 저장해 패널 상단의 **Broker profile** Select로 바꿉니다.

- **저장 위치**: 프로필 목록은 플러그인 저장소 `profiles`(`{ id, name, url, username, vhost, readOnly, tone? }[]`), 선택한 프로필은 `activeProfile`, 비밀번호는 secrets `password:<id>`에 둡니다. 프로필이 하나도 없으면 예전과 똑같이 설정값과 secret `password`가 암묵적 "Default" 프로필입니다(마이그레이션 없음).
- **적용 범위**: 활성 프로필의 url/username/vhost/readOnly가 설정값을 덮어씁니다. 상태 표시줄, 패널, 관리 기능, MCP 서버가 모두 같은 연결 함수(`loadConnection`)를 쓰므로 함께 바뀝니다. 바꾸면 즉시 폴링합니다.
- **프로필별 데이터**: 추세 기록과 감시 목록은 프로필마다 따로 둡니다(`history:<id>`, `watchlist:<id>`; Default는 기존 `history`, `watchlist` 키 그대로). 프로필을 지우면 그 비밀번호와 기록도 지웁니다.
- **상태 표시줄**: Default가 아니면 `[Local copy] 11.3k msgs`처럼 앞에 프로필 이름이 붙고, 툴팁 첫 줄에 프로필 이름과 URL이 나옵니다. 색과 아이콘은 그대로입니다.
- **Profiles 섹션** (패널 아래쪽 Collapsible): 목록, Add/Edit/Delete(두 단계 확인), Test connection(`GET /api/overview` → 클러스터 이름·버전 또는 오류). 이름이나 URL에 `prod`, `production`, `prd`, `live`가 단어로 들어가면 새 프로필의 Read-only가 기본으로 켜집니다. 끌 수는 있지만 경고 문구가 남습니다. 편집할 때 비밀번호 칸을 비워 두면 저장된 비밀번호를 유지합니다. 비밀번호는 패널 응답이나 로그에 나오지 않습니다(`hasPassword`만 전달).
- **워크스페이스 .env 자동 감지** (설정 `autoDetectEnv`, 기본 켜짐, `workspace:read` 권한): `workspace.changed` 이벤트를 받을 때와 시작할 때 포커스된 워크스페이스를 `workspace.list`에서 찾습니다. `hostId`가 `local`/null이고 WSL 경로(`\\wsl.localhost\` 등)가 아닐 때만 루트의 `.env`, `.env.local`, `.env.development`를 읽습니다(변수마다 먼저 나온 파일이 우선, 파일당 256 KiB까지). 인식하는 변수는 `RABBITMQ_MANAGEMENT_URL`, `RABBITMQ_URL`, `AMQP_URL`, `CLOUDAMQP_URL`, `RABBITMQ_HOST`/`RABBITMQ_PORT`/`RABBITMQ_USER`(`_USERNAME`)/`RABBITMQ_PASS`(`_PASSWORD`)/`RABBITMQ_VHOST`입니다. `amqp://user:pass@host:5672/vhost`는 관리 URL `http://host:15672`로, `amqps`나 5671은 `https://host:15671`로 바꿉니다. `RABBITMQ_MANAGEMENT_URL`이 있으면 그 URL이 우선합니다. 사용자·비밀번호·vhost의 URL 인코딩(`%2F` = `/`)을 풉니다.
  - 찾으면 저장하지 않는 임시 프로필 `Workspace: <워크스페이스 이름>`이 되어, 그 워크스페이스가 포커스된 동안 자동으로 활성화됩니다. 비밀번호는 워커 메모리에만 있습니다. 헤더에 **Detected from .env** 배지와 **Save as profile** 버튼(비밀번호까지 secrets에 저장)이 나옵니다.
  - **Pin profile** 스위치(저장소 `pinnedProfile`)를 켜거나 Select에서 저장된 프로필이나 Default를 직접 고르면 감지된 프로필보다 선택한 프로필이 우선합니다. Select에서 감지된 프로필을 고르면 고정이 풀립니다.

## Amazon SQS

패널에서 **Profiles → Add profile → Amazon SQS**를 엽니다. `us-east-1` 같은 리전을 입력합니다. **Access keys**를 선택해 액세스 키와 필요한 경우 세션 토큰을 입력하거나, **AWS profile**을 선택해 `~/.aws`의 프로필 이름을 입력합니다. 비밀 액세스 키와 세션 토큰은 Orca의 암호화된 비밀 저장소에 보관합니다.

AWS 프로필은 AssumeRole, MFA 코드 입력, 캐시된 IAM Identity Center(SSO) 세션, `credential_process`를 지원합니다. SSO 세션이 만료되면 `aws sso login --profile <name>`으로 갱신하세요. LocalStack이나 ElasticMQ를 쓸 때는 엔드포인트를 지정할 수 있습니다. 큐 이름 접두사를 입력하면 조회 대상을 좁힐 수 있습니다. 연결을 테스트한 뒤 프로필을 저장하고 선택합니다.

- **큐와 알림** — 개요, 큐 상세, DLQ를 볼 수 있습니다. 큐를 감시하고 임계값을 설정하며 메시지 적체 추이를 확인할 수 있습니다. 메시지 발행, 조회, 비우기, 큐 생성과 삭제, DLQ 재처리도 지원합니다. 읽기 전용 모드와 확인 절차가 적용됩니다. Topology, Flow, Cluster, Connections, Channels, Admin, exchange와 binding, Live tap, 스트림 조회, definitions 비교, `x-death` 상세는 RabbitMQ에서만 지원합니다. SQS에서 consumer 수는 **—**로 표시합니다.
- **폴링** — SQS 기본 간격은 30초입니다. 폴링할 때 큐 목록을 가져오고 각 큐의 속성을 한 번씩 읽습니다. 프로필 편집 화면은 간격과 큐 수로 하루 요청 예상치를 계산합니다. 기본 간격으로 큐 4개를 조회하면 하루 약 14,400건입니다.
- **CloudWatch 속도 지표** — 기본값은 꺼짐입니다. 켜면 5분마다 발행·삭제 속도와 가장 오래된 메시지의 경과 시간을 가져옵니다. 플러그인의 비용 예상치는 큐당 월 약 $0.17입니다. 끈 상태에서도 적체 추이는 표시되며 속도는 **—**로 표시됩니다.
- **메시지 미리보기** — 메시지가 즉시 다시 보여도 SQS의 수신 횟수는 늘어납니다. 재처리 정책이 있는 큐에서는 패널이 수신 횟수 한도를 보여주고 미리보기 전에 두 단계 확인을 받습니다. 검색용 조회에도 같은 제한이 적용됩니다. MCP는 이 큐의 미리보기를 거부합니다.
- **FIFO 발행** — `payments.fifo` 같은 큐에는 메시지 그룹 ID를 입력합니다. 콘텐츠 기반 중복 제거를 끈 경우 중복 제거 ID도 입력합니다. 표준 큐에서는 메시지별 지연 시간을 설정할 수 있습니다. 헤더는 SQS 메시지 속성으로 전달됩니다.
- **큐 비우기** — SQS에서는 큐마다 60초에 한 번만 비울 수 있습니다. 패널이 남은 대기 시간을 표시합니다.
- **DLQ 재처리** — 이동 작업은 `orders-dlq` 같은 DLQ의 모든 메시지를 원래 큐나 지정한 대상으로 옮깁니다. 속도 제한을 설정할 수 있고 패널에서 진행 상태를 확인하거나 작업을 취소할 수 있습니다.

## ⚙️ 설정

**Settings → Plugins → Queue Visualizer**에서 바꿉니다. 임계값은 0이면 꺼집니다. 기본값은 로컬 개발 브로커이며, 원격 연결에는 HTTPS를 쓰세요. 비밀번호는 설정이 아니라 패널의 Connection 섹션(또는 프로필)에서 넣습니다.

| 키 | 설정 이름 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `url` | Management URL | `http://localhost:15672` | RabbitMQ Management API 기본 URL. |
| `username` | Username | `guest` | Management API 사용자 이름. |
| `vhost` | Virtual host | *(비어 있음)* | 비우면 모든 vhost를 감시합니다. |
| `queueFilter` | Queue regex | *(비어 있음)* | 큐 이름 정규식(선택). |
| `dlqPattern` | Dead-letter regex | `(\.dlq\|\.dead\|[-_.]dlx\|[-_]dlq)$` | dead-letter 큐를 판별하는 정규식. |
| `pollSeconds` | Poll interval (seconds) | `5` | 새로고침 간격(초), 2–300. |
| `metric` | Threshold metric | `messages` | 알림 기준 메시지 수: `messages`, `ready`, `unacked`. |
| `warnAt` | Warning threshold | `1000` | 경고 기준값. 0이면 꺼짐. |
| `dangerAt` | Danger threshold | `10000` | 위험 기준값. 0이면 꺼짐. |
| `warnOnDlq` | Warn on dead letters | `true` | DLQ에 메시지가 있으면 경고. |
| `warnOnStalled` | Warn on stalled queues | `false` | 메시지가 있는데 consumer가 없는 큐를 경고. |
| `readOnly` | Read-only mode | `false` | publish, get, purge, delete, close를 숨기고 거부. |
| `autoDetectEnv` | Detect broker from workspace .env | `true` | 포커스된 로컬 워크스페이스의 `.env`, `.env.local`, `.env.development`에서 `RABBITMQ_URL`, `AMQP_URL` 등을 읽어, 그 워크스페이스가 포커스된 동안 그 브로커를 씁니다(프로필을 고정하지 않은 경우). |
| `notifyLevel` | Notify on critical / recovery | `true` | 전체 레벨이 Critical로 오르거나 그 뒤 OK로 회복될 때 데스크톱 알림. |
| `notifyDlq` | Notify on new dead letters | `true` | dead letter 합계가 늘면 데스크톱 알림. |
| `notifyWatch` | Notify on watched queues | `true` | 감시 큐의 consumer가 모두 사라지거나 자기 임계값을 넘으면 데스크톱 알림. |
| `mcpAllowWrites` | Let agents publish and redrive through the MCP server | `false` | 끄면 rabbitmq MCP 서버가 `rabbitmq_publish`, `rabbitmq_redrive_dlq`를 거부합니다. Read-only mode도 거부합니다. |

## 🤖 에이전트용 MCP 서버

플러그인이 켜져 있는 동안 워커가 **`http://127.0.0.1:15690/mcp`**에 MCP 서버(Streamable HTTP, JSON 응답 전용)를 띄우고, 매니페스트의 `contributes.mcpServers`로 Orca에 `rabbitmq`라는 이름으로 등록합니다. Orca가 띄우는 에이전트는 활성 RabbitMQ 또는 SQS 프로필에서 이 도구를 쓸 수 있습니다.

**켜는 법**: Settings → MCP servers → **From plugins** → `rabbitmq`에서 쓸 에이전트와 워크스페이스를 고릅니다. 새 워크스페이스에는 기본으로 켜져 있습니다. `orca mcp list`로 등록 여부를 확인할 수 있습니다.

| 도구 | 권한 | 하는 일 |
| --- | --- | --- |
| `queue_overview` | 읽기 | 브로커 상태, 합계, DLQ와 감시 큐를 조회합니다. |
| `queue_list` | 읽기 | 큐를 메시지 수 순서로 조회합니다. SQS에서는 FIFO 여부와 지연 메시지 수도 표시합니다. |
| `queue_get` | 읽기 | 큐 하나의 상세 정보를 조회합니다. |
| `queue_peek` | 읽기 | 메시지를 미리 보고 큐에 돌려놓습니다. SQS에서는 재처리 정책이 있는 큐를 거부합니다. |
| `queue_publish` | 쓰기 · 허용 필요 | 큐에 발행합니다. SQS FIFO 필드와 지연 시간을 지원합니다. |
| `queue_redrive` | 쓰기 · 허용 필요 | DLQ를 재처리합니다. SQS에서는 이동 작업을 시작하고 작업 핸들을 반환합니다. |

기존 `rabbitmq_*` 이름도 계속 쓸 수 있습니다. 아래 도구는 기존 RabbitMQ 입력 형식을 유지합니다. RabbitMQ 전용 작업은 RabbitMQ 프로필에서 쓸 수 있습니다.

| 도구 | 권한 | 하는 일 |
| --- | --- | --- |
| `rabbitmq_overview` | 읽기 | 상태 요약(레벨·사유, 합계·속도, 노드 알람, 메시지가 있는 DLQ, consumer 없는 큐, 큰 큐 10개, 감시 큐). 설정의 vhost·큐 정규식 필터를 따릅니다. |
| `rabbitmq_list_queues` | 읽기 | `{ filter?, vhost?, nonEmptyOnly?, limit? (1–500, 기본 50) }`: 큰 큐 순으로 반환합니다. |
| `rabbitmq_get_queue` | 읽기 | `{ vhost?, name }`: 상세, consumers, bindings. |
| `rabbitmq_peek_messages` | 읽기 | `{ vhost?, queue, count? (1–50, 기본 5) }`: requeue 모드 전용입니다(지우지 않지만 redelivered 표시가 붙고 순서가 바뀔 수 있음). payload는 4 KiB까지만 보여줍니다. |
| `rabbitmq_publish` | **쓰기** · 허용 필요 | `{ vhost?, queue? \| exchange?+routing_key?, payload, content_type?, headers?, properties?, persistent? }` |
| `rabbitmq_redrive_dlq` | **쓰기** · 허용 필요 | `{ vhost?, from, to?, count? (숫자 또는 "all", 기본 "all"), strip_x_death? (기본 true) }`: `to`가 없으면 패널처럼 원래 큐를 자동으로 찾습니다. 패널의 Redrive와 같은 로직을 씁니다. |

`vhost`를 생략하면 설정의 vhost를, 그것도 비어 있으면 `/`를 씁니다(`list_queues`는 전체 vhost).

- **쓰기 제한**: **Let agents publish and redrive through the MCP server**(`mcpAllowWrites`, 기본 꺼짐)를 끄면 publish와 redrive만 거부합니다. **Read-only mode**(`readOnly`)가 켜져 있으면 publish, redrive, peek를 거부합니다. 거부와 오류는 JSON-RPC 오류가 아니라 `isError: true` 도구 결과(읽을 수 있는 메시지)로 돌아갑니다.
- **보안**: `127.0.0.1`에만 바인딩합니다. `Host`가 `127.0.0.1:15690`/`localhost:15690`이 아니거나, `Origin` 헤더가 있는데 `http://127.0.0.1:15690`/`http://localhost:15690`이 아니면 403(DNS rebinding 방지). 요청 본문은 1 MiB까지만 받습니다. **인증은 없으므로** 이 머신의 다른 로컬 프로세스도 호출할 수 있습니다.
- **포트**: 매니페스트 URL은 고정이어야 해서 `15690`을 씁니다. 포트가 사용 중이면 몇 초 재시도한 뒤 플러그인 로그에 남기고, 상태 표시줄과 패널은 그대로 동작합니다(이때 에이전트 도구만 없음).

```sh
curl -s http://127.0.0.1:15690/mcp -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"queue_list","arguments":{"nonEmptyOnly":true,"limit":5}}}'
```

## 🛡️ 안전과 권한

| Orca 권한 | 용도 |
| --- | --- |
| `trusted-worker` (실행) | Orca 호스트의 Node.js 워커가 Management API를 폴링하고 loopback에서 MCP 서버를 띄웁니다. |
| `settings:own` | 플러그인 자체 설정(URL, 사용자, 임계값, 스위치) 읽기. |
| `secrets:own` | 브로커 비밀번호(`password`, `password:<id>`)를 Orca의 암호화된 secret 파일에 보관. |
| `storage:own` | 감시 목록, 추세 기록, 저장된 프로필과 활성 프로필. |
| `notifications:show` | Critical 레벨, 새 dead letter, 감시 큐 데스크톱 알림. |
| `workspace:read` | 브로커 감지를 위해 포커스된 로컬 워크스페이스를 찾아 `.env`를 읽기. |

- **Read-only mode**는 변경 컨트롤을 모두 숨기고 워커도 그 요청을 거부하므로, 숨겨진 버튼이 유일한 방어선이 아닙니다.
- **운영처럼 보이는 프로필**(`prod`, `production`, `prd`, `live`)은 읽기 전용으로 시작합니다.
- **비밀번호**는 Orca의 암호화된 secrets에 보관되며 패널에 표시되거나 요청 응답으로 나가거나 로그에 남지 않습니다. `.env`에서 감지한 비밀번호는 프로필로 저장하지 않는 한 워커 메모리에만 있습니다.
- **직접 조작할 때만 바뀝니다**: 자동 새로고침은 Get을 호출하지 않고, 파괴적인 동작은 모두 두 단계 확인을 거칩니다.

## 🧩 동작 방식

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/diagrams/architecture.ko.dark.png">
  <img src="assets/diagrams/architecture.ko.light.png" alt="Orca의 상태 표시줄, 패널, 에이전트가 플러그인 워커(폴러, 요청 핸들러, 127.0.0.1:15690 MCP 서버)와 통신하고, 워커는 HTTP와 AMQP로 RabbitMQ를 읽으며 기록·프로필·비밀값을 Orca 저장소에 둡니다">
</picture>

워커가 Management API를 폴링해 하나의 스냅샷(레벨, DLQ, 감시 큐, 추세)을 만들고, 상태 표시줄을 갱신하고 패널에 보냅니다. 패널은 상세, 목록, 토폴로지, Admin 데이터와 관리 동작을 `plugin.request`로 워커에 요청합니다. MCP 서버는 같은 워커 안에서 돌며 연결과 안전 검사를 공유합니다.

## 🛠️ 개발

npm 의존성도 빌드 단계도 없습니다. Orca가 TypeScript 소스를 바로 불러옵니다.

```sh
orca plugin dev watch .                   # 이 폴더를 hot reload로 불러오기
orca plugin types .                       # API 타입 스텁 갱신
npx -y -p typescript tsc -p . --noEmit    # 타입 검사
orca plugin validate .                    # 매니페스트와 스토어 이미지 검사
orca plugin test .                        # 단위·패널 테스트
```

**패널이 도는 방식**: Flow 캔버스를 그리려고 패널은 html 패널(`src/frame/index.html`)이지만, UI는 여전히 Orca components API로 작성되어 있습니다(`src/panel.tsx`, `src/ui/`). import map이 `orca`를 `src/frame/orca.ts`로 연결하는데, 이 파일은 그 API(atom, 컴포넌트 카탈로그, 워커 브리지)를 DOM에 그리는 작은 구현입니다. 같은 컴포넌트가 테스트에서는 그대로 `orca/testing`으로 돕니다. `orca plugin check`는 components 패널만 렌더링하므로 이제 이 패널은 렌더링하지 않습니다.

**스토어 이미지**: Node 22 이상과 JDK 21을 준비하고, 이 플러그인과 같은 UI가 포함된 RabbitMQ JetBrains 체크아웃에서 Playwright와 Chromium을 설치합니다. 체크아웃 위치가 스크립트의 기본 경로와 다르면 `JB_REPO`로 지정합니다. `node scripts/shoot-showcase.mjs`로 가상 데이터 전용 개발 서버의 화면을 `.orca/shots/showcase/`에 저장한 뒤, `scripts/render-media.sh`를 실행하면 headless Chrome이 `assets/src`의 HTML로 `assets/icon.png`, `assets/cover.png`, `assets/screenshots/*.png`를 만듭니다.

<details>
<summary><b>CLI에서 워커 요청 호출하기</b> (테스트용 큐에만 사용하세요)</summary>

```sh
orca plugin dev request . rmq.declareQueue --data '{"vhost":"/","name":"orca-plugin-smoke-test","durable":false,"autoDelete":false}'
orca plugin dev request . rmq.publish --data '{"vhost":"/","exchange":"","routingKey":"orca-plugin-smoke-test","payload":"{\"hello\":1}","contentType":"application/json","repeat":3}'
orca plugin dev request . rmq.peek --data '{"vhost":"/","queue":"orca-plugin-smoke-test","count":3,"requeue":true}'
orca plugin dev request . rmq.purge --data '{"vhost":"/","queue":"orca-plugin-smoke-test"}'
orca plugin dev request . rmq.deleteQueue --data '{"vhost":"/","queue":"orca-plugin-smoke-test"}'
orca plugin dev request . rmq.redriveTargets --data '{"vhost":"/","queue":"orca-smoke-dlq"}'
orca plugin dev request . rmq.redrive --data '{"vhost":"/","from":"orca-smoke-dlq","to":"orca-smoke-src","count":3,"stripXDeath":true}'

# 감시 목록 (플러그인 저장소만 바뀌고 브로커는 건드리지 않습니다)
orca plugin dev request . rmq.watchlist
orca plugin dev request . rmq.watchlist --data '{"entries":[{"vhost":"/","name":"orders","warnAt":1000,"dangerAt":5000}]}'
orca plugin dev request . rmq.refresh --json   # 응답의 watched, trends 확인
orca plugin dev request . rmq.watchlist --data '{"entries":[]}'

# 프로필
orca plugin dev request . rmq.profiles.save --data '{"name":"Local copy","url":"http://localhost:15672","username":"guest","vhost":"","readOnly":false,"password":"guest"}'
orca plugin dev request . rmq.testProfile --data '{"id":"local-copy"}'
orca plugin dev request . rmq.profiles.activate --data '{"id":"local-copy"}'
orca plugin dev request . rmq.profiles.list
orca plugin dev request . rmq.profiles.delete --data '{"id":"local-copy"}'   # 활성 프로필이면 Default로 돌아감
```
</details>

<details>
<summary><b>프로젝트 구조</b></summary>

```text
orca-plugin.json       매니페스트: 패널, 명령, 상태 표시줄, 설정, MCP 서버, 스토어 이미지
src/worker.ts          폴링, 상태 표시줄, 알림, 요청 라우팅
src/handlers/          관리 동작, redrive, 토폴로지, Admin, 프로필
src/panel.tsx          사이드바 패널; src/ui/에 각 섹션
src/frame/             html 패널 페이지와 그 `orca` 모듈(DOM 위의 components API)
src/flow/              Flow 탭의 캔버스 화면; src/flow-model.ts  그래프
src/model.ts           스냅샷, 레벨, 상태 표시줄 문구(워커와 패널 공용)
src/client.ts          Management API 클라이언트
src/mcp/               MCP 서버, 라우터, 도구
src/profiles.ts        브로커 프로필; src/env-detect.ts  .env 감지
src/topology-model.ts  라우팅 트리와 dead-letter 체인
src/panel.check.ts     check 시나리오
scripts/               Flow 데모, 캡처 및 렌더링 스크립트
assets/                아이콘, 커버, 스크린샷; assets/src/에 원본
```
</details>

## 🩺 문제 해결

<details>
<summary><b>"Authentication failed (401)"</b></summary>

사용자 이름이나 비밀번호가 틀렸습니다. 패널의 **Connection** 섹션(또는 프로필 편집)에서 비밀번호를 넣고, 설정의 사용자 이름을 확인하세요. RabbitMQ 기본 `guest` 사용자는 localhost에서만 로그인할 수 있습니다.
</details>

<details>
<summary><b>403, 또는 Admin 탭의 "Not available for this user"</b></summary>

사용자에게 RabbitMQ 태그가 없습니다. 모니터링 데이터에는 `monitoring`(또는 `administrator`)이, Admin 섹션에는 `administrator`가 필요하고 Policies는 `policymaker`도 됩니다. Management UI에서 태그를 추가하거나 다른 사용자를 쓰세요.
</details>

<details>
<summary><b>상태 표시줄에 "RabbitMQ down"이 나옴</b></summary>

Management API가 응답하지 않았습니다. 항목에 마우스를 올리면 오류가 보입니다. URL이 관리 포트(AMQP의 `5672`가 아니라 `15672`)를 가리키는지, `rabbitmq_management` 플러그인이 켜져 있는지, 호스트에 닿는지 확인하세요. 요청은 4초 뒤 시간 초과됩니다.
</details>

<details>
<summary><b>에이전트에 rabbitmq 도구가 없음 / 15690 포트 사용 중</b></summary>

Settings → MCP servers → From plugins에서 서버를 켜고 `orca mcp list`로 확인하세요. 다른 프로세스가 `15690`을 쓰고 있으면 워커가 몇 번 재시도한 뒤 로그에 남깁니다(`orca plugin logs`). 포트를 비우고 플러그인을 다시 불러오세요. 상태 표시줄과 패널은 어느 쪽이든 동작합니다.
</details>

<details>
<summary><b>.env 감지가 동작하지 않음 (WSL, SSH, 원격 워크스페이스)</b></summary>

감지는 로컬 워크스페이스만 읽습니다. WSL 경로(`\\wsl.localhost\…`)나 SSH 등 원격 호스트는 읽지 않으니 프로필을 직접 저장하세요. `autoDetectEnv`가 켜져 있고 고정된 프로필이 없는지도 확인하세요.
</details>

## 🗺️ 로드맵

- Shovel·federation 상태
- 큐 상세의 큐별 속도 차트
- Stream 큐 offset과 consumer
- 패널 문구 현지화

아이디어와 버그 제보는 [issues](https://github.com/slg1119/orca-rabbitmq-visualizer/issues)로 보내 주세요.

## 📄 라이선스

[MIT](LICENSE) © 2026 slg1119. RabbitMQ 프로젝트나 Broadcom과 관련이 없으며 보증을 받지 않았습니다.

<div align="right"><a href="#top">↑ 맨 위로</a></div>
