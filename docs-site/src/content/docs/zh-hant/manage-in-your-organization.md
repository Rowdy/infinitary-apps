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
title: 在你的組織中管理 Infinitary
description: 給管理員看的。透過 Mac 設定描述檔、Windows 群組原則或原則檔案，在你管理的電腦上關閉船員的瀏覽器、遠端存取、診斷，以及個人自己的用量回報，並限制船員自行處理的範圍。
---

這一頁寫給執行 Infinitary 的電腦的管理員。
你設定的原則會在你管理的電腦上關閉 Infinitary 的部分功能，使用這台電腦的人和它處理的專案都無法再把它們打開。
這不需要任何帳號，也不需要我們的伺服器：每台電腦都從只有管理員能寫入的地方讀取原則。

## 你可以關閉什麼 {#what-you-can-turn-off}

每項設定都是一個開關：`true` 會關閉對應的部分，`false` 或不寫這個鍵則不會關閉任何東西。

| 鍵 | `true` 關閉的內容 |
| --- | --- |
| `disableBrowser` | 船員的瀏覽器。任何任務都不會在自己的瀏覽器裡開啟網頁，任務也沒有 **瀏覽器** 分頁。已經開啟的瀏覽器會關閉。 |
| `disableRemoteAccess` | 和其他裝置之間的所有連線。手機、平板和其他電腦都無法配對或連線，內建的 Tailscale、透過 SSH 的連線、保存在另一台電腦上的大副副本和手機通知都會停止。只有這台電腦自己的視窗和命令列能連到它的大副。 |
| `disableDiagnostics` | 診斷。Infinitary 不會保留或傳送來自這台電腦或與它配對的手機的診斷，並會忘記它的安裝 ID 和等待傳送的事件。 |
| `disableUsageConnection` | 個人自己的用量回報。無法在設定中新增或編輯回報連線，已儲存的連線不再傳送任何內容，但仍提供 **移除**。Claude Code 受管理設定中的公司回報設定不屬於這種連線，會繼續回報。 |

每台電腦讀取自己的原則。
任務在這個人的另一台電腦上執行時，會遵循兩台電腦的原則中較嚴格的那一個，所以大副所在電腦上的原則，對它送到別處的工作同樣有效。
診斷和用量回報連線只從大副所在的電腦傳送，所以 `disableDiagnostics` 和 `disableUsageConnection` 在那台電腦上生效。

不認識某個鍵的 Infinitary 版本會在設定中列出它，但不會因它關閉任何東西。

## 核准模式和自動審查 {#approval-modes-and-automatic-review}

每個人都會在設定 → **一般** 中選擇 **船員操作**：船員在沒有得到他們同意的情況下能做多少事。
`allowedApprovalModes` 限制他們可以選擇的模式，`autoReview` 則把你的組織的規則交給自動審查者。

| 模式 | 在設定中 | 一個指令、一次網路要求，或在船員自己的專案副本之外的編輯 |
| --- | --- | --- |
| `full` | **完整存取** | 執行。 |
| `auto` | **自動審查** | 審查者允許時執行。 |
| `ask` | **先問過你** | 只有在這個人對一張指明這項確切操作的卡片表示同意後才執行，而且只執行一次。 |

讀取檔案，以及在船員自己的專案副本中編輯，在每種模式下都會執行。
這個模式適用於船員使用的每個模型，不論由哪個供應商執行。

在沒有任何位置設定 `allowedApprovalModes` 時，每種模式都允許，預設為 **完整存取**。
一旦有位置設定了它，只有每個設定它的位置都列出的模式才會保持允許。
如果一個模式都不剩，或某個位置無法讀取，就只允許 `ask`。
原則不允許的模式會顯示在設定中，但無法選擇；如果船員所選的模式不被允許，就會依照比它更嚴格、離它最近的允許模式執行。

### 審查者的規則 {#the-reviewers-rules}

在 **自動審查** 下，審查者會在每項這樣的操作執行前檢查它。
它會讀取這項操作、任務的目標、這個人自己的話、船員最近的工作以及這些規則，並信任專案自己的遠端位置和專案所在處。
即使沒有規則，它也會阻止客戶或個人資料、機密或登入憑證被送往任何它不信任的地方，也會阻止這個人沒有要求的登入、密碼、驗證碼或多重要素驗證步驟。
被阻止的操作只有在這個人在卡片上表示同意後才會執行。
審查失敗或耗時超過 20 秒，同樣會阻止這項操作。
審查者就是這個人在設定中選擇的決策模型；當沒有任何決策模型回應時，每項要審查的操作都會等待這個人的同意。

`autoReview` 用淺白的文字加入你的規則，放在 Claude Code 的 `autoMode` 設定所用的四個清單中：

| 清單 | 其中的規則 |
| --- | --- |
| `environment` | 向審查者介紹你的組織，例如它信任的存放庫、網域和服務。 |
| `allow` | 指明審查者允許執行的操作。 |
| `soft_deny` | 指明它會阻止的操作，除非有 `allow` 規則或這個人自己的話涵蓋它們；這個人的同意仍可以讓其中一項執行。 |
| `hard_deny` | 指明它一律阻止的操作；任何同意都無法讓其中一項執行。 |

所有位置的規則會合併在一起。
每個清單最多 64 條規則，所有清單加起來最多 16,000 個字元；超過時就不允許使用 **自動審查**，因為規則永遠不會被截斷。

## 下載範例 {#download-the-samples}

每個範例都把四個開關設為 `true`，只允許 **自動審查** 和 **先問過你**，並在每個審查清單中提供一條範例規則。
刪除某個鍵，或把某個開關設為 `false`，對應的部分就會保持開啟；請把範例規則換成你自己的規則。

- [Mac 設定描述檔](/policy/infinitary.mobileconfig)（`infinitary.mobileconfig`）
- [Windows 系統管理範本](/policy/Infinitary.admx)（`Infinitary.admx`）和[它的英文語言檔](/policy/en-US/Infinitary.adml)（`en-US/Infinitary.adml`）
- [原則檔案](/policy/managed-policy.json)（`managed-policy.json`），以及放在它的 `managed-policy.d` 資料夾裡的[原則位址檔案](/policy/managed-policy.d/policy-address.json)

## 原則存放的位置 {#where-the-policy-lives}

Infinitary 會讀取下面每個存有原則的位置，每次啟動時讀取一次，位置有變更後 30 秒內再讀取一次，不必重新啟動。
這個人個人資料夾裡的任何東西，以及 Infinitary 自己的資料，都不會被當成原則讀取。

| 電腦 | 位置 | 由誰寫入 |
| --- | --- | --- |
| Mac | 一個設定描述檔，帶有針對 `com.getinfinitary.infinitary` 的設定承載資料，macOS 會把它保存在 `/Library/Managed Preferences` 中 | 你的裝置管理服務，或安裝這個描述檔的管理員 |
| Windows | `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Infinitary` 和 `HKEY_CURRENT_USER\SOFTWARE\Policies\Infinitary` | 群組原則，或任何能匯入系統管理範本或設定登錄值的管理工具 |
| Mac | `/Library/Application Support/Infinitary` 中的 `managed-policy.json` | 管理員 |
| Windows | `C:\ProgramData\Infinitary` 中的 `managed-policy.json` | 管理員 |
| Linux | `/etc/infinitary` 中的 `managed-policy.json` | 管理員 |

除了 `managed-policy.json`，`managed-policy.d` 資料夾中的每個 `.json` 檔案也會被讀取，所以你可以分成幾部分加入原則。

### 在 Mac 上 {#on-a-mac}

把 `infinitary.mobileconfig` 當作自訂描述檔上傳到你的裝置管理服務，並把它指派給你管理的 Mac。
描述檔的設定承載資料類型是 `com.getinfinitary.infinitary`，其中的鍵就是上面那些：每個開關是 `<true/>` 或 `<false/>`，`allowedApprovalModes` 是一個 `<array>`，其中每個模式是一個 `<string>`，`autoReview` 是一個 `<dict>`，它的鍵是清單名稱，每個鍵的值是一個 `<array>`，其中每條規則是一個 `<string>`。
要在一台 Mac 上試用，請打開這個檔案，然後在「系統設定」→ **一般** → **裝置管理** 中用管理員密碼核准它。
為某個帳號安裝的描述檔只對那個帳號生效。

### 在 Windows 上 {#on-windows}

把 `Infinitary.admx` 複製到 `C:\Windows\PolicyDefinitions`，把 `Infinitary.adml` 複製到 `C:\Windows\PolicyDefinitions\en-US`，或是複製到你網域的中央存放區。
這些原則接著會出現在 **系統管理範本** → **Infinitary** 底下，「電腦設定」和「使用者設定」裡都有。
**已啟用** 會寫入值 `1`，關閉對應的部分；**已停用** 會寫入 `0`，不會關閉任何東西。
**Limit the crew's approval modes** 每行填入一個允許的模式，**Automatic review rules** 每行填入各清單的一條規則。
如果不用這些範本，也可以在任一原則登錄機碼底下，自己把每個開關設成值為 `1` 的 `REG_DWORD`，把 `allowedApprovalModes` 設成由模式組成的 `REG_MULTI_SZ`，並把 `autoReview` 設成一個子機碼，其中每個清單各有一個以清單命名、由規則組成的 `REG_MULTI_SZ`。

### 在 Linux 上，或在任何電腦上用檔案設定 {#on-linux-or-as-a-file-on-any-computer}

把 `managed-policy.json` 放到對應電腦系統的資料夾中，例如在 Linux 上：

```sh
sudo mkdir -p /etc/infinitary
sudo install -m 644 managed-policy.json /etc/infinitary/managed-policy.json
```

這個檔案是一個由上述鍵組成的 JSON 物件：每個開關的值都是 `true` 或 `false`，`allowedApprovalModes` 是由模式組成的陣列，`autoReview` 是由四個清單組成的物件，每個清單都是由規則組成的陣列。
請讓這個資料夾和裡面的檔案只有管理員能寫入，因為任何能刪除原則檔案的人都能解除它。
在 Windows 上，請自己建立 `C:\ProgramData\Infinitary`，並只給標準使用者讀取權限，否則任何帳號都可能建立這個資料夾，並擁有裡面的內容。

## 最嚴格的值優先 {#the-strictest-value-wins}

當多個位置設定了同一個鍵時，最嚴格的值優先：只要有一個位置關閉了某個部分，它就是關閉的。
把某個鍵設為 `false` 的位置，永遠不會重新打開另一個位置關閉的東西，所以解除一項設定的唯一方法，是從每個設定了它的位置刪除它。
對於 `allowedApprovalModes`，只有每個設定了這個鍵的位置都列出的模式才會保持允許；`autoReview` 則會合併所有位置的規則。

一個存有原則卻無法完整讀取的位置，例如不是有效 JSON 的檔案，或類型不對的值，會被當成關閉了每個部分，並且只允許 **先問過你**。
設定會指出這個位置，讓你知道要修正哪裡。

## 從你自己的位址提供原則 {#serve-the-policy-from-your-own-address}

你可以從自己的 HTTPS 位址提供原則，並用只有你持有的金鑰簽署，不必每次都傳送新的描述檔或檔案。
電腦上的某個位置用三個鍵指定這個位址：

| 鍵 | 內容 |
| --- | --- |
| `policyAddress` | 位址，只能是 `https`，裡面不含使用者名稱或密碼。 |
| `policyKeys` | 一到四個可以簽署原則的 Ed25519 公開金鑰，以 base64 編碼。 |
| `policyRefreshMinutes` | 多久重新讀取一次位址，從 15 到 1440 分鐘；不寫時為 60。 |

每個範例都帶有這些鍵：在 Mac 描述檔中，刪除它們前後那兩行註解；在 Windows 上，啟用 **Read the policy from an address**；使用檔案時，把 `policy-address.json` 加到 `managed-policy.d`。
請把範例中的位址和金鑰換成你自己的，因為沒有人持有範例金鑰的私密金鑰，它的原則永遠不會生效。

### 位址回應什麼 {#what-the-address-answers}

這個位址回應一個包含兩個 base64 值的 JSON 物件：`policy` 是原則的原始位元組，`signature` 是這些位元組的 Ed25519 簽章。
原則是一個 JSON 物件，包含 `serial`（一個只增不減的整數）、選用的 `expires` 時間，以及上面的任何鍵：

```json
{ "serial": 1, "expires": "2027-06-30T00:00:00Z", "disableBrowser": true, "disableRemoteAccess": true }
```

用 OpenSSL 3 產生金鑰並簽署原則：

```sh
openssl genpkey -algorithm ed25519 -out policy-signing.pem
# The value for policyKeys:
openssl pkey -in policy-signing.pem -pubout -outform DER | base64
# Sign policy.json exactly as served, and write the answer:
openssl pkeyutl -sign -inkey policy-signing.pem -rawin -in policy.json -out policy.sig
printf '{"policy":"%s","signature":"%s"}' "$(base64 < policy.json | tr -d '\n')" "$(base64 < policy.sig | tr -d '\n')" > answer.json
```

在這個位址提供 `answer.json`，並讓簽署金鑰遠離你管理的電腦。
固定第二把金鑰，就能無縫換成新的金鑰。

### 每台電腦怎麼讀取 {#how-each-computer-reads-it}

每台電腦在 Infinitary 啟動時讀取這個位址，之後每隔 `policyRefreshMinutes` 讀取一次，要求中不含任何能指出這台電腦或這個人的資訊。
它直接連線，不經過 Proxy，也不跟隨重新導向。
只有在某把固定的金鑰驗證了副本的簽章、它的序號不低於上次套用的序號，而且尚未過期時，它才會套用這個副本；它會保留最後一個有效副本，在位址無法連線時繼續生效，直到它的 `expires`。
在第一個有效副本到來之前，以及回應的簽章不對、較舊或已過期時，這個位址都會被當成無法讀取，也就是關閉了每個部分。

要分階段推出，請給每組電腦一個指定各自位址的描述檔或檔案。

## 受管理的電腦上會看到什麼 {#what-people-see-on-a-managed-computer}

只有在你管理的電腦上，設定 → **一般** 才會顯示 **由你的組織設定**，你設定的每個鍵各佔一列，並標出它來自哪個位置。
這裡的任何內容都無法在 App 中更改。
無法讀取的位置，以及這個版本不認識的鍵或值，都會各自佔一列。

<img class="picture-dark" src="/pictures/organization-policy-dark.webp" alt="設定的「一般」，「由你的組織設定」位於「重設 Infinitary」和「分享」之間：「任務瀏覽器」和「來自其他裝置的連線」都顯示「關閉」，來自設定描述檔。" width="984" height="492" />
<img class="picture-light" src="/pictures/organization-policy-light.webp" alt="設定的「一般」，「由你的組織設定」位於「重設 Infinitary」和「分享」之間：「任務瀏覽器」和「來自其他裝置的連線」都顯示「關閉」，來自設定描述檔。" width="984" height="492" />

- 船員的瀏覽器關閉後，任務沒有 **瀏覽器** 分頁，要求使用瀏覽器的船員會被告知你的組織已關閉它。
  之前保留的網站登入仍會列在設定中，而且仍提供 **移除**。
- 遠端存取關閉後，設定 → **裝置** 會說明你的組織已關閉它，並且不提供任何配對方式。
  已配對的裝置仍會列出，原則解除後會重新連線，不必再次配對。
  這個人的 iPhone 或 iPad 會把這台電腦顯示為連絡不上。
- 診斷關閉後，它在設定 → **一般** 中的那一列會顯示 **關閉** 以及設定它的位置，取代開關。
- 用量回報關閉後，它在設定 → **智慧等級** 中的那一列同樣顯示 **關閉**，對已儲存的連線只提供 **移除**。
- 核准模式受到限制後，設定 → **一般** 中的 **船員操作** 會列出每種模式，但只讓這個人選擇允許的模式；如果所選模式不被允許，它會說明船員依照哪種模式執行。
  **由你的組織設定** 會列出允許的模式，以及每個審查清單中有多少條規則。

「一般」的其他內容請看 [設定](/zh-hant/settings/#general)，每個部分會傳送什麼請看 [哪些東西會離開你的電腦](/zh-hant/what-leaves-your-computer/)。

## 這些開關沒有涵蓋的內容 {#what-the-switches-leave-out}

- 船員的 shell 仍然可以執行打開這個人預設瀏覽器的指令，例如 Mac 上的 `open` 或 Linux 上的 `xdg-open`。
- 船員的瀏覽器關閉後，Claude 自己的網頁擷取和網頁搜尋工具，以及船員的 shell 執行的任何網路指令，都會繼續運作。
- 這個人打開的連結和登入仍會在他的預設瀏覽器中開啟。
- iPhone 和 iPad App 不會讀取自己的原則：它會把遠端存取已關閉的電腦顯示為連絡不上，但不會提到原則。
- 遠端存取關閉後，這台電腦仍會連到你使用的 AI 供應商和專案所在處，也仍會檢查更新。

## Infinitary 就是它自己的執行環境 {#infinitary-is-its-own-harness}

Infinitary 是它的大副和船員執行時所在的執行環境。
它透過其他程式執行模型——Infinitary 內建的 Pi，以及這個人安裝的 Claude Code 和 Antigravity 程式——但不會把船員交給每個程式自己的原則去管。
你在一個地方設定船員的規則，也就是本頁的原則，不論任務在哪個模型或供應商上執行，都遵循同樣的規則。

### 沿用 Claude Code 或 Codex 的原則 {#carry-over-a-claude-code-or-codex-policy}

下面每個控制項都對應它旁邊的 Claude Code 或 Codex 設定，所以現有的原則可以在這裡重新寫一遍。

- **在哪裡設定規則**
  - Infinitary：本頁的原則，形式可以是 Mac 設定描述檔、Windows 群組原則、原則檔案或原則位址。
  - Claude Code：受管理的設定，形式可以是 `managed-settings.json`、裝置管理描述檔、Windows 登錄或伺服器管理的設定。
  - Codex：`requirements.toml` 和受管理的組態。
- **各個位置如何組合**
  - Infinitary：所有位置中最嚴格的值優先，無法讀取的位置算作最嚴格。
  - Claude Code：受管理的層級高於其他所有設定層級。
  - Codex：需求會限制組態可以選擇的內容。
- **允許哪些核准模式**
  - Infinitary：`allowedApprovalModes`。
  - Claude Code：`permissions.disableBypassPermissionsMode` 和 `permissions.disableAutoMode`。
  - Codex：`allowed_approval_policies` 和 `allowed_approvals_reviewers`。
- **船員何時詢問人**
  - Infinitary：**船員操作**，也就是 **完整存取**、**自動審查** 和 **先問過你** 之一；任何敏感或有費用的事都會發一張卡片；每次合併都要由人點按。
  - Claude Code：權限模式（`defaultMode`）和 `ask` 規則。
  - Codex：`approval_policy`。
- **自動審查者的規則**
  - Infinitary：`autoReview`。
  - Claude Code：`autoMode`，使用同樣的四個清單。
  - Codex：Auto-review 的 `guardian_policy_config`。
- **船員執行的每項操作**
  - Infinitary：在每個模型上，每項操作前都有一次檢查，船員自己副本中的讀取和編輯會執行，其餘由核准模式決定。
  - Claude Code：`PreToolUse` 掛鉤和權限規則（`permissions.allow`、`ask` 和 `deny`）。
  - Codex：核准原則和沙盒。
- **船員可以碰觸什麼**
  - Infinitary：每位船員都在自己的專案副本中工作，Infinitary 沒有自己的沙盒。
  - Claude Code：`sandbox` 和權限規則。
  - Codex：`allowed_permission_profiles` 或 `allowed_sandbox_modes`。
- **可以連到哪些外部工具**
  - Infinitary：整合，每項操作可以一律允許、在一項任務中允許、允許一次，或每次都詢問。
  - Claude Code：`allowedMcpServers` 和 `deniedMcpServers`。
  - Codex：`mcp_servers`。
- **船員的瀏覽器和來自其他裝置的連線**
  - Infinitary：`disableBrowser` 和 `disableRemoteAccess`。
  - Claude Code 和 Codex：沒有對應的設定。
- **執行哪個模型**
  - Infinitary：這個人連結的帳號，以及 Infinitary 在其中挑選的模型。
  - Claude Code：`model` 和 `availableModels`。
  - Codex：`model`。
- **給你公司的用量記錄**
  - Infinitary：受管理設定中的 Claude Code 回報設定會繼續回報，`disableUsageConnection` 會關閉這個人自己的回報。
  - Claude Code：`env` 回報鍵和 `otelHeadersHelper`。
  - Codex：`otel`。

Codex 的需求不會被讀取：Codex 模型透過 Pi 在 Infinitary 中執行，在那裡本頁的原則是唯一的原則。
請在這裡重新寫出現有的 Codex 原則；在你這麼做之前，Codex 模型只遵循本頁的原則。

### Claude Code 和 Antigravity 仍會執行的規則 {#what-claude-code-and-antigravity-still-enforce}

Infinitary 用來執行模型的程式中，有兩個是完整的程式，帶有自己的公司原則，不論 Infinitary 提出什麼要求，它們都會在每個對話中執行這些原則。
在這兩個程式上執行的模型要遵循兩份原則，也就是本頁的原則和它所在程式的原則；透過 Pi 執行的模型只遵循本頁的原則。

- **Claude Code** 在每個對話中都會讀取它的受管理設定：它的 `deny` 和 `ask` 規則、沙盒、MCP 伺服器清單、自動模式的 `autoMode` 規則，以及它接受的權限模式。
  Infinitary 只會向它要求這些設定允許的模式：允許時使用略過權限，否則使用自動模式，再不然就使用先詢問模式；在先詢問模式下，除了在船員自己副本中的讀取或編輯，每項操作都要等這個人在卡片上同意。
  Claude Code 留給人決定的操作，只有在這個人在卡片上同意後才會執行。
  當你的 Claude Code 原則強制使用自動模式時，由 Claude 自己的審查者決定每項操作，你的 `autoReview` 規則會當作它的 `autoMode` 設定傳給它，Infinitary 的審查者不會再被詢問，所以兩次審查永遠不會疊加。
  設定 → **一般** 會指出關閉了略過權限的 Claude Code 原則，並說明 Claude 船員以哪種模式工作。
- **Antigravity** 在這個人的 Google 帳號和 Google 的條款下執行它自己的代理程式迴圈。
  它在每項操作前都會詢問 Infinitary，Infinitary 用與其他所有模型相同的檢查來回覆每一項，在 **自動審查** 下使用自己的審查者。
  Antigravity 自己拒絕的操作仍會被拒絕。

Infinitary 永遠不會放寬任一程式的原則：它不會傳遞任何削弱原則的設定，也絕不會換一種方式執行被拒絕的操作。
