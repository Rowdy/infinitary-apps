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
title: 在你的组织中管理 Infinitary
description: 面向管理员。通过 Mac 配置描述文件、Windows 组策略或策略文件，在你管理的电脑上关闭船员的浏览器、远程访问、诊断以及个人自己的用量报告，并限制船员自行处理的范围。
---

本页面向运行 Infinitary 的电脑的管理员。
你设置的策略会在你管理的电脑上关闭 Infinitary 的部分功能，使用这台电脑的人和它所处理的项目都无法重新开启它们。
这不需要任何账户，也不需要我们的服务器：每台电脑都从只有管理员才能写入的位置读取策略。

## 你可以关闭什么 {#what-you-can-turn-off}

每项设置都是一个开关：`true` 会关闭对应的部分，`false` 或不写这个键则不关闭任何内容。

| 键 | `true` 关闭的内容 |
| --- | --- |
| `disableBrowser` | 船员的浏览器。任何任务都不会在自己的浏览器中打开网页，任务也没有“**浏览器**”标签页。已经打开的浏览器会关闭。 |
| `disableRemoteAccess` | 与其他设备之间的所有连接。手机、平板电脑和其他电脑都无法配对或连接，内置的 Tailscale、通过 SSH 的连接、保存在另一台电脑上的大副副本和手机通知都会停止。只有这台电脑自己的窗口和命令行能连到它的大副。 |
| `disableDiagnostics` | 诊断。Infinitary 不会保留或发送来自这台电脑或与它配对的手机的诊断，并会忘记它的安装 ID 和等待发送的事件。 |
| `disableUsageConnection` | 个人自己的用量报告。无法在设置中添加或编辑报告连接，已保存的连接不再发送任何内容，但仍提供“**移除**”。Claude Code 托管设置中的公司报告设置不属于这种连接，会继续报告。 |

每台电脑读取自己的策略。
任务在这个人的另一台电脑上运行时，会遵循两台电脑的策略中更严格的那一个，所以大副所在电脑上的策略，对它发往别处的工作同样有效。
诊断和用量报告连接只从大副所在的电脑发送，所以 `disableDiagnostics` 和 `disableUsageConnection` 在那台电脑上生效。

不认识某个键的 Infinitary 版本会在设置中列出它，但不会因它关闭任何内容。

## 审批模式和自动审查 {#approval-modes-and-automatic-review}

每个人都会在设置 → “**通用**”中选择“**船员操作**”：船员在没有得到他们同意的情况下能做多少事。
`allowedApprovalModes` 限制他们可以选择的模式，`autoReview` 则把你的组织的规则交给自动审查者。

| 模式 | 在设置中 | 一条命令、一次网络请求，或在船员自己的项目副本之外的编辑 |
| --- | --- | --- |
| `full` | “**完全访问**” | 运行。 |
| `auto` | “**自动审查**” | 审查者允许时运行。 |
| `ask` | “**先询问**” | 只有在这个人对一张指明这项确切操作的卡片表示同意后才运行，且只运行一次。 |

读取文件，以及在船员自己的项目副本中编辑，在每种模式下都会运行。
这个模式适用于船员使用的每个模型，无论由哪个服务商运行。

在没有任何位置设置 `allowedApprovalModes` 时，每种模式都允许，默认为“**完全访问**”。
一旦有位置设置了它，只有每个设置它的位置都列出的模式才保持允许。
如果一个模式都不剩，或者某个位置无法读取，就只允许 `ask`。
策略不允许的模式会显示在设置中，但无法选择；如果船员所选的模式不被允许，就会按比它更严格、离它最近的允许模式运行。

### 审查者的规则 {#the-reviewers-rules}

在“**自动审查**”下，审查者会在每项这样的操作运行前检查它。
它会读取这项操作、任务的目标、这个人自己的话、船员最近的工作以及这些规则，并信任项目自己的远程地址和项目托管处。
即使没有规则，它也会阻止客户或个人数据、机密或登录凭据被发往任何它不信任的地方，也会阻止这个人没有要求的登录、密码、验证码或多重验证步骤。
被阻止的操作只有在这个人在卡片上表示同意后才会运行。
审查失败或耗时超过 20 秒，同样会阻止这项操作。
审查者就是这个人在设置中选择的决策模型；当没有任何决策模型应答时，每项要审查的操作都会等待这个人的同意。

`autoReview` 用通俗的文字添加你的规则，放在 Claude Code 的 `autoMode` 设置所用的四个列表中：

| 列表 | 其中的规则 |
| --- | --- |
| `environment` | 向审查者介绍你的组织，例如它信任的仓库、域名和服务。 |
| `allow` | 指明审查者允许运行的操作。 |
| `soft_deny` | 指明它会阻止的操作，除非有 `allow` 规则或这个人自己的话涵盖它们；这个人的同意仍可以让其中一项运行。 |
| `hard_deny` | 指明它总是阻止的操作；任何同意都无法让其中一项运行。 |

所有位置的规则会合并在一起。
每个列表最多 64 条规则，所有列表加起来最多 16,000 个字符；超出时就不允许使用“**自动审查**”，因为规则永远不会被截断。

## 下载示例 {#download-the-samples}

每个示例都把四个开关设为 `true`，只允许“**自动审查**”和“**先询问**”，并在每个审查列表中给出一条示例规则。
删除某个键，或把某个开关设为 `false`，就会让对应的部分保持开启；请把示例规则换成你自己的规则。

- [Mac 配置描述文件](/policy/infinitary.mobileconfig)（`infinitary.mobileconfig`）
- [Windows 管理模板](/policy/Infinitary.admx)（`Infinitary.admx`）及[其英文语言文件](/policy/en-US/Infinitary.adml)（`en-US/Infinitary.adml`）
- [策略文件](/policy/managed-policy.json)（`managed-policy.json`），以及放在其 `managed-policy.d` 文件夹中的[策略地址文件](/policy/managed-policy.d/policy-address.json)

## 策略存放的位置 {#where-the-policy-lives}

Infinitary 会读取下面每个存有策略的位置，每次启动时读取一次，位置发生变化后 30 秒内再读取一次，无需重新启动。
这个人主文件夹中的任何内容，以及 Infinitary 自己的数据，都不会被当作策略读取。

| 电脑 | 位置 | 由谁写入 |
| --- | --- | --- |
| Mac | 一个配置描述文件，带有针对 `com.getinfinitary.infinitary` 的设置负载，macOS 会把它保存在 `/Library/Managed Preferences` 中 | 你的设备管理服务，或安装该描述文件的管理员 |
| Windows | `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Infinitary` 和 `HKEY_CURRENT_USER\SOFTWARE\Policies\Infinitary` | 组策略，或任何能导入管理模板或设置注册表值的管理工具 |
| Mac | `/Library/Application Support/Infinitary` 中的 `managed-policy.json` | 管理员 |
| Windows | `C:\ProgramData\Infinitary` 中的 `managed-policy.json` | 管理员 |
| Linux | `/etc/infinitary` 中的 `managed-policy.json` | 管理员 |

除了 `managed-policy.json`，`managed-policy.d` 文件夹中的每个 `.json` 文件也会被读取，所以你可以分几部分添加策略。

### 在 Mac 上 {#on-a-mac}

把 `infinitary.mobileconfig` 作为自定义描述文件上传到你的设备管理服务，并把它分配给你管理的 Mac。
描述文件的设置负载类型为 `com.getinfinitary.infinitary`，其中的键就是上面那些：每个开关是 `<true/>` 或 `<false/>`，`allowedApprovalModes` 是一个 `<array>`，其中每个模式是一个 `<string>`，`autoReview` 是一个 `<dict>`，它的键是列表名称，每个键的值是一个 `<array>`，其中每条规则是一个 `<string>`。
要在一台 Mac 上试用，请打开该文件，然后在“系统设置”→“**通用**”→“**设备管理**”中用管理员密码批准它。
为某个账户安装的描述文件只对该账户生效。

### 在 Windows 上 {#on-windows}

把 `Infinitary.admx` 复制到 `C:\Windows\PolicyDefinitions`，把 `Infinitary.adml` 复制到 `C:\Windows\PolicyDefinitions\en-US`，或者复制到你所在域的中央存储。
这些策略随后会出现在“**管理模板**”→“**Infinitary**”下，“计算机配置”和“用户配置”中都有。
“**已启用**”会写入值 `1`，关闭对应的部分；“**已禁用**”会写入 `0`，不关闭任何内容。
“**Limit the crew's approval modes**”每行填写一个允许的模式，“**Automatic review rules**”每行填写各列表的一条规则。
如果不用这些模板，也可以在任一策略注册表项下，自己把每个开关设为值为 `1` 的 `REG_DWORD`，把 `allowedApprovalModes` 设为由模式组成的 `REG_MULTI_SZ`，并把 `autoReview` 设为一个子项，其中每个列表各有一个以列表命名、由规则组成的 `REG_MULTI_SZ`。

### 在 Linux 上，或在任何电脑上用文件设置 {#on-linux-or-as-a-file-on-any-computer}

把 `managed-policy.json` 放到对应电脑系统的文件夹中，例如在 Linux 上：

```sh
sudo mkdir -p /etc/infinitary
sudo install -m 644 managed-policy.json /etc/infinitary/managed-policy.json
```

这个文件是一个由上述键组成的 JSON 对象：每个开关的值为 `true` 或 `false`，`allowedApprovalModes` 是由模式组成的数组，`autoReview` 是由四个列表组成的对象，每个列表都是由规则组成的数组。
请让这个文件夹及其中的文件只有管理员可以写入，因为任何能删除策略文件的人都能解除它。
在 Windows 上，请自己创建 `C:\ProgramData\Infinitary`，并只给标准用户读取权限，否则任何账户都可能创建这个文件夹，并拥有其中的内容。

## 最严格的值生效 {#the-strictest-value-wins}

当多个位置设置了同一个键时，最严格的值生效：只要有一个位置关闭了某个部分，它就是关闭的。
把某个键设为 `false` 的位置，永远不会重新开启另一个位置关闭的内容，所以解除一项设置的唯一办法，是从每个设置了它的位置删除它。
对于 `allowedApprovalModes`，只有每个设置了这个键的位置都列出的模式才保持允许；`autoReview` 则会合并所有位置的规则。

一个存有策略却无法完整读取的位置，例如不是有效 JSON 的文件，或类型不对的值，会被视为关闭了每个部分，并且只允许“**先询问**”。
设置会指出这个位置，方便你看清要修正哪里。

## 从你自己的地址提供策略 {#serve-the-policy-from-your-own-address}

你可以从自己的 HTTPS 地址提供策略，并用只有你持有的密钥签名，而不必每次都发送新的描述文件或文件。
电脑上的某个位置用三个键指定这个地址：

| 键 | 内容 |
| --- | --- |
| `policyAddress` | 地址，只能是 `https`，其中不含用户名或密码。 |
| `policyKeys` | 一到四个可以为策略签名的 Ed25519 公钥，采用 base64 编码。 |
| `policyRefreshMinutes` | 多久重新读取一次地址，从 15 到 1440 分钟；不写时为 60。 |

每个示例都带有这些键：在 Mac 描述文件中，删除它们前后那两行注释；在 Windows 上，启用“**Read the policy from an address**”；使用文件时，把 `policy-address.json` 添加到 `managed-policy.d`。
请把示例中的地址和密钥换成你自己的，因为没有人持有示例密钥的私钥部分，它的策略永远不会生效。

### 地址返回什么 {#what-the-address-answers}

这个地址返回一个包含两个 base64 值的 JSON 对象：`policy` 是策略的原始字节，`signature` 是这些字节的 Ed25519 签名。
策略是一个 JSON 对象，包含 `serial`（一个只增不减的整数）、可选的 `expires` 时间，以及上面的任意键：

```json
{ "serial": 1, "expires": "2027-06-30T00:00:00Z", "disableBrowser": true, "disableRemoteAccess": true }
```

用 OpenSSL 3 生成密钥并为策略签名：

```sh
openssl genpkey -algorithm ed25519 -out policy-signing.pem
# The value for policyKeys:
openssl pkey -in policy-signing.pem -pubout -outform DER | base64
# Sign policy.json exactly as served, and write the answer:
openssl pkeyutl -sign -inkey policy-signing.pem -rawin -in policy.json -out policy.sig
printf '{"policy":"%s","signature":"%s"}' "$(base64 < policy.json | tr -d '\n')" "$(base64 < policy.sig | tr -d '\n')" > answer.json
```

在这个地址提供 `answer.json`，并让签名密钥远离你管理的电脑。
固定第二个密钥，就能无缝切换到新密钥。

### 每台电脑如何读取 {#how-each-computer-reads-it}

每台电脑在 Infinitary 启动时读取这个地址，之后每隔 `policyRefreshMinutes` 读取一次，请求中不含任何能指明这台电脑或这个人的信息。
它直接连接，不经过代理，也不跟随重定向。
只有当某个固定的密钥验证了副本的签名、其序列号不低于上次应用的序列号且尚未过期时，它才会应用这个副本；它会保留最后一个有效副本，在地址无法访问时继续生效，直到其 `expires`。
在第一个有效副本到来之前，以及应答签名不对、较旧或已过期时，这个地址都被视为无法读取，也就是关闭了每个部分。

要分阶段推出，请给每组电脑一个指定其各自地址的描述文件或文件。

## 被管理的电脑上会看到什么 {#what-people-see-on-a-managed-computer}

只有在你管理的电脑上，设置 → “**通用**”才会显示“**由你的组织设置**”，你设置的每个键各占一行，并标明它来自哪个位置。
这里的任何内容都无法在应用中更改。
无法读取的位置，以及这个版本不认识的键或值，都会各自占一行。

<img class="picture-dark" src="/pictures/organization-policy-dark.webp" alt="设置的“通用”，“由你的组织设置”位于“重置 Infinitary”和“共享”之间：“任务浏览器”和“来自其他设备的连接”都显示“关闭”，来自配置描述文件。" width="984" height="492" />
<img class="picture-light" src="/pictures/organization-policy-light.webp" alt="设置的“通用”，“由你的组织设置”位于“重置 Infinitary”和“共享”之间：“任务浏览器”和“来自其他设备的连接”都显示“关闭”，来自配置描述文件。" width="984" height="492" />

- 船员的浏览器关闭后，任务没有“**浏览器**”标签页，请求浏览器的船员会被告知你的组织已关闭它。
  之前保留的网站登录仍会列在设置中，并且仍提供“**移除**”。
- 远程访问关闭后，设置 → “**设备**”会说明你的组织已关闭它，并且不提供任何配对方式。
  已配对的设备仍会列出，策略解除后会重新连接，无需再次配对。
  这个人的 iPhone 或 iPad 会把这台电脑显示为无法联系。
- 诊断关闭后，它在设置 → “**通用**”中的那一行会显示“**关闭**”以及设置它的位置，取代开关。
- 用量报告关闭后，它在设置 → “**智能**”中的那一行同样显示“**关闭**”，对于已保存的连接只提供“**移除**”。
- 审批模式受到限制后，设置 → “**通用**”中的“**船员操作**”会列出每种模式，但只让这个人选择允许的模式；如果所选模式不被允许，它会说明船员按哪种模式运行。
  “**由你的组织设置**”会列出允许的模式，以及每个审查列表中有多少条规则。

“通用”的其余内容请参阅[设置](/zh-hans/settings/#general)，每个部分发送什么请参阅[哪些内容会离开你的电脑](/zh-hans/what-leaves-your-computer/)。

## 这些开关不涵盖的内容 {#what-the-switches-leave-out}

- 船员的 shell 仍然可以运行打开这个人默认浏览器的命令，例如 Mac 上的 `open` 或 Linux 上的 `xdg-open`。
- 船员的浏览器关闭后，Claude 自己的网页获取和网页搜索工具，以及船员的 shell 运行的任何网络命令，都会继续工作。
- 这个人打开的链接和登录仍会在其默认浏览器中打开。
- iPhone 和 iPad 应用不读取自己的策略：它会把远程访问已关闭的电脑显示为无法联系，但不会提到策略。
- 远程访问关闭后，这台电脑仍会连接你使用的 AI 提供商和项目托管处，也仍会检查更新。

## Infinitary 就是它自己的运行环境 {#infinitary-is-its-own-harness}

Infinitary 是它的大副和船员运行所在的运行环境。
它通过其他程序运行模型——Infinitary 内置的 Pi，以及这个人安装的 Claude Code 和 Antigravity 程序——但不会把船员交给每个程序自己的策略去管。
你在一个地方设置船员的规则，也就是本页的策略，无论任务在哪个模型或服务商上运行，都遵循同样的规则。

### 沿用 Claude Code 或 Codex 的策略 {#carry-over-a-claude-code-or-codex-policy}

下面每个控制项都对应它旁边的 Claude Code 或 Codex 设置，所以现有的策略可以在这里重新写一遍。

- **在哪里设置规则**
  - Infinitary：本页的策略，形式可以是 Mac 配置描述文件、Windows 组策略、策略文件或策略地址。
  - Claude Code：托管设置，形式可以是 `managed-settings.json`、设备管理描述文件、Windows 注册表或服务器托管设置。
  - Codex：`requirements.toml` 和托管配置。
- **各个位置如何组合**
  - Infinitary：所有位置中最严格的值生效，无法读取的位置算作最严格。
  - Claude Code：托管层级高于其他所有设置层级。
  - Codex：要求会限制配置可以选择的内容。
- **允许哪些审批模式**
  - Infinitary：`allowedApprovalModes`。
  - Claude Code：`permissions.disableBypassPermissionsMode` 和 `permissions.disableAutoMode`。
  - Codex：`allowed_approval_policies` 和 `allowed_approvals_reviewers`。
- **船员何时询问人**
  - Infinitary：“**船员操作**”，即“**完全访问**”“**自动审查**”和“**先询问**”之一；任何敏感或有费用的事都会发一张卡片；每次合并都要由人点击。
  - Claude Code：权限模式（`defaultMode`）和 `ask` 规则。
  - Codex：`approval_policy`。
- **自动审查者的规则**
  - Infinitary：`autoReview`。
  - Claude Code：`autoMode`，使用同样的四个列表。
  - Codex：Auto-review 的 `guardian_policy_config`。
- **船员执行的每项操作**
  - Infinitary：在每个模型上，每项操作前都有一次检查，船员自己副本中的读取和编辑会运行，其余由审批模式决定。
  - Claude Code：`PreToolUse` 钩子和权限规则（`permissions.allow`、`ask` 和 `deny`）。
  - Codex：审批策略和沙盒。
- **船员可以触及什么**
  - Infinitary：每个船员都在自己的项目副本中工作，Infinitary 没有自己的沙盒。
  - Claude Code：`sandbox` 和权限规则。
  - Codex：`allowed_permission_profiles` 或 `allowed_sandbox_modes`。
- **可以连接哪些外部工具**
  - Infinitary：集成，每项操作可以始终允许、在一个任务中允许、允许一次，或每次都询问。
  - Claude Code：`allowedMcpServers` 和 `deniedMcpServers`。
  - Codex：`mcp_servers`。
- **船员的浏览器和来自其他设备的连接**
  - Infinitary：`disableBrowser` 和 `disableRemoteAccess`。
  - Claude Code 和 Codex：没有对应的设置。
- **运行哪个模型**
  - Infinitary：这个人连接的账户，以及 Infinitary 在其中挑选的模型。
  - Claude Code：`model` 和 `availableModels`。
  - Codex：`model`。
- **给你公司的用量记录**
  - Infinitary：托管设置中的 Claude Code 报告设置会继续报告，`disableUsageConnection` 会关闭这个人自己的报告。
  - Claude Code：`env` 报告键和 `otelHeadersHelper`。
  - Codex：`otel`。

Codex 的要求不会被读取：Codex 模型通过 Pi 在 Infinitary 中运行，在那里本页的策略是唯一的策略。
请在这里重新写出现有的 Codex 策略；在你这样做之前，Codex 模型只遵循本页的策略。

### Claude Code 和 Antigravity 仍会执行的规则 {#what-claude-code-and-antigravity-still-enforce}

Infinitary 用来运行模型的程序中，有两个是完整的程序，带有自己的公司策略，无论 Infinitary 提出什么要求，它们都会在每个会话中执行这些策略。
在这两个程序上运行的模型要遵循两份策略，即本页的策略和它所在程序的策略；通过 Pi 运行的模型只遵循本页的策略。

- **Claude Code** 在每个会话中都会读取它的托管设置：它的 `deny` 和 `ask` 规则、沙盒、MCP 服务器列表、自动模式的 `autoMode` 规则，以及它接受的权限模式。
  Infinitary 只会向它请求这些设置允许的模式：允许时使用权限绕过，否则使用自动模式，再否则使用先询问模式；在先询问模式下，除了在船员自己副本中的读取或编辑，每项操作都要等这个人在卡片上同意。
  Claude Code 留给人决定的操作，只有在这个人在卡片上同意后才会运行。
  当你的 Claude Code 策略强制使用自动模式时，由 Claude 自己的审查者决定每项操作，你的 `autoReview` 规则会作为它的 `autoMode` 设置传给它，Infinitary 的审查者不会再被询问，所以两次审查永远不会叠加。
  设置 → “**通用**”会指出关闭了权限绕过的 Claude Code 策略，并说明 Claude 船员以哪种模式工作。
- **Antigravity** 在这个人的 Google 账户和 Google 的条款下运行它自己的智能体循环。
  它在每项操作前都会询问 Infinitary，Infinitary 用与其他所有模型相同的检查来答复每一项，在“**自动审查**”下使用自己的审查者。
  Antigravity 自己拒绝的操作仍会被拒绝。

Infinitary 永远不会放宽任一程序的策略：它不会传递任何削弱策略的设置，也绝不会换一种方式运行被拒绝的操作。
