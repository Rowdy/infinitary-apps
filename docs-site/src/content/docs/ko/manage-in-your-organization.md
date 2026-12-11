---
source:
  start:
    "96803086c22b0909"
  "#what-you-can-turn-off":
    "76b616b8e61f2914"
  "#approval-modes-and-automatic-review":
    "66c1a478bc69b9e8"
  "#the-reviewers-rules":
    "e5a1fb566fedc593"
  "#download-the-samples":
    "3771ed425fc37ffe"
  "#where-the-policy-lives":
    "02e77818291fbab3"
  "#on-a-mac":
    "268959eea5ce0034"
  "#on-windows":
    "cc08a05494671571"
  "#on-linux-or-as-a-file-on-any-computer":
    "80a77d1f8206a809"
  "#the-strictest-value-wins":
    "65aaced47c9ada57"
  "#serve-the-policy-from-your-own-address":
    "dfc2cc9c93ac7bb7"
  "#what-the-address-answers":
    "4d92d93e26ab946a"
  "#how-each-computer-reads-it":
    "191d5d4a4676b70b"
  "#what-people-see-on-a-managed-computer":
    "e10167e80535e900"
  "#what-the-switches-leave-out":
    "526cad75fc76f61d"
  "#infinitary-is-its-own-harness":
    "d9d106eb6360d399"
  "#carry-over-a-claude-code-or-codex-policy":
    "dd00fae4fb2db494"
  "#what-claude-code-and-antigravity-still-enforce":
    "69a757b7c5b15024"
title: 조직에서 Infinitary 관리하기
description: 관리자용. 관리하는 컴퓨터에서 Mac 프로파일, Windows 그룹 정책 또는 정책 파일로 선원들의 브라우저, 원격 접근, 진단, 각 사람의 사용량 보고를 끄고, 선원들이 스스로 하는 범위를 제한해요.
---

이 페이지는 Infinitary가 실행되는 컴퓨터의 관리자를 위한 거예요.
설정한 정책은 관리하는 컴퓨터에서 Infinitary의 일부를 끄고, 그 컴퓨터를 쓰는 사람도, 그 컴퓨터에서 작업하는 프로젝트도 다시 켤 수 없어요.
이를 위해 계정이나 저희 서버는 필요 없어요. 각 컴퓨터는 관리자만 쓸 수 있는 곳에서 정책을 읽어요.

## 끌 수 있는 것 {#what-you-can-turn-off}

각 설정은 스위치예요. `true`는 해당 부분을 끄고, `false`이거나 설정하지 않으면 아무것도 끄지 않아요.

| 키 | `true`가 끄는 것 |
| --- | --- |
| `disableBrowser` | 선원들의 브라우저. 어떤 작업도 자체 브라우저로 웹 페이지를 열지 않고, 작업에 **브라우저** 탭이 없어요. 이미 열린 브라우저는 닫혀요. |
| `disableRemoteAccess` | 다른 기기와 주고받는 모든 연결. 휴대폰, 태블릿, 다른 컴퓨터는 페어링하거나 연결할 수 없고, 내장 Tailscale, SSH 연결, 다른 컴퓨터에 둔 일등항해사의 사본, 휴대폰 알림이 멈춰요. 이 컴퓨터 자체의 창과 명령줄만 일등항해사에게 닿아요. |
| `disableDiagnostics` | 진단. Infinitary는 이 컴퓨터와 페어링된 휴대폰에서 진단을 보관하지도 보내지도 않고, 설치 ID와 전송을 기다리는 이벤트를 잊어요. |
| `disableUsageConnection` | 그 사람이 직접 설정하는 사용량 보고. 설정에서 보고 연결을 추가하거나 편집할 수 없고, 이미 저장된 연결은 아무것도 보내지 않지만, **제거**는 계속 제공돼요. Claude Code 관리형 설정에 있는 회사의 보고 설정은 이 연결이 아니며 계속 보고해요. |

각 컴퓨터는 자기 정책을 읽어요.
작업이 그 사람의 다른 컴퓨터에서 실행되면 두 컴퓨터의 정책 중 더 엄격한 쪽을 따르므로, 일등항해사가 있는 컴퓨터의 정책은 거기서 다른 곳으로 보내는 작업에도 적용돼요.
진단과 사용량 보고 연결은 일등항해사가 있는 컴퓨터에서만 보내므로, `disableDiagnostics`와 `disableUsageConnection`은 그 컴퓨터에 적용돼요.

키를 모르는 버전의 Infinitary는 그 키를 설정에 표시하고, 그 키에 대해서는 아무것도 끄지 않아요.

## 승인 모드와 자동 검토 {#approval-modes-and-automatic-review}

각 사람은 설정 → **일반**에서 **선원들의 동작**을 골라요. 선원들이 그 사람의 허락 없이 얼마나 할지 정하는 설정이에요.
`allowedApprovalModes`는 고를 수 있는 모드를 제한하고, `autoReview`는 자동 검토자에게 조직의 규칙을 줘요.

| 모드 | 설정에서 | 명령, 웹 요청, 또는 선원 자신의 프로젝트 사본 밖의 편집 |
| --- | --- | --- |
| `full` | **전체 권한** | 실행돼요. |
| `auto` | **자동 검토** | 검토자가 허용하면 실행돼요. |
| `ask` | **먼저 묻기** | 바로 그 동작을 적은 카드에서 그 사람이 허락한 뒤에만 한 번 실행돼요. |

파일 읽기, 그리고 선원 자신의 프로젝트 사본 안에서의 편집은 모든 모드에서 실행돼요.
모드는 선원들이 쓰는 모든 모델에, 어느 제공자가 실행하든 똑같이 적용돼요.

어느 곳도 `allowedApprovalModes`를 설정하지 않은 동안에는 모든 모드가 허용되고 **전체 권한**이 기본값이에요.
한 곳이라도 설정하면, 그 키를 설정한 모든 곳이 나열한 모드만 계속 허용돼요.
남는 모드가 없거나 어느 한 곳을 읽을 수 없으면 `ask`만 허용돼요.
정책이 허용하지 않는 모드는 설정에 표시되지만 고를 수 없고, 고른 모드가 허용되지 않은 선원들은 허용된 모드 중 더 엄격하면서 가장 가까운 모드로 일해요.

### 검토자의 규칙 {#the-reviewers-rules}

**자동 검토**에서는 검토자가 이런 동작을 실행 전에 하나씩 확인해요.
검토자는 동작, 작업의 목표, 그 사람이 직접 한 말, 선원의 최근 작업, 규칙을 읽고, 프로젝트 자체의 원격 저장소와 프로젝트가 있는 호스트를 신뢰해요.
규칙이 없어도 고객 데이터나 개인 데이터, 비밀 정보나 자격 증명이 신뢰하지 않는 곳으로 나가는 것, 그리고 그 사람이 요청하지 않은 로그인, 암호, 코드, 다단계 인증 단계는 막아요.
막힌 동작은 카드에서 그 사람이 허락한 뒤에만 실행돼요.
실패한 검토나 20초보다 오래 걸린 검토도 동작을 막아요.
검토자는 그 사람이 설정에서 고른 결정 모델이며, 아무 모델도 응답하지 않으면 검토 대상인 모든 동작이 그 사람의 허락을 기다려요.

`autoReview`는 쉬운 말로 쓴 내 규칙을 Claude Code의 `autoMode` 설정이 쓰는 네 가지 목록에 더해요.

| 목록 | 규칙 내용 |
| --- | --- |
| `environment` | 신뢰하는 저장소, 도메인, 서비스처럼 조직에 관한 내용을 검토자에게 알려 줘요. |
| `allow` | 검토자가 실행을 허용할 동작을 적어요. |
| `soft_deny` | `allow` 규칙이나 그 사람이 직접 한 말이 다루지 않으면 막을 동작을 적어요. 그 사람이 허락하면 실행될 수 있어요. |
| `hard_deny` | 항상 막을 동작을 적어요. 허락해도 실행되지 않아요. |

모든 곳의 규칙이 합쳐져요.
각 목록은 규칙을 최대 64개, 모든 목록을 합쳐 최대 16,000자까지 담을 수 있고, 이를 넘으면 규칙을 절대 자르지 않으므로 **자동 검토**가 허용되지 않아요.

## 샘플 내려받기 {#download-the-samples}

각 샘플은 네 스위치를 모두 `true`로 설정하고, **자동 검토**와 **먼저 묻기**만 허용하며, 검토 목록마다 예시 규칙을 하나씩 넣어 둬요.
해당 부분을 켜 두려면 키를 삭제하거나 스위치를 `false`로 설정하고, 예시 규칙은 내 규칙으로 바꾸세요.

- [Mac 구성 프로파일](/policy/infinitary.mobileconfig) (`infinitary.mobileconfig`)
- [Windows 관리 템플릿](/policy/Infinitary.admx) (`Infinitary.admx`)과 [영어 언어 파일](/policy/en-US/Infinitary.adml) (`en-US/Infinitary.adml`)
- [정책 파일](/policy/managed-policy.json) (`managed-policy.json`)과 그 `managed-policy.d` 폴더에 넣을 [정책 주소 파일](/policy/managed-policy.d/policy-address.json)

## 정책이 있는 곳 {#where-the-policy-lives}

Infinitary는 아래 중 정책이 있는 모든 곳을 시작할 때마다, 그리고 변경 후 30초 안에 다시, 재시작 없이 읽어요.
그 사람의 홈 폴더나 Infinitary 자체 데이터에 있는 것은 절대 정책으로 읽지 않아요.

| 컴퓨터 | 위치 | 쓰는 사람 |
| --- | --- | --- |
| Mac | `com.getinfinitary.infinitary`용 설정 페이로드가 있는 구성 프로파일로, macOS가 `/Library/Managed Preferences`에 보관해요 | 기기 관리 서비스, 또는 프로파일을 설치하는 관리자 |
| Windows | `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Infinitary`와 `HKEY_CURRENT_USER\SOFTWARE\Policies\Infinitary` | 그룹 정책, 또는 관리 템플릿을 가져오거나 레지스트리 값을 설정하는 관리 도구 |
| Mac | `/Library/Application Support/Infinitary`의 `managed-policy.json` | 관리자 |
| Windows | `C:\ProgramData\Infinitary`의 `managed-policy.json` | 관리자 |
| Linux | `/etc/infinitary`의 `managed-policy.json` | 관리자 |

`managed-policy.json` 옆의 `managed-policy.d` 폴더에 있는 모든 `.json` 파일도 읽으므로, 정책을 여러 조각으로 나눠 추가할 수 있어요.

### Mac에서 {#on-a-mac}

`infinitary.mobileconfig`를 기기 관리 서비스에 사용자 지정 프로파일로 올리고, 관리하는 Mac에 할당하세요.
프로파일의 설정 페이로드 유형은 `com.getinfinitary.infinitary`이고, 키는 위의 키로, 각 스위치는 `<true/>` 또는 `<false/>`, `allowedApprovalModes`는 모드를 담은 `<string>`의 `<array>`, `autoReview`는 목록 이름을 키로 하는 `<dict>`이며 그 값은 각각 규칙을 담은 `<string>`의 `<array>`예요.
Mac 한 대에서 시험해 보려면 파일을 연 다음, 시스템 설정 → **일반** → **기기 관리**에서 관리자 암호로 승인하세요.
한 계정에 설치한 프로파일은 그 계정에만 적용돼요.

### Windows에서 {#on-windows}

`Infinitary.admx`를 `C:\Windows\PolicyDefinitions`에, `Infinitary.adml`을 `C:\Windows\PolicyDefinitions\en-US`에 복사하거나, 도메인의 중앙 저장소에 복사하세요.
그러면 정책이 컴퓨터 구성과 사용자 구성 모두에서 **관리 템플릿** → **Infinitary** 아래에 나타나요.
**사용**은 값 `1`을 써서 해당 부분을 끄고, **사용 안 함**은 `0`을 써서 아무것도 끄지 않아요.
**Limit the crew's approval modes**(선원들의 승인 모드 제한)에는 허용할 모드를 한 줄에 하나씩, **Automatic review rules**(자동 검토 규칙)에는 각 목록의 규칙을 한 줄에 하나씩 넣어요.
템플릿 없이 하려면 두 정책 키 중 하나 아래에 각 스위치를 값이 `1`인 `REG_DWORD`로, `allowedApprovalModes`를 모드의 `REG_MULTI_SZ`로, `autoReview`를 목록마다 목록 이름을 딴 규칙의 `REG_MULTI_SZ`를 하나씩 담은 하위 키로 직접 설정하세요.

### Linux에서, 또는 어느 컴퓨터에서나 파일로 {#on-linux-or-as-a-file-on-any-computer}

`managed-policy.json`을 컴퓨터의 시스템에 맞는 폴더에 두세요. 예를 들어 Linux에서는 이렇게 해요.

```sh
sudo mkdir -p /etc/infinitary
sudo install -m 644 managed-policy.json /etc/infinitary/managed-policy.json
```

이 파일은 위의 키로 이루어진 JSON 객체로, 각 스위치는 `true` 또는 `false`, `allowedApprovalModes`는 모드의 배열, `autoReview`는 네 목록으로 된 객체이며 각 목록은 규칙의 배열이에요.
정책 파일을 삭제할 수 있는 사람은 정책을 풀 수 있으므로, 폴더와 그 안의 파일은 관리자만 쓸 수 있게 하세요.
Windows에서는 `C:\ProgramData\Infinitary`를 직접 만들고 일반 사용자에게는 읽기 권한만 주세요. 그렇지 않으면 어떤 계정이든 그 폴더를 만들어 안의 내용을 소유할 수 있어요.

## 가장 엄격한 값이 우선해요 {#the-strictest-value-wins}

여러 곳에서 같은 키를 설정하면 가장 엄격한 값이 우선해요. 어느 한 곳이라도 끄면 그 부분은 꺼져요.
키를 `false`로 설정한 곳이 다른 곳에서 끈 것을 다시 켜는 일은 없으므로, 설정을 풀려면 그 설정이 있는 모든 곳에서 삭제하는 수밖에 없어요.
`allowedApprovalModes`는 그 키를 설정한 모든 곳이 나열한 모드만 계속 허용되고, `autoReview`는 모든 곳의 규칙을 합쳐요.

정책은 있지만 전체를 읽을 수 없는 곳, 예를 들어 올바른 JSON이 아닌 파일이나 형식이 잘못된 값은 모든 부분을 끄고 **먼저 묻기**만 허용한 것으로 간주돼요.
설정에서 그곳을 알려 주므로 어디를 고쳐야 할지 알 수 있어요.

## 직접 운영하는 주소에서 정책 제공하기 {#serve-the-policy-from-your-own-address}

매번 새 프로파일이나 파일을 보내는 대신, 나만 가진 키로 서명한 정책을 직접 운영하는 HTTPS 주소에서 제공할 수 있어요.
컴퓨터의 한 위치에서 세 가지 키로 주소를 지정해요.

| 키 | 담는 것 |
| --- | --- |
| `policyAddress` | 주소. `https`만 되고, 사용자 이름이나 암호는 넣지 않아요. |
| `policyKeys` | 정책에 서명할 수 있는 Ed25519 공개 키 1~4개, base64 형식. |
| `policyRefreshMinutes` | 주소를 다시 읽는 간격으로, 15~1440분이에요. 설정하지 않으면 60분이에요. |

각 샘플에 이 키들이 들어 있어요. Mac 프로파일에서는 이 키들을 감싼 주석 두 줄을 삭제하고, Windows에서는 **Read the policy from an address**(주소에서 정책 읽기)를 사용으로 설정하고, 파일을 쓸 때는 `policy-address.json`을 `managed-policy.d`에 추가하세요.
샘플 키의 개인 키는 아무도 갖고 있지 않아 그 정책은 절대 적용되지 않으므로, 샘플의 주소와 키를 내 것으로 바꾸세요.

### 주소가 응답하는 내용 {#what-the-address-answers}

주소는 base64 값 두 개로 된 JSON 객체로 응답해요. `policy`는 정책의 정확한 바이트이고, `signature`는 그 바이트의 Ed25519 서명이에요.
정책은 절대 줄어들지 않는 정수인 `serial`, 선택 사항인 시각 `expires`, 그리고 위의 키 중 원하는 것을 담은 JSON 객체예요.

```json
{ "serial": 1, "expires": "2027-06-30T00:00:00Z", "disableBrowser": true, "disableRemoteAccess": true }
```

OpenSSL 3으로 키를 만들고 정책에 서명하려면 다음과 같이 하세요.

```sh
openssl genpkey -algorithm ed25519 -out policy-signing.pem
# The value for policyKeys:
openssl pkey -in policy-signing.pem -pubout -outform DER | base64
# Sign policy.json exactly as served, and write the answer:
openssl pkeyutl -sign -inkey policy-signing.pem -rawin -in policy.json -out policy.sig
printf '{"policy":"%s","signature":"%s"}' "$(base64 < policy.json | tr -d '\n')" "$(base64 < policy.sig | tr -d '\n')" > answer.json
```

`answer.json`을 그 주소에서 제공하고, 서명 키는 관리하는 컴퓨터에 두지 마세요.
두 번째 키를 고정해 두면 공백 없이 새 키로 옮겨 갈 수 있어요.

### 각 컴퓨터가 읽는 방식 {#how-each-computer-reads-it}

각 컴퓨터는 Infinitary가 시작할 때, 그리고 그 뒤 `policyRefreshMinutes`마다 주소를 읽으며, 요청에는 컴퓨터나 사람을 알 수 있는 내용이 전혀 없어요.
프록시 없이 직접 연결하고, 리디렉션을 따르지 않아요.
고정한 키로 서명이 확인되고, 일련번호가 마지막으로 적용한 것보다 낮지 않고, 만료되지 않은 사본만 적용하며, 마지막으로 받은 올바른 사본을 보관해 주소에 닿을 수 없는 동안에도 `expires`까지 계속 적용해요.
첫 번째 올바른 사본을 받기 전, 그리고 응답의 서명이 잘못됐거나 더 오래됐거나 만료된 경우에는 주소를 읽을 수 없는 것으로 간주해 모든 부분을 꺼요.

단계적으로 배포하려면 컴퓨터 그룹마다 자기 주소를 지정한 프로파일이나 파일을 주세요.

## 관리되는 컴퓨터에서 보이는 것 {#what-people-see-on-a-managed-computer}

설정 → **일반**에는 관리하는 컴퓨터에서만 **조직에서 설정함**이 표시되고, 설정한 키마다 한 줄씩 그 키가 온 위치와 함께 나타나요.
그곳의 어떤 것도 앱에서 바꿀 수 없어요.
읽을 수 없는 위치, 그리고 이 버전이 모르는 키나 값은 각각 자기 줄을 따로 가져요.

<img class="picture-dark" src="/pictures/organization-policy-dark.webp" alt="설정의 일반에서 Infinitary 재설정과 공유 사이에 조직에서 설정함이 있는 화면. 작업 브라우저와 다른 기기에서의 연결이 모두 꺼짐이고, 구성 프로파일에서 설정됐어요." width="984" height="492" />
<img class="picture-light" src="/pictures/organization-policy-light.webp" alt="설정의 일반에서 Infinitary 재설정과 공유 사이에 조직에서 설정함이 있는 화면. 작업 브라우저와 다른 기기에서의 연결이 모두 꺼짐이고, 구성 프로파일에서 설정됐어요." width="984" height="492" />

- 선원들의 브라우저가 꺼져 있으면 작업에 **브라우저** 탭이 없고, 브라우저를 요청한 선원은 조직이 이를 껐다는 안내를 받아요.
  예전부터 보관된 웹사이트 로그인은 설정에 계속 표시되고, **제거**도 계속 제공돼요.
- 원격 접근이 꺼져 있으면 설정 → **기기**에 조직이 이를 껐다고 표시되고, 페어링할 방법은 제공되지 않아요.
  페어링된 기기는 목록에 남고, 정책이 풀리면 다시 페어링하지 않고 다시 연결돼요.
  그 사람의 iPhone이나 iPad에는 이 컴퓨터가 연락 닿지 않음으로 표시돼요.
- 진단이 꺼져 있으면 설정 → **일반**의 해당 줄에 스위치 대신 **꺼짐**과 그것을 설정한 위치가 표시돼요.
- 사용량 보고가 꺼져 있으면 설정 → **지능**의 해당 줄에도 같은 방식으로 **꺼짐**이 표시되고, 이미 저장된 연결에는 **제거**만 제공돼요.
- 승인 모드가 제한되어 있으면 설정 → **일반**의 **선원들의 동작**은 모든 모드를 보여 주지만 허용된 모드만 고를 수 있게 하고, 고른 모드가 허용되지 않으면 선원들이 어떤 모드로 일하는지 알려 줘요.
  **조직에서 설정함**에는 허용된 모드와 각 검토 목록에 든 규칙 수가 나와요.

일반의 나머지 항목은 [설정](/ko/settings/#general)을, 각 부분이 보내는 내용은 [컴퓨터 밖으로 나가는 것](/ko/what-leaves-your-computer/)을 보세요.

## 스위치가 다루지 않는 것 {#what-the-switches-leave-out}

- 선원의 셸은 Mac의 `open`이나 Linux의 `xdg-open`처럼 그 사람의 기본 브라우저를 여는 명령을 여전히 실행할 수 있어요.
- Claude 자체의 웹 가져오기·웹 검색 도구, 그리고 선원의 셸이 실행하는 네트워크 명령은 선원들의 브라우저가 꺼져 있어도 계속 작동해요.
- 그 사람이 여는 링크와 로그인은 계속 기본 브라우저에서 열려요.
- iPhone과 iPad 앱은 자체 정책을 읽지 않아요. 원격 접근이 꺼진 컴퓨터를 정책은 언급하지 않고 연락 닿지 않음으로 표시해요.
- 원격 접근이 꺼져 있어도 컴퓨터는 사용하는 AI 제공업체와 프로젝트가 있는 호스트에 계속 연결하고, 업데이트도 계속 확인해요.

## Infinitary는 자체 하네스예요 {#infinitary-is-its-own-harness}

Infinitary는 일등항해사와 선원들이 실행되는 하네스예요.
Infinitary는 다른 프로그램, 즉 Infinitary 안의 Pi와 그 사람이 설치한 Claude Code와 Antigravity 프로그램을 통해 모델을 실행하지만, 선원들을 각 프로그램 자체의 정책에 맡기지는 않아요.
선원들의 규칙은 한 곳, 이 페이지의 정책에서 설정하고, 작업이 어느 모델이나 제공자에서 실행되든 같은 규칙이 적용돼요.

### Claude Code나 Codex 정책 옮겨 오기 {#carry-over-a-claude-code-or-codex-policy}

아래의 각 항목은 함께 적힌 Claude Code나 Codex 설정에 해당하므로, 기존 정책을 여기서 다시 쓸 수 있어요.

- **규칙을 설정하는 곳**
  - Infinitary: 이 페이지의 정책으로, Mac 구성 프로파일, Windows 그룹 정책, 정책 파일 또는 정책 주소로 설정해요.
  - Claude Code: 관리형 설정으로, `managed-settings.json`, 기기 관리 프로파일, Windows 레지스트리 또는 서버 관리형 설정으로 설정해요.
  - Codex: `requirements.toml`과 관리형 구성.
- **여러 곳이 합쳐지는 방식**
  - Infinitary: 모든 곳 중 가장 엄격한 값이 우선하고, 읽을 수 없는 곳은 가장 엄격한 것으로 간주돼요.
  - Claude Code: 관리형 계층이 다른 모든 설정 계층보다 우선해요.
  - Codex: requirements가 구성에서 고를 수 있는 것을 제한해요.
- **허용되는 승인 모드**
  - Infinitary: `allowedApprovalModes`.
  - Claude Code: `permissions.disableBypassPermissionsMode`와 `permissions.disableAutoMode`.
  - Codex: `allowed_approval_policies`와 `allowed_approvals_reviewers`.
- **선원들이 사람에게 묻는 때**
  - Infinitary: **전체 권한**, **자동 검토**, **먼저 묻기** 중 하나인 **선원들의 동작**, 민감하거나 비용이 드는 일에 대한 카드, 그리고 모든 병합에 필요한 그 사람의 클릭.
  - Claude Code: 권한 모드(`defaultMode`)와 `ask` 규칙.
  - Codex: `approval_policy`.
- **자동 검토자의 규칙**
  - Infinitary: `autoReview`.
  - Claude Code: 같은 네 목록을 쓰는 `autoMode`.
  - Codex: Auto-review의 `guardian_policy_config`.
- **선원이 하는 각 동작**
  - Infinitary: 모든 모델에서 모든 동작 전에 하는 한 번의 확인으로, 선원 자신의 사본 안에서의 읽기와 편집은 실행되고 나머지는 승인 모드가 정해요.
  - Claude Code: `PreToolUse` 훅과 권한 규칙(`permissions.allow`, `ask`, `deny`).
  - Codex: 승인 정책과 샌드박스.
- **선원들이 건드릴 수 있는 것**
  - Infinitary: 각 선원은 프로젝트의 자기 사본에서 작업하고, Infinitary에는 자체 샌드박스가 없어요.
  - Claude Code: `sandbox`와 권한 규칙.
  - Codex: `allowed_permission_profiles` 또는 `allowed_sandbox_modes`.
- **연결하는 외부 도구**
  - Infinitary: 연동으로, 각 동작을 항상, 한 작업에서, 한 번만 허용하거나 매번 물어요.
  - Claude Code: `allowedMcpServers`와 `deniedMcpServers`.
  - Codex: `mcp_servers`.
- **선원들의 브라우저와 다른 기기에서의 연결**
  - Infinitary: `disableBrowser`와 `disableRemoteAccess`.
  - Claude Code와 Codex: 해당하는 것이 없어요.
- **실행되는 모델**
  - Infinitary: 그 사람이 연결한 계정과, 그중에서 Infinitary가 고르는 모델.
  - Claude Code: `model`과 `availableModels`.
  - Codex: `model`.
- **회사를 위한 사용량 기록**
  - Infinitary: 관리형 설정에 있는 Claude Code 보고 설정은 계속 보고하고, `disableUsageConnection`은 그 사람이 직접 설정한 보고를 꺼요.
  - Claude Code: `env` 보고 키와 `otelHeadersHelper`.
  - Codex: `otel`.

Codex의 requirements는 읽지 않아요. Codex 모델은 Pi를 통해 Infinitary 안에서 실행되고, 거기서는 이 페이지의 정책만 적용되기 때문이에요.
기존 Codex 정책은 여기서 다시 쓰세요. 다시 쓰기 전까지 Codex 모델은 이 페이지의 정책만 따라요.

### Claude Code와 Antigravity가 여전히 적용하는 것 {#what-claude-code-and-antigravity-still-enforce}

Infinitary가 모델을 실행할 때 거치는 프로그램 중 두 개는 자체 회사 정책을 가진 완전한 프로그램으로, Infinitary가 무엇을 요청하든 모든 대화 안에서 그 정책을 적용해요.
둘 중 하나에서 실행되는 모델은 이 페이지의 정책과 그 프로그램의 정책, 두 가지를 따르고, Pi를 거치는 모델은 이 페이지의 정책만 따라요.

- **Claude Code**는 모든 대화에서 관리형 설정을 읽어요. `deny`와 `ask` 규칙, 샌드박스, MCP 서버 목록, 자동 모드의 `autoMode` 규칙, 받아들이는 권한 모드예요.
  Infinitary는 그 설정이 허용하는 모드만 요청해요. 허용되면 권한 우회, 아니면 자동 모드, 그것도 아니면 먼저 묻기 모드이고, 이 모드에서는 읽기와 선원 자신의 사본 안에서의 편집을 뺀 모든 동작이 카드에서 그 사람의 허락을 기다려요.
  Claude Code가 사람에게 맡기려고 멈춰 둔 동작은 카드에서 그 사람이 허락한 뒤에만 실행돼요.
  Claude Code 정책이 자동 모드를 강제하면 Claude 자체의 검토자가 각 동작을 판단하고, 내 `autoReview` 규칙은 그 검토자에게 `autoMode` 설정으로 전달되며, Infinitary의 검토자에게는 따로 묻지 않으므로 검토가 두 번 겹치지 않아요.
  설정 → **일반**에는 권한 우회를 끄는 Claude Code 정책이 표시되고, Claude 선원이 어떤 모드로 일하는지 알려 줘요.
- **Antigravity**는 그 사람의 Google 계정과 Google 약관 아래에서 자체 에이전트 루프를 실행해요.
  모든 동작 전에 Infinitary에 묻고, Infinitary는 다른 모든 모델과 같은 확인으로, **자동 검토**에서는 자체 검토자를 써서 각각에 답해요.
  Antigravity가 스스로 거부한 동작은 계속 거부된 채로 남아요.

Infinitary는 어느 프로그램의 정책도 느슨하게 하지 않아요. 정책을 약하게 하는 설정을 넘기지 않고, 거부된 동작을 다른 방법으로 실행하지도 않아요.
