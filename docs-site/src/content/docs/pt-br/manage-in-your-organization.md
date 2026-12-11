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
title: Gerenciar o Infinitary na sua organização
description: Para administradores. Desative o navegador da tripulação, o acesso remoto, o Diagnóstico e os relatórios de uso próprios de uma pessoa, e limite o quanto a tripulação faz por conta própria, nos computadores que você gerencia, com um perfil do Mac, a Política de Grupo do Windows ou um arquivo de política.
---

Esta página é para o administrador de computadores que executam o Infinitary.
Uma política que você define desativa partes do Infinitary em um computador que você gerencia, e nem a pessoa que o usa nem os projetos em que ele trabalha podem reativá-las.
O Infinitary não precisa de nenhuma conta nem de nenhum servidor nosso para isso: cada computador lê a política de lugares que só um administrador pode gravar.

## O que você pode desativar {#what-you-can-turn-off}

Cada ajuste é um interruptor: `true` desativa a parte dele, e `false`, ou deixá-lo de fora, não desativa nada.

| Chave | O que `true` desativa |
| --- | --- |
| `disableBrowser` | O navegador da tripulação. Nenhuma tarefa abre uma página da web em um navegador próprio, e uma tarefa não tem a aba **Navegador**. Um navegador já aberto é fechado. |
| `disableRemoteAccess` | Toda conexão vinda de outro dispositivo ou para ele. Celulares, tablets e outros computadores não conseguem parear nem se conectar, e o Tailscale integrado, as conexões por SSH, as cópias do imediato mantidas em outro computador e os avisos no celular param. Só a própria janela e a linha de comando deste computador alcançam o imediato dele. |
| `disableDiagnostics` | O Diagnóstico. O Infinitary não guarda nem envia Diagnóstico deste computador nem dos celulares pareados com ele, e esquece seu ID de instalação e os eventos que aguardavam envio. |
| `disableUsageConnection` | Os relatórios de uso próprios da pessoa. Nenhuma conexão de relatórios pode ser adicionada ou editada nos Ajustes, e uma já salva não envia nada, enquanto **Remover** continua disponível. Uma configuração de relatórios da empresa nos ajustes gerenciados do Claude Code não é essa conexão e continua enviando relatórios. |

Cada computador lê a própria política.
Quando uma tarefa roda em outro dos computadores da pessoa, ela segue a mais rígida das políticas dos dois computadores, então uma política no computador onde o imediato mora também vale para o trabalho que ele manda para outro lugar.
O Diagnóstico e a conexão de relatórios de uso enviam só do computador onde o imediato mora, então `disableDiagnostics` e `disableUsageConnection` valem lá.

Uma versão do Infinitary que não conhece uma chave a lista nos Ajustes e não desativa nada por ela.

## Modos de aprovação e revisão automática {#approval-modes-and-automatic-review}

Cada pessoa escolhe **Ações da tripulação** em Ajustes → **Geral**: o quanto a tripulação dela faz sem o sim dela.
`allowedApprovalModes` limita os modos que ela pode escolher, e `autoReview` dá ao revisor automático as regras da sua organização.

| Modo | Nos Ajustes | Um comando, uma requisição web ou uma edição fora da própria cópia do projeto do tripulante |
| --- | --- | --- |
| `full` | **Acesso total** | Roda. |
| `auto` | **Revisão automática** | Roda quando o revisor permite. |
| `ask` | **Perguntar antes** | Roda só depois do sim da pessoa em um cartão que nomeia exatamente essa ação, uma vez. |

Ler arquivos, e editar dentro da própria cópia do projeto do tripulante, rodam em todos os modos.
O modo vale para todo modelo que a tripulação usa, seja qual for o provedor que o executa.

Enquanto nenhum lugar define `allowedApprovalModes`, todos os modos são permitidos e **Acesso total** é o padrão.
Quando um lugar a define, um modo continua permitido só quando todo lugar que a define lista esse modo.
Quando não sobra nenhum, ou um lugar não pode ser lido, só `ask` é permitido.
Um modo que a política não permite aparece nos Ajustes mas não pode ser escolhido, e uma tripulação cuja escolha não é permitida trabalha no modo permitido mais próximo que seja mais rígido.

### As regras do revisor {#the-reviewers-rules}

Em **Revisão automática**, um revisor confere cada uma dessas ações antes de ela rodar.
Ele lê a ação, o objetivo da tarefa, as próprias palavras da pessoa, o trabalho recente do tripulante e as regras, e confia nos remotos do próprio projeto e no host onde o projeto fica.
Por conta própria, ele barra dados de clientes ou pessoais, segredos ou credenciais indo para qualquer lugar em que não confia, e um login, senha, código ou etapa de autenticação multifator que a pessoa não pediu.
Uma ação barrada só roda depois do sim da pessoa em um cartão.
Uma revisão que falha, ou que leva mais de 20 segundos, também barra a ação.
O revisor é o modelo de decisão que a pessoa escolheu nos Ajustes; quando nenhum responde, toda ação revisada espera pelo sim da pessoa.

`autoReview` acrescenta suas regras, escritas em palavras simples, nas quatro listas que a configuração `autoMode` do Claude Code usa:

| Lista | Suas regras |
| --- | --- |
| `environment` | Contam ao revisor sobre sua organização, como os repositórios, domínios e serviços em que ele confia. |
| `allow` | Nomeiam ações que o revisor deixa rodar. |
| `soft_deny` | Nomeiam ações que ele barra a menos que uma regra `allow` ou as próprias palavras da pessoa as cubram; o sim da pessoa ainda pode deixar uma rodar. |
| `hard_deny` | Nomeiam ações que ele sempre barra; nenhum sim deixa uma rodar. |

As regras de todos os lugares são somadas.
Cada lista guarda no máximo 64 regras, e todas as listas juntas no máximo 16.000 caracteres; além disso, **Revisão automática** não é permitida, porque uma regra nunca é cortada.

## Baixe os exemplos {#download-the-samples}

Cada exemplo define os quatro interruptores como `true`, permite só **Revisão automática** e **Perguntar antes**, e traz uma regra de exemplo em cada lista de revisão.
Exclua uma chave, ou defina um interruptor como `false`, para deixar essa parte ativada, e troque as regras de exemplo pelas suas.

- [Perfil de configuração do Mac](/policy/infinitary.mobileconfig) (`infinitary.mobileconfig`)
- [Modelo administrativo do Windows](/policy/Infinitary.admx) (`Infinitary.admx`) e [seu arquivo de idioma em inglês](/policy/en-US/Infinitary.adml) (`en-US/Infinitary.adml`)
- [Arquivo de política](/policy/managed-policy.json) (`managed-policy.json`) e um [arquivo de endereço da política](/policy/managed-policy.d/policy-address.json) para a pasta `managed-policy.d` dele

## Onde fica a política {#where-the-policy-lives}

O Infinitary lê cada lugar abaixo que contém uma política, a cada início e de novo até 30 segundos depois de uma mudança, sem reiniciar.
Nada na pasta pessoal da pessoa nem nos dados do próprio Infinitary é lido como política.

| Computador | Lugar | Quem grava |
| --- | --- | --- |
| Mac | Um perfil de configuração com um payload de ajustes para `com.getinfinitary.infinitary`, que o macOS guarda em `/Library/Managed Preferences` | Seu serviço de gerenciamento de dispositivos, ou um administrador que instala o perfil |
| Windows | `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Infinitary` e `HKEY_CURRENT_USER\SOFTWARE\Policies\Infinitary` | A Política de Grupo, ou qualquer ferramenta de gerenciamento que importe modelos administrativos ou defina valores do registro |
| Mac | `managed-policy.json` em `/Library/Application Support/Infinitary` | Um administrador |
| Windows | `managed-policy.json` em `C:\ProgramData\Infinitary` | Um administrador |
| Linux | `managed-policy.json` em `/etc/infinitary` | Um administrador |

Ao lado de `managed-policy.json`, todo arquivo `.json` em uma pasta `managed-policy.d` também é lido, então você pode adicionar uma política em partes.

### Em um Mac {#on-a-mac}

Envie `infinitary.mobileconfig` ao seu serviço de gerenciamento de dispositivos como um perfil personalizado e atribua-o aos Macs que você gerencia.
O payload de ajustes do perfil tem o tipo `com.getinfinitary.infinitary`, e suas chaves são as de cima: cada interruptor `<true/>` ou `<false/>`, `allowedApprovalModes` um `<array>` de modos em `<string>`, e `autoReview` um `<dict>` cujas chaves são os nomes das listas, cada uma um `<array>` de regras em `<string>`.
Para testar em um Mac, abra o arquivo e depois aprove-o em Ajustes do Sistema → **Geral** → **Gerenciamento de Dispositivos** com a senha de um administrador.
Um perfil instalado para uma conta vale só para essa conta.

### No Windows {#on-windows}

Copie `Infinitary.admx` para `C:\Windows\PolicyDefinitions` e `Infinitary.adml` para `C:\Windows\PolicyDefinitions\en-US`, ou para o repositório central do seu domínio.
As políticas aparecem então em **Modelos Administrativos** → **Infinitary**, tanto em Configuração do Computador quanto em Configuração do Usuário.
**Habilitado** grava o valor `1`, que desativa a parte dele, e **Desabilitado** grava `0`, que não desativa nada.
**Limit the crew's approval modes** recebe os modos permitidos um por linha, e **Automatic review rules** recebe as regras de cada lista uma por linha.
Sem os modelos, defina cada interruptor você mesmo como um `REG_DWORD` de `1` em qualquer uma das duas chaves de política, `allowedApprovalModes` como um `REG_MULTI_SZ` de modos, e `autoReview` como uma subchave com um `REG_MULTI_SZ` de regras para cada lista, com o nome da lista.

### No Linux, ou como arquivo em qualquer computador {#on-linux-or-as-a-file-on-any-computer}

Coloque `managed-policy.json` na pasta do sistema do computador, como no Linux:

```sh
sudo mkdir -p /etc/infinitary
sudo install -m 644 managed-policy.json /etc/infinitary/managed-policy.json
```

O arquivo é um objeto JSON com as chaves de cima: cada interruptor `true` ou `false`, `allowedApprovalModes` um array de modos, e `autoReview` um objeto com as quatro listas, cada uma um array de regras.
Mantenha a pasta e seus arquivos graváveis só por administradores, porque qualquer pessoa que possa excluir um arquivo de política pode suspendê-la.
No Windows, crie `C:\ProgramData\Infinitary` você mesmo e dê aos usuários padrão só acesso de leitura, já que, caso contrário, qualquer conta pode criar essa pasta e ser dona do que estiver nela.

## O valor mais rígido vence {#the-strictest-value-wins}

Quando mais de um lugar define uma chave, o valor mais rígido vence: uma parte fica desativada quando qualquer lugar a desativa.
Um lugar que define uma chave como `false` nunca reativa o que outro lugar desativou, então a única forma de suspender um ajuste é excluí-lo de todos os lugares que o definem.
Para `allowedApprovalModes`, um modo continua permitido só quando todo lugar que define a chave o lista, e `autoReview` soma as regras de todos os lugares.

Um lugar que contém uma política mas não pode ser lido por inteiro, como um arquivo que não é JSON válido ou um valor do tipo errado, conta como desativando todas as partes e permite só **Perguntar antes**.
Os Ajustes o mostram, para você ver qual lugar corrigir.

## Sirva a política do seu próprio endereço {#serve-the-policy-from-your-own-address}

Em vez de enviar um novo perfil ou arquivo a cada vez, você pode servir a política de um endereço HTTPS seu, assinada com uma chave que só você tem.
Um lugar no computador indica o endereço com três chaves:

| Chave | Contém |
| --- | --- |
| `policyAddress` | O endereço, só `https`, sem nome de usuário nem senha. |
| `policyKeys` | De uma a quatro chaves públicas Ed25519, em base64, que podem assinar a política. |
| `policyRefreshMinutes` | Com que frequência o endereço é lido de novo, de 15 a 1440 minutos; 60 se ficar de fora. |

Cada exemplo as traz: no perfil do Mac, exclua as duas linhas do comentário em volta delas; no Windows, habilite **Read the policy from an address**; com arquivos, adicione `policy-address.json` a `managed-policy.d`.
Troque o endereço e a chave do exemplo pelos seus, já que ninguém tem a metade privada da chave do exemplo e a política dele nunca vale.

### O que o endereço responde {#what-the-address-answers}

O endereço responde um objeto JSON com dois valores em base64: `policy`, os bytes exatos da política, e `signature`, a assinatura Ed25519 desses bytes.
A política é um objeto JSON com `serial`, um número inteiro que nunca diminui, um horário `expires` opcional e qualquer chave de cima:

```json
{ "serial": 1, "expires": "2027-06-30T00:00:00Z", "disableBrowser": true, "disableRemoteAccess": true }
```

Para criar uma chave e assinar uma política com o OpenSSL 3:

```sh
openssl genpkey -algorithm ed25519 -out policy-signing.pem
# The value for policyKeys:
openssl pkey -in policy-signing.pem -pubout -outform DER | base64
# Sign policy.json exactly as served, and write the answer:
openssl pkeyutl -sign -inkey policy-signing.pem -rawin -in policy.json -out policy.sig
printf '{"policy":"%s","signature":"%s"}' "$(base64 < policy.json | tr -d '\n')" "$(base64 < policy.sig | tr -d '\n')" > answer.json
```

Sirva `answer.json` no endereço e mantenha a chave de assinatura fora dos computadores que você gerencia.
Fixe uma segunda chave para trocar por uma nova sem intervalo.

### Como cada computador a lê {#how-each-computer-reads-it}

Cada computador lê o endereço quando o Infinitary inicia, e depois a cada `policyRefreshMinutes`, sem nada na requisição que identifique o computador ou a pessoa.
Ele se conecta diretamente, sem proxy, e não segue redirecionamentos.
Ele só aplica uma cópia quando uma chave fixada verifica a assinatura dela, o serial dela não é menor que o da última aplicada e ela não expirou, e guarda a última cópia boa, que continua valendo enquanto o endereço não puder ser alcançado, até o `expires` dela.
Antes da primeira cópia boa, e quando uma resposta está mal assinada, é mais antiga ou expirou, o endereço conta como ilegível, o que desativa todas as partes.

Para implantar em etapas, dê a cada grupo de computadores um perfil ou arquivo que indique o próprio endereço.

## O que as pessoas veem em um computador gerenciado {#what-people-see-on-a-managed-computer}

Ajustes → **Geral** mostra **Definido pela sua organização**, só em um computador que você gerencia, com uma linha para cada chave que você define e o lugar de onde ela vem.
Nada ali pode ser alterado no app.
Um lugar que não pode ser lido, e chaves ou valores que esta versão não conhece, ganham cada um uma linha própria.

<img class="picture-dark" src="/pictures/organization-policy-dark.webp" alt="Ajustes, Geral, com Definido pela sua organização entre Redefinir o Infinitary e Compartilhamento: Navegadores das tarefas e Conexões de outros dispositivos mostram Desativado, vindos do perfil de configuração." width="984" height="492" />
<img class="picture-light" src="/pictures/organization-policy-light.webp" alt="Ajustes, Geral, com Definido pela sua organização entre Redefinir o Infinitary e Compartilhamento: Navegadores das tarefas e Conexões de outros dispositivos mostram Desativado, vindos do perfil de configuração." width="984" height="492" />

- Com o navegador da tripulação desativado, uma tarefa não tem a aba **Navegador**, e um tripulante que pede um navegador ouve que sua organização o desativou.
  Os logins em sites guardados de antes continuam listados nos Ajustes, com **Remover** ainda disponível.
- Com o acesso remoto desativado, Ajustes → **Dispositivos** diz que sua organização o desativou e não oferece nenhuma forma de parear.
  Os dispositivos pareados continuam listados e se conectam de novo quando a política é suspensa, sem parear outra vez.
  O iPhone ou iPad da pessoa mostra este computador como fora de alcance.
- Com o Diagnóstico desativado, a linha dele em Ajustes → **Geral** mostra **Desativado**, com o lugar que o define, no lugar do interruptor.
- Com os relatórios de uso desativados, a linha deles em Ajustes → **Inteligência** mostra **Desativado** do mesmo jeito, e oferece só **Remover** para uma conexão já salva.
- Com os modos de aprovação limitados, **Ações da tripulação** em Ajustes → **Geral** mostra todos os modos mas deixa a pessoa escolher só um permitido, e diz em qual modo a tripulação trabalha quando a escolha dela não é permitida.
  **Definido pela sua organização** lista os modos permitidos e quantas regras cada lista de revisão tem.

Veja [Ajustes](/pt-br/settings/#general) para o resto de Geral, e [O que sai do seu computador](/pt-br/what-leaves-your-computer/) para o que cada parte envia.

## O que os interruptores deixam de fora {#what-the-switches-leave-out}

- O shell de um tripulante ainda pode rodar um comando que abre o navegador padrão da pessoa, como `open` no Mac ou `xdg-open` no Linux.
- As ferramentas de busca e de leitura da web do próprio Claude, e qualquer comando de rede que o shell de um tripulante rode, continuam funcionando com o navegador da tripulação desativado.
- Os links e logins que a pessoa abre continuam abrindo no navegador padrão dela.
- O app do iPhone e do iPad não lê nenhuma política própria: ele mostra um computador com o acesso remoto desativado como fora de alcance, sem mencionar a política.
- Com o acesso remoto desativado, o computador continua alcançando os provedores de IA que você usa e os hosts onde ficam os projetos, e continua verificando se há atualizações.

## O Infinitary é o próprio harness {#infinitary-is-its-own-harness}

O Infinitary é o harness em que o imediato e a tripulação dele rodam.
Ele roda modelos por meio de outros programas (o Pi dentro do Infinitary e os programas Claude Code e Antigravity que a pessoa instalou), mas não entrega a tripulação à política própria de cada programa.
Você define as regras da tripulação em um só lugar, a política desta página, e as mesmas regras valem seja qual for o modelo ou provedor em que uma tarefa roda.

### Traga uma política do Claude Code ou do Codex {#carry-over-a-claude-code-or-codex-policy}

Cada controle abaixo corresponde à configuração do Claude Code ou do Codex ao lado dele, então uma política existente pode ser escrita de novo aqui.

- **Onde você define as regras**
  - Infinitary: a política desta página, como perfil de configuração do Mac, Política de Grupo do Windows, arquivo de política ou endereço da política.
  - Claude Code: ajustes gerenciados, como `managed-settings.json`, um perfil de gerenciamento de dispositivos, o registro do Windows ou ajustes gerenciados pelo servidor.
  - Codex: `requirements.toml` e configuração gerenciada.
- **Como os lugares se combinam**
  - Infinitary: o valor mais rígido de todos os lugares vence, e um lugar que não pode ser lido conta como o mais rígido.
  - Claude Code: o nível gerenciado fica acima de todos os outros níveis de ajustes.
  - Codex: os requisitos limitam o que a configuração pode escolher.
- **Quais modos de aprovação são permitidos**
  - Infinitary: `allowedApprovalModes`.
  - Claude Code: `permissions.disableBypassPermissionsMode` e `permissions.disableAutoMode`.
  - Codex: `allowed_approval_policies` e `allowed_approvals_reviewers`.
- **Quando a tripulação pergunta a uma pessoa**
  - Infinitary: **Ações da tripulação**, um entre **Acesso total**, **Revisão automática** e **Perguntar antes**, um cartão para tudo que seja sensível ou custoso, e o clique de uma pessoa para cada mesclagem.
  - Claude Code: modos de permissão (`defaultMode`) e regras `ask`.
  - Codex: `approval_policy`.
- **As regras do revisor automático**
  - Infinitary: `autoReview`.
  - Claude Code: `autoMode`, com as mesmas quatro listas.
  - Codex: `guardian_policy_config` da Auto-review.
- **Cada ação que um tripulante faz**
  - Infinitary: uma verificação antes de cada ação em todo modelo, em que leituras e edições dentro da própria cópia do tripulante rodam e o modo de aprovação decide o resto.
  - Claude Code: hooks `PreToolUse` e regras de permissão (`permissions.allow`, `ask` e `deny`).
  - Codex: a política de aprovação e o sandbox.
- **O que a tripulação pode tocar**
  - Infinitary: cada tripulante trabalha na própria cópia do projeto, e o Infinitary não tem sandbox próprio.
  - Claude Code: `sandbox` e regras de permissão.
  - Codex: `allowed_permission_profiles` ou `allowed_sandbox_modes`.
- **Quais ferramentas externas são alcançadas**
  - Infinitary: integrações, com cada ação permitida sempre, para uma tarefa, uma vez, ou perguntada a cada vez.
  - Claude Code: `allowedMcpServers` e `deniedMcpServers`.
  - Codex: `mcp_servers`.
- **O navegador da tripulação e as conexões de outros dispositivos**
  - Infinitary: `disableBrowser` e `disableRemoteAccess`.
  - Claude Code e Codex: nada equivalente.
- **Qual modelo roda**
  - Infinitary: as contas que a pessoa conecta, e os modelos que o Infinitary escolhe entre elas.
  - Claude Code: `model` e `availableModels`.
  - Codex: `model`.
- **Registros de uso para a sua empresa**
  - Infinitary: uma configuração de relatórios do Claude Code nos ajustes gerenciados continua enviando relatórios, e `disableUsageConnection` desativa os relatórios próprios da pessoa.
  - Claude Code: chaves de relatório em `env` e `otelHeadersHelper`.
  - Codex: `otel`.

Os requisitos do Codex não são lidos: um modelo do Codex roda dentro do Infinitary, por meio do Pi, onde a política desta página é a única.
Escreva de novo aqui uma política existente do Codex; até fazer isso, um modelo do Codex segue só a política desta página.

### O que o Claude Code e o Antigravity ainda aplicam {#what-claude-code-and-antigravity-still-enforce}

Dois dos programas pelos quais o Infinitary roda modelos são programas completos com uma política de empresa própria, que eles aplicam dentro de cada sessão, seja o que for que o Infinitary peça.
Um modelo em qualquer um deles responde a duas políticas, a desta página e a do programa; um modelo pelo Pi responde só à desta página.

- O **Claude Code** lê os ajustes gerenciados dele em toda sessão: as regras `deny` e `ask`, o sandbox, as listas de servidores MCP, as regras `autoMode` do modo automático e os modos de permissão que ele aceita.
  O Infinitary pede a ele só um modo que esses ajustes permitam: ignorar permissões quando permitido, senão o modo automático, senão o modo de perguntar antes, em que toda ação, exceto uma leitura ou uma edição dentro da própria cópia do tripulante, espera pelo sim da pessoa em um cartão.
  Uma ação que o Claude Code retém para uma pessoa só roda depois do sim da pessoa em um cartão.
  Quando sua política do Claude Code força o modo automático, o próprio revisor do Claude decide cada ação, com suas regras `autoReview` passadas a ele como a configuração `autoMode` dele, e o revisor do Infinitary não é consultado também, então duas revisões nunca se somam.
  Ajustes → **Geral** mostra uma política do Claude Code que desativa a opção de ignorar permissões, e diz em qual modo os tripulantes do Claude trabalham.
- O **Antigravity** roda o próprio loop de agente sob a conta Google da pessoa e os termos do Google.
  Ele pergunta ao Infinitary antes de cada ação, e o Infinitary responde a cada uma pela mesma verificação de todos os outros modelos, com o próprio revisor em **Revisão automática**.
  Uma ação que o Antigravity recusa por conta própria continua recusada.

O Infinitary nunca afrouxa a política de nenhum dos dois programas: ele não passa nenhuma configuração que a enfraqueça, e nunca roda uma ação recusada de outro jeito.
