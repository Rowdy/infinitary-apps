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
title: 組織で Infinitary を管理する
description: 管理者向け。管理するコンピューターで、乗組員のブラウザ、リモートアクセス、診断、各自の使用量レポートをオフにし、乗組員が自分だけで行える範囲を制限します。Mac のプロファイル、Windows のグループ ポリシー、またはポリシーファイルを使います。
---

このページは、Infinitary が動くコンピューターの管理者向けです。
設定したポリシーは、管理するコンピューターで Infinitary の一部をオフにし、そのコンピューターを使う人も、そこで作業するプロジェクトも、それをオンに戻せません。
そのために必要なアカウントや私たちのサーバーはありません。各コンピューターは、管理者だけが書き込める場所からポリシーを読み取ります。

## オフにできるもの {#what-you-can-turn-off}

各設定はスイッチです。`true` はその部分をオフにし、`false` または省略した場合は何もオフにしません。

| キー | `true` でオフになるもの |
| --- | --- |
| `disableBrowser` | 乗組員のブラウザ。どのタスクも自分のブラウザで Web ページを開かず、タスクに **ブラウザ** タブはありません。すでに開いているブラウザは閉じます。 |
| `disableRemoteAccess` | ほかのデバイスとのすべての接続。スマートフォン、タブレット、ほかのコンピューターはペアリングも接続もできず、内蔵の Tailscale、SSH での接続、別のコンピューターに置いた一等航海士のコピー、スマートフォンへの通知も止まります。一等航海士に届くのは、このコンピューター自身のウインドウとコマンドラインだけです。 |
| `disableDiagnostics` | 診断。Infinitary はこのコンピューターからも、ペアリングしたスマートフォンからも診断を保存も送信もせず、インストール ID と送信待ちのイベントを消去します。 |
| `disableUsageConnection` | その人自身の使用量レポート。設定でレポート接続を追加も編集もできず、保存済みの接続は何も送りませんが、**削除** は引き続き表示されます。Claude Code の管理対象設定にある会社のレポート設定はこの接続ではなく、引き続き報告します。 |

各コンピューターは自分のポリシーを読み取ります。
タスクがその人の別のコンピューターで実行されるときは、2 台のコンピューターのポリシーのうち厳しいほうに従うので、一等航海士がいるコンピューターのポリシーは、そこからほかへ送る作業にも適用されます。
診断と使用量レポートの接続は一等航海士がいるコンピューターからだけ送るので、`disableDiagnostics` と `disableUsageConnection` はそのコンピューターに適用されます。

キーを知らないバージョンの Infinitary は、そのキーを設定に一覧表示し、それについては何もオフにしません。

## 承認モードと自動レビュー {#approval-modes-and-automatic-review}

各自が設定 → **一般** で **乗組員の操作** を選びます。乗組員がその人の承認なしにどこまで行うかです。
`allowedApprovalModes` は選べるモードを制限し、`autoReview` は自動レビューのレビュー担当に組織のルールを渡します。

| モード | 設定での表示 | コマンド、Web リクエスト、または乗組員自身のプロジェクトのコピー外での編集 |
| --- | --- | --- |
| `full` | **フルアクセス** | 実行されます。 |
| `auto` | **自動レビュー** | レビュー担当が許可したときに実行されます。 |
| `ask` | **先に確認** | その操作そのものを示すカードでその人が承認した後にだけ、1 回実行されます。 |

ファイルの読み取りと、乗組員自身のプロジェクトのコピー内での編集は、どのモードでも実行されます。
モードは、乗組員が使うすべてのモデルに、どのプロバイダーが動かしていても適用されます。

どの場所も `allowedApprovalModes` を設定していない間は、すべてのモードが許可され、**フルアクセス** が既定です。
いずれかの場所が設定すると、モードが許可されたままになるのは、それを設定しているすべての場所がそのモードを挙げている場合だけです。
残るモードがない場合、またはある場所を読み取れない場合は、`ask` だけが許可されます。
ポリシーが許可しないモードは設定に表示されますが選べず、選んだモードが許可されていない乗組員は、許可されたモードのうち、より厳しく最も近いモードで動きます。

### レビュー担当のルール {#the-reviewers-rules}

**自動レビュー** では、レビュー担当がそうした操作を一つずつ、実行前に確認します。
レビュー担当は、操作、タスクの目的、その人自身の言葉、乗組員の最近の作業、ルールを読み、プロジェクト自身に登録された送り先と、プロジェクトの保管先のホストを信頼します。
ルールがなくても、顧客や個人のデータ、シークレット、認証情報が信頼していない送り先へ出ていくことと、その人が頼んでいないサインイン、パスワード、コード、多要素認証の手順は止めます。
止められた操作は、カードでその人が承認した後にだけ実行されます。
失敗したレビューや、20 秒より長くかかったレビューも、その操作を止めます。
レビュー担当はその人が設定で選んだ判断用モデルで、どれも応答しないときは、レビューの対象になるすべての操作がその人の承認を待ちます。

`autoReview` は、平易な言葉で書いたあなたのルールを、Claude Code の `autoMode` 設定と同じ 4 つのリストに追加します。

| リスト | そのルール |
| --- | --- |
| `environment` | 信頼するリポジトリ、ドメイン、サービスなど、組織についてレビュー担当に伝えます。 |
| `allow` | レビュー担当が実行を許す操作を挙げます。 |
| `soft_deny` | `allow` のルールかその人自身の言葉が当てはまらない限り止める操作を挙げます。その人が承認すれば実行できます。 |
| `hard_deny` | 常に止める操作を挙げます。承認しても実行されません。 |

すべての場所のルールが結合されます。
各リストは最大 64 個のルール、すべてのリストを合わせて最大 16,000 文字までで、それを超えると、ルールが途中で切られることはないため、**自動レビュー** は許可されません。

## サンプルをダウンロードする {#download-the-samples}

各サンプルは 4 つのスイッチをすべて `true` にし、**自動レビュー** と **先に確認** だけを許可し、各レビューリストに例のルールを 1 つずつ入れています。
その部分をオンのままにするにはキーを削除するかスイッチを `false` にし、例のルールは自分のルールに置き換えてください。

- [Mac の構成プロファイル](/policy/infinitary.mobileconfig)（`infinitary.mobileconfig`）
- [Windows の管理用テンプレート](/policy/Infinitary.admx)（`Infinitary.admx`）と[その英語の言語ファイル](/policy/en-US/Infinitary.adml)（`en-US/Infinitary.adml`）
- [ポリシーファイル](/policy/managed-policy.json)（`managed-policy.json`）と、その `managed-policy.d` フォルダー用の[ポリシーのアドレスのファイル](/policy/managed-policy.d/policy-address.json)

## ポリシーの置き場所 {#where-the-policy-lives}

Infinitary は、以下のうちポリシーがある場所をすべて、起動のたびに、また変更から 30 秒以内に、再起動なしで読み取ります。
その人のホームフォルダーや Infinitary 自身のデータにあるものが、ポリシーとして読まれることはありません。

| コンピューター | 場所 | 書き込む人 |
| --- | --- | --- |
| Mac | `com.getinfinitary.infinitary` の設定ペイロードを持つ構成プロファイル。macOS が `/Library/Managed Preferences` に保管します | デバイス管理サービス、またはプロファイルをインストールする管理者 |
| Windows | `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Infinitary` と `HKEY_CURRENT_USER\SOFTWARE\Policies\Infinitary` | グループ ポリシー、または管理用テンプレートを取り込むかレジストリ値を設定する管理ツール |
| Mac | `/Library/Application Support/Infinitary` の `managed-policy.json` | 管理者 |
| Windows | `C:\ProgramData\Infinitary` の `managed-policy.json` | 管理者 |
| Linux | `/etc/infinitary` の `managed-policy.json` | 管理者 |

`managed-policy.json` と同じ場所にある `managed-policy.d` フォルダー内の `.json` ファイルもすべて読み取るので、ポリシーを分割して追加できます。

### Mac の場合 {#on-a-mac}

`infinitary.mobileconfig` をカスタムプロファイルとしてデバイス管理サービスにアップロードし、管理する Mac に割り当てます。
プロファイルの設定ペイロードのタイプは `com.getinfinitary.infinitary` で、キーは上記のもの、各スイッチは `<true/>` か `<false/>`、`allowedApprovalModes` はモードの `<string>` からなる `<array>`、`autoReview` はリスト名をキーとする `<dict>` で、その値はそれぞれルールの `<string>` からなる `<array>` です。
1 台の Mac で試すには、ファイルを開き、システム設定 → **一般** → **デバイス管理** で管理者のパスワードを入力して承認します。
1 つのアカウントにインストールしたプロファイルは、そのアカウントにだけ適用されます。

### Windows の場合 {#on-windows}

`Infinitary.admx` を `C:\Windows\PolicyDefinitions` に、`Infinitary.adml` を `C:\Windows\PolicyDefinitions\en-US` にコピーするか、ドメインのセントラル ストアにコピーします。
するとポリシーが、コンピューターの構成とユーザーの構成の両方で **管理用テンプレート** → **Infinitary** の下に表示されます。
**有効** は値 `1` を書き込み、その部分をオフにします。**無効** は `0` を書き込み、何もオフにしません。
**Limit the crew's approval modes**（乗組員の承認モードを制限する）には許可するモードを 1 行に 1 つ、**Automatic review rules**（自動レビューのルール）には各リストのルールを 1 行に 1 つ入力します。
テンプレートを使わない場合は、どちらかのポリシーキーの下に、各スイッチを値 `1` の `REG_DWORD` として、`allowedApprovalModes` をモードの `REG_MULTI_SZ` として、`autoReview` を、リストごとにリスト名を付けたルールの `REG_MULTI_SZ` を 1 つずつ持つサブキーとして、自分で設定します。

### Linux の場合、または任意のコンピューターでファイルとして置く場合 {#on-linux-or-as-a-file-on-any-computer}

`managed-policy.json` を、コンピューターのシステムに応じたフォルダーに置きます。たとえば Linux では次のとおりです。

```sh
sudo mkdir -p /etc/infinitary
sudo install -m 644 managed-policy.json /etc/infinitary/managed-policy.json
```

ファイルは上記のキーからなる JSON オブジェクトで、各スイッチは `true` か `false`、`allowedApprovalModes` はモードの配列、`autoReview` は 4 つのリストからなるオブジェクトで、各リストはルールの配列です。
ポリシーファイルを削除できる人はそのポリシーを解除できるので、フォルダーとそのファイルは管理者だけが書き込めるようにしてください。
Windows では `C:\ProgramData\Infinitary` を自分で作成し、標準ユーザーには読み取りだけを許可してください。そうしないと、どのアカウントでもそのフォルダーを作成し、中身を所有できてしまいます。

## 最も厳しい値が優先される {#the-strictest-value-wins}

複数の場所が同じキーを設定している場合は、最も厳しい値が優先されます。いずれかの場所がオフにすれば、その部分はオフです。
キーを `false` にした場所が、別の場所がオフにしたものをオンに戻すことはないので、設定を解除するには、それを設定しているすべての場所から削除するしかありません。
`allowedApprovalModes` では、そのキーを設定しているすべての場所が挙げるモードだけが許可されたままになり、`autoReview` はすべての場所のルールを結合します。

ポリシーがあるのに全体を読み取れない場所、たとえば正しい JSON ではないファイルや型の違う値は、すべての部分をオフにし、**先に確認** だけを許可したものとして扱われます。
設定にその場所が表示されるので、どこを直せばよいかがわかります。

## 自分のアドレスからポリシーを配信する {#serve-the-policy-from-your-own-address}

そのたびに新しいプロファイルやファイルを配る代わりに、自分だけが持つ鍵で署名したポリシーを、自分の HTTPS アドレスから配信できます。
コンピューター上の場所で、3 つのキーを使ってアドレスを指定します。

| キー | 内容 |
| --- | --- |
| `policyAddress` | アドレス。`https` のみで、ユーザー名やパスワードは含めません。 |
| `policyKeys` | ポリシーに署名できる Ed25519 公開鍵を、base64 で 1〜4 個。 |
| `policyRefreshMinutes` | アドレスを読み直す間隔。15〜1440 分で、省略すると 60 分です。 |

各サンプルにこれらが含まれています。Mac のプロファイルでは、それらを囲むコメントの 2 行を削除します。Windows では **Read the policy from an address**（アドレスからポリシーを読み取る）を有効にします。ファイルの場合は `policy-address.json` を `managed-policy.d` に追加します。
サンプルの鍵の秘密鍵は誰も持っておらず、そのポリシーが適用されることはないので、サンプルのアドレスと鍵は自分のものに置き換えてください。

### アドレスが返すもの {#what-the-address-answers}

アドレスは、base64 の 2 つの値からなる JSON オブジェクトを返します。`policy` はポリシーのバイト列そのもの、`signature` はそのバイト列の Ed25519 署名です。
ポリシーは、決して減らない整数 `serial`、省略できる日時 `expires`、そして上記の任意のキーを含む JSON オブジェクトです。

```json
{ "serial": 1, "expires": "2027-06-30T00:00:00Z", "disableBrowser": true, "disableRemoteAccess": true }
```

OpenSSL 3 で鍵を作り、ポリシーに署名するには次のようにします。

```sh
openssl genpkey -algorithm ed25519 -out policy-signing.pem
# The value for policyKeys:
openssl pkey -in policy-signing.pem -pubout -outform DER | base64
# Sign policy.json exactly as served, and write the answer:
openssl pkeyutl -sign -inkey policy-signing.pem -rawin -in policy.json -out policy.sig
printf '{"policy":"%s","signature":"%s"}' "$(base64 < policy.json | tr -d '\n')" "$(base64 < policy.sig | tr -d '\n')" > answer.json
```

`answer.json` をそのアドレスで配信し、署名用の鍵は管理するコンピューターに置かないでください。
2 つ目の鍵を固定しておけば、途切れることなく新しい鍵に移行できます。

### 各コンピューターの読み取り方 {#how-each-computer-reads-it}

各コンピューターは、Infinitary の起動時と、その後 `policyRefreshMinutes` ごとにアドレスを読み取ります。リクエストには、コンピューターや人を特定するものは何も含まれません。
プロキシを使わずに直接接続し、リダイレクトはたどりません。
コピーを適用するのは、固定した鍵で署名を検証でき、シリアルが最後に適用したものより小さくなく、有効期限が切れていない場合だけです。最後の正しいコピーは保持され、アドレスに届かない間も `expires` まで適用され続けます。
最初の正しいコピーを得るまでと、応答の署名が正しくない、古い、または期限切れの場合は、アドレスは読み取れないものとして扱われ、すべての部分がオフになります。

段階的に展開するには、コンピューターのグループごとに、それぞれのアドレスを指定したプロファイルやファイルを配布します。

## 管理対象のコンピューターで表示されるもの {#what-people-see-on-a-managed-computer}

設定 → **一般** には、管理対象のコンピューターでだけ **組織による設定** が表示され、設定した各キーとその出どころが 1 行ずつ並びます。
そこにあるものはアプリでは変更できません。
読み取れない場所や、このバージョンが知らないキーや値は、それぞれ専用の行に表示されます。

<img class="picture-dark" src="/pictures/organization-policy-dark.webp" alt="設定の一般で、Infinitary をリセットと共有の間に組織による設定がある画面。タスクのブラウザーとほかのデバイスからの接続はどちらもオフで、出どころは構成プロファイルです。" width="984" height="492" />
<img class="picture-light" src="/pictures/organization-policy-light.webp" alt="設定の一般で、Infinitary をリセットと共有の間に組織による設定がある画面。タスクのブラウザーとほかのデバイスからの接続はどちらもオフで、出どころは構成プロファイルです。" width="984" height="492" />

- 乗組員のブラウザがオフのときは、タスクに **ブラウザ** タブがなく、ブラウザを求めた乗組員には組織がオフにしたことが伝えられます。
  以前から保存されている Web サイトのサインインは設定に表示されたままで、**削除** も引き続き使えます。
- リモートアクセスがオフのときは、設定 → **デバイス** に組織がオフにしたことが表示され、ペアリングする方法は表示されません。
  ペアリング済みのデバイスは一覧に残り、ポリシーが解除されると、ペアリングし直さずに再接続します。
  その人の iPhone や iPad では、このコンピューターは連絡がつかないと表示されます。
- 診断がオフのときは、設定 → **一般** のその行に、スイッチの代わりに **オフ** と、それを設定した場所が表示されます。
- 使用量レポートがオフのときは、設定 → **インテリジェンス** のその行に同じように **オフ** と表示され、保存済みの接続には **削除** だけが表示されます。
- 承認モードが制限されているときは、設定 → **一般** の **乗組員の操作** にすべてのモードが表示されますが、選べるのは許可されたモードだけで、選んだモードが許可されていない場合は、乗組員がどのモードで動くかが表示されます。
  **組織による設定** には、許可されたモードと、各レビューリストにあるルールの数が表示されます。

一般のそのほかの項目は[設定](/ja/settings/#general)を、各部分が送るものは[コンピューターから送られるもの](/ja/what-leaves-your-computer/)を参照してください。

## スイッチの対象外のもの {#what-the-switches-leave-out}

- 乗組員のシェルは、Mac の `open` や Linux の `xdg-open` など、その人の既定のブラウザを開くコマンドを引き続き実行できます。
- Claude 自身の Web 取得ツールと Web 検索ツール、乗組員のシェルが実行するネットワークコマンドは、乗組員のブラウザがオフでも動作します。
- その人が開くリンクやサインインは、引き続きその人の既定のブラウザで開きます。
- iPhone と iPad のアプリは独自のポリシーを読み取りません。リモートアクセスがオフのコンピューターは、ポリシーには触れずに、連絡がつかないと表示します。
- リモートアクセスがオフでも、コンピューターは使用中の AI プロバイダーやプロジェクトのホストに引き続き接続し、アップデートも引き続き確認します。

## Infinitary は独自のハーネスです {#infinitary-is-its-own-harness}

Infinitary は、一等航海士と乗組員が動くハーネスです。
Infinitary はほかのプログラム（Infinitary 内の Pi と、その人がインストールした Claude Code と Antigravity のプログラム）を通してモデルを動かしますが、乗組員を各プログラム自身のポリシーに任せることはありません。
乗組員のルールは 1 か所、このページのポリシーで設定し、タスクがどのモデルやプロバイダーで動いても同じルールが適用されます。

### Claude Code や Codex のポリシーを移す {#carry-over-a-claude-code-or-codex-policy}

以下の各項目は、並べて示した Claude Code や Codex の設定に相当するので、既存のポリシーをここで書き直せます。

- **ルールを設定する場所**
  - Infinitary：このページのポリシーで、Mac の構成プロファイル、Windows のグループ ポリシー、ポリシーファイル、またはポリシーのアドレスとして設定します。
  - Claude Code：管理対象設定で、`managed-settings.json`、デバイス管理のプロファイル、Windows のレジストリ、またはサーバーで管理する設定として設定します。
  - Codex：`requirements.toml` と管理対象の構成。
- **場所の組み合わせ方**
  - Infinitary：すべての場所のうち最も厳しい値が優先され、読み取れない場所は最も厳しいものとして扱われます。
  - Claude Code：管理対象の階層が、ほかのすべての設定の階層より優先されます。
  - Codex：requirements が、構成で選べるものを制限します。
- **許可する承認モード**
  - Infinitary：`allowedApprovalModes`。
  - Claude Code：`permissions.disableBypassPermissionsMode` と `permissions.disableAutoMode`。
  - Codex：`allowed_approval_policies` と `allowed_approvals_reviewers`。
- **乗組員が人に尋ねるとき**
  - Infinitary：**フルアクセス**、**自動レビュー**、**先に確認** のいずれかを選ぶ **乗組員の操作**、慎重を要することや費用のかかることへのカード、そしてすべてのマージに必要なその人のクリック。
  - Claude Code：権限モード（`defaultMode`）と `ask` ルール。
  - Codex：`approval_policy`。
- **自動レビューのレビュー担当のルール**
  - Infinitary：`autoReview`。
  - Claude Code：同じ 4 つのリストを持つ `autoMode`。
  - Codex：Auto-review の `guardian_policy_config`。
- **乗組員が行う各操作**
  - Infinitary：すべてのモデルで操作のたびに先に行う 1 つのチェックで、乗組員自身のコピー内での読み取りと編集は実行され、それ以外は承認モードが決めます。
  - Claude Code：`PreToolUse` フックと権限ルール（`permissions.allow`、`ask`、`deny`）。
  - Codex：承認ポリシーとサンドボックス。
- **乗組員が触れられる範囲**
  - Infinitary：各乗組員はプロジェクトの自分専用のコピーで作業し、Infinitary 自体にはサンドボックスがありません。
  - Claude Code：`sandbox` と権限ルール。
  - Codex：`allowed_permission_profiles` または `allowed_sandbox_modes`。
- **接続する外部ツール**
  - Infinitary：連携で、各操作を常に、1 つのタスクで、または 1 回だけ許可するか、毎回確認します。
  - Claude Code：`allowedMcpServers` と `deniedMcpServers`。
  - Codex：`mcp_servers`。
- **乗組員のブラウザとほかのデバイスからの接続**
  - Infinitary：`disableBrowser` と `disableRemoteAccess`。
  - Claude Code と Codex：相当するものはありません。
- **動かすモデル**
  - Infinitary：その人が接続するアカウントと、その中から Infinitary が選ぶモデル。
  - Claude Code：`model` と `availableModels`。
  - Codex：`model`。
- **会社向けの使用量の記録**
  - Infinitary：管理対象設定にある Claude Code のレポート設定は引き続き報告し、`disableUsageConnection` はその人自身のレポートをオフにします。
  - Claude Code：`env` のレポート用キーと `otelHeadersHelper`。
  - Codex：`otel`。

Codex の requirements は読み取られません。Codex のモデルは Pi を通して Infinitary の中で動き、そこではこのページのポリシーだけが適用されるからです。
既存の Codex のポリシーはここで書き直してください。書き直すまで、Codex のモデルはこのページのポリシーだけに従います。

### Claude Code と Antigravity が引き続き適用するもの {#what-claude-code-and-antigravity-still-enforce}

Infinitary がモデルを動かすプログラムのうち 2 つは、独自の会社向けポリシーを持つ完全なプログラムで、Infinitary が何を求めても、すべての会話の中でそのポリシーを適用します。
どちらかで動くモデルは、このページのポリシーとそのプログラムのポリシーの 2 つに従い、Pi を通るモデルは、このページのポリシーだけに従います。

- **Claude Code** は、すべての会話で管理対象設定を読み取ります。対象は、`deny` と `ask` のルール、サンドボックス、MCP サーバーのリスト、オートモードの `autoMode` ルール、受け付ける権限モードです。
  Infinitary は、それらの設定が許可するモードだけを求めます。許可されていれば権限のバイパス、なければオートモード、それもなければ先に確認するモードで、このモードでは、読み取りと乗組員自身のコピー内での編集を除くすべての操作が、カードでのその人の承認を待ちます。
  Claude Code が人の判断を待つ操作は、カードでその人が承認した後にだけ実行されます。
  Claude Code のポリシーがオートモードを強制している場合は、Claude 自身のレビュー担当が各操作を判断し、`autoReview` のルールはその `autoMode` 設定として渡され、Infinitary のレビュー担当には重ねて尋ねないので、2 つのレビューが重なることはありません。
  設定 → **一般** には、権限のバイパスをオフにする Claude Code のポリシーが表示され、Claude の乗組員がどのモードで作業するかが示されます。
- **Antigravity** は、その人の Google アカウントと Google の規約のもとで、独自のエージェントループを動かします。
  すべての操作の前に Infinitary に確認し、Infinitary はそれぞれに、ほかのすべてのモデルと同じチェックで、**自動レビュー** では自身のレビュー担当を使って答えます。
  Antigravity が自分で拒否した操作は、拒否されたままです。

Infinitary はどちらのプログラムのポリシーも緩めません。ポリシーを弱める設定は渡さず、拒否された操作を別の方法で実行することもありません。
