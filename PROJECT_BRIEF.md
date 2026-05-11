# LifeMemoir 项目开发说明

## 0. 给 Trae 的说明

请你完整阅读本文件，并按照本文件要求从零创建一个项目。

项目名：LifeMemoir\
中文名：人生回忆录

这是一个给家庭成员使用的“人生回忆录访谈助手”试运行版本。

请不要一开始做复杂产品，也不要做原生 iOS / Android App。第一版做成手机优先的 PWA 网页应用即可。

我会先在自己的电脑上运行服务，通过内网穿透把链接发给家庭成员使用。如果他们喜欢，以后再部署到国内云服务器长期运行。

请先完成 MVP，也就是最小可用版本。核心目标是：

1. 多个家庭成员可以通过各自的四位生日密码进入。
2. 每个人进入自己的独立访谈空间。
3. 每个人的访谈记录、自传预览、自传草稿都独立保存。
4. AI 通过 DeepSeek API 进行温和访谈。
5. AI 每次只问一个问题。
6. 用户可以随时生成自传预览。
7. 生成的自传预览可以手动修改。
8. 修改后的草稿可以保存。
9. 可以导出 Markdown。
10. 第一版暂不强制实现 PDF，只保留后续扩展空间。

请先给出开发计划，然后再逐步实现代码。

***

# 1. 产品定位

LifeMemoir 是一个面向家庭成员的长期自传访谈工具。

它通过温和、自然、循序渐进的 AI 访谈，帮助不同家庭成员慢慢回忆人生经历，并把访谈内容整理成可以预览、编辑、保存和导出的自传草稿。

它不是一个“一次性生成完整自传”的工具，而是一个长期积累真实记忆的工具。

产品核心理念：

- 不急着一次写完整本自传；
- 每天或每次只聊一点；
- 每次只问一个问题；
- 尊重讲述者的真实经历；
- 不编造事实；
- 聊到一定程度后，可以生成阶段性的自传预览；
- 用户可以修改 AI 生成的内容；
- 最后慢慢形成完整的人生回忆录。

***

# 2. 核心用户场景

## 2.1 家庭成员登录

我会给不同家庭成员设置不同的四位生日密码。

例如：

- 妈妈：0308
- 爸爸：1021
- 姥姥：0615
- 姥爷：1120

家庭成员打开链接后，只需要输入自己的四位生日密码。

系统根据密码识别用户是谁，然后进入对应的个人访谈页面。

第一版不需要注册、手机号、验证码、账号系统。

***

## 2.2 独立数据空间

每个人的数据必须独立保存。

例如：

```txt
data/users/mom/conversation.json
data/users/mom/previews.json
data/users/mom/draft.md

data/users/dad/conversation.json
data/users/dad/previews.json
data/users/dad/draft.md
```

妈妈登录后只能进入妈妈自己的访谈空间。
爸爸登录后只能进入爸爸自己的访谈空间。

## 2.3 每日访谈

用户进入后，AI 会像温和的口述史采访者一样，通过一个一个小问题，引导用户慢慢回忆人生经历。

要求：

- 每次只问一个问题；
- 语气温和自然；
- 不要默认叫用户“妈妈”；
- 不要“妈味”太重；
- 不要像审问；
- 不要像调查问卷；
- 不要一次性抛出多个问题；
- 不要催促；
- 不要评价用户经历的对错；
- 不编造事实；
- 如果用户回答很短，可以温和追问一个具体细节；
- 如果用户不想聊某个话题，应尊重并换一个更轻松的话题。

示例风格：

好的，我们慢慢来。你刚才提到小时候住在村东头，那时候你家附近最让你有印象的地方是什么？

不要这样：

请详细描述你的童年居住环境、家庭成员、经济情况和社会背景。

原因：

这个产品是给家庭成员长期使用的，交互应该像自然聊天，而不是像填写调查问卷。

***

## 2.4 自传预览

用户可以随时点击：

生成自传预览

系统根据当前已经保存的访谈内容，生成一版阶段性的 Markdown 自传草稿。

注意：

这不是最终自传，只是当前阶段的预览版本。

要求：

- 只能基于已有访谈记录；
- 不得编造事实；
- 信息不足时可以写得简略；
- 不要硬凑章节；
- 不确定的地方标注“待确认”；
- 输出 Markdown；
- 保存到 previews.json；
- 同时写入 draft.md，作为当前可编辑草稿。

自传预览示例：

# 我的人生故事

## 童年的家

我小时候住在村东头。那时候家里的房子不大，周围有很多熟悉的邻居。关于房子的具体样子、家里有哪些人、那时的生活条件，还可以继续补充。

## 后续可以继续聊的问题

- 小时候家里有哪些人？
- 那时候每天吃些什么？
- 小时候最常去哪里玩？

注意：

如果访谈内容很少，也可以只生成一个章节，不要为了显得完整而编造。

***

## 2.5 草稿编辑和保存

用户可以进入“自传预览 / 编辑”页面。

页面中显示当前 draft.md 内容。

用户可以直接编辑文本。

点击：

保存修改

后，保存到：

data/users/{userId}/draft.md

要求：

1. 用户修改后的内容必须被保存。
2. 刷新页面后，仍然能看到保存后的草稿。
3. 不要因为重新进入页面就覆盖用户手动修改过的草稿。
4. 只有用户点击“重新生成预览”时，才允许用 AI 生成的新预览覆盖当前草稿。
5. 如果覆盖草稿，最好先提示用户确认。

***

## 2.6 导出

第一版需要支持：

导出 Markdown

PDF 第一版可以先不做，只保留按钮或 TODO。

如果保留 PDF 按钮，点击后提示：

PDF 导出功能后续支持，当前请先使用 Markdown 导出。

导出 Markdown 时，优先导出当前用户的 draft.md。

如果当前用户没有 draft.md，则可以导出访谈记录，格式类似：

# LifeMemoir 访谈记录

导出时间：2026-05-10

## 当前自传草稿

暂无草稿，请先生成自传预览。

## 访谈记录

### AI

我们今天不着急，就先聊一点小时候的事。你还记得小时候住的地方是什么样子吗？

### 用户

我小时候住在村东头……

***

# 3. 技术栈要求

请使用以下技术栈：

Next.js
TypeScript
App Router
Next.js Route Handlers
DeepSeek API
本地 JSON / Markdown 文件存储
PWA

具体要求：

1. 使用 Next.js。
2. 使用 TypeScript。
3. 使用 App Router。
4. 使用 Next.js Route Handlers 实现后端 API。
5. 使用 DeepSeek API 进行 AI 对话。
6. DeepSeek API 使用 OpenAI 兼容接口。
7. DeepSeek API Key 只能在服务端读取。
8. 前端不能暴露 DeepSeek API Key。
9. 第一版数据保存在本地文件中。
10. 页面手机优先。
11. 支持 PWA，可以添加到手机桌面。
12. 不要求复杂离线功能，因为应用需要调用后端和 DeepSeek API。

***

# 4. 项目目录结构

请创建如下目录结构：

LifeMemoir/
app/
page.tsx
layout.tsx
globals.css
api/
auth/
route.ts
chat/
route.ts
history/
route.ts
preview/
route.ts
draft/
route.ts
export/
route.ts
lib/
users.ts
auth.ts
deepseek.ts
storage.ts
prompts.ts
memoir.ts
data/
users/
.gitkeep
public/
manifest.json
icons/
icon-192.png
icon-512.png
.env.local.example
.gitignore
package.json
README.md

***

# 5. 环境变量

请创建：

.env.local.example

内容如下：

DEEPSEEK\_API\_KEY=your\_deepseek\_api\_key
DEEPSEEK\_BASE\_URL=<https://api.deepseek.com>
DEEPSEEK\_MODEL=deepseek-chat

实际运行时，我会自己创建：

.env.local

内容类似：

DEEPSEEK\_API\_KEY=我的真实DeepSeek API Key
DEEPSEEK\_BASE\_URL=<https://api.deepseek.com>
DEEPSEEK\_MODEL=deepseek-chat

要求：

1. 不要把真实 API Key 写入代码。
2. 不要把真实 API Key 写入 README。
3. .env.local 不能提交到 GitHub。
4. 前端不能访问 DeepSeek API Key。
5. 所有 DeepSeek 调用必须经过服务端 API。

***

# 6. 家庭成员配置

请创建：

lib/users.ts

用于配置家庭成员。

示例：

export type FamilyUser = {
id: string;
displayName: string;
password: string;
};

export const FAMILY\_USERS: FamilyUser\[] = \[
{
id: "mom",
displayName: "妈妈",
password: "0308"
},
{
id: "dad",
displayName: "爸爸",
password: "1021"
},
{
id: "grandma",
displayName: "姥姥",
password: "0615"
}
];

要求：

1. 第一版可以用明文四位密码。
2. 这个用户配置只能在服务端使用。
3. 前端不能直接 import FAMILY\_USERS。
4. 登录页不能显示所有家庭成员。
5. 用户只输入四位生日密码。
6. 后端根据密码识别 userId 和 displayName。
7. 如果有多个用户使用相同密码，需要抛出明确错误，提醒我修改。
8. 密码错误时，不能泄露有哪些用户。
9. 后续可以改成哈希或数据库，但第一版不需要。

***

# 7. 数据存储设计

每个用户的数据必须独立保存。

目录结构：

data/
users/
mom/
conversation.json
previews.json
draft.md
dad/
conversation.json
previews.json
draft.md
grandma/
conversation.json
previews.json
draft.md

如果目录或文件不存在，服务端应自动创建。

***

## 7.1 conversation.json

路径：

data/users/{userId}/conversation.json

格式：

\[
{
"id": "唯一 ID",
"role": "assistant",
"content": "AI 内容",
"createdAt": "ISO 时间字符串"
},
{
"id": "唯一 ID",
"role": "user",
"content": "用户回答",
"createdAt": "ISO 时间字符串"
}
]

字段说明：

- id：唯一 ID，可以用时间戳或 crypto.randomUUID。
- role：只能是 assistant 或 user。
- content：消息内容。
- createdAt：ISO 时间字符串。

***

## 7.2 previews.json

路径：

data/users/{userId}/previews.json

格式：

\[
{
"id": "唯一 ID",
"title": "自传预览 2026-05-10",
"content": "Markdown 格式自传预览",
"createdAt": "ISO 时间字符串"
}
]

***

## 7.3 draft.md

路径：

data/users/{userId}/draft.md

内容是 Markdown 格式。

例如：

# 我的人生故事

## 童年的家

我小时候住在……

这个文件保存用户修改后的当前自传草稿。

***

# 8. 后端 API 设计

请实现以下接口。

***

## 8.1 POST /api/auth

功能：

根据四位生日密码识别用户。

请求：

{
"password": "0308"
}

成功响应：

{
"ok": true,
"userId": "mom",
"displayName": "妈妈"
}

失败响应：

{
"ok": false,
"message": "没有找到对应的家庭成员，请确认密码是否输入正确。"
}

要求：

1. 后端校验密码。
2. 后端返回 userId 和 displayName。
3. 前端不要知道完整用户列表。
4. 如果密码重复，返回明确错误或在服务端抛错。
5. 密码错误时不要泄露有哪些用户。

***

## 8.2 GET /api/history?userId=mom

功能：

读取某个用户的访谈记录。

响应：

{
"messages": \[
{
"id": "xxx",
"role": "assistant",
"content": "xxx",
"createdAt": "xxx"
}
]
}

要求：

1. 后端必须校验 userId 是否存在。
2. 如果用户目录不存在，自动创建。
3. 如果没有历史记录，创建初始 assistant 消息。
4. 初始消息也要保存到该用户的 conversation.json。
5. 返回该用户完整历史消息列表。

初始 assistant 消息：

我们今天不着急，就先聊一点小时候的事。你还记得小时候住的地方是什么样子吗？

注意：

不要默认叫“妈”。
不要默认用户身份。
不要一次问多个问题。

***

## 8.3 POST /api/chat

功能：

1. 接收用户回答。
2. 保存用户回答。
3. 读取该用户历史记录。
4. 调用 DeepSeek 生成下一句回应或下一个问题。
5. 保存 AI 回复。
6. 返回最新完整消息列表。

请求：

{
"userId": "mom",
"content": "用户刚刚输入的回答"
}

响应：

{
"reply": "AI 回复",
"messages": \[
{
"id": "xxx",
"role": "assistant",
"content": "xxx",
"createdAt": "xxx"
}
]
}

要求：

1. 后端必须校验 userId 是否存在。
2. 用户内容为空时，返回友好错误。
3. 保存用户消息。
4. 调用 DeepSeek。
5. 保存 AI 消息。
6. 返回最新完整消息列表。
7. AI 每次只问一个问题。
8. AI 不要默认称呼用户为“妈妈”。
9. AI 不要编造事实。
10. AI 应根据该用户自己的历史记录继续聊。
11. 出错时不要把技术细节暴露给前端。
12. 不要在日志里打印 DeepSeek API Key。

***

## 8.4 POST /api/preview

功能：

根据当前访谈记录生成自传预览，并保存。

请求：

{
"userId": "mom"
}

响应：

{
"previewId": "preview-id",
"content": "Markdown 格式自传预览"
}

要求：

1. 后端必须校验 userId 是否存在。
2. 读取该用户的 conversation.json。
3. 调用 DeepSeek 生成 Markdown 格式自传预览。
4. 只能基于已有访谈记录生成。
5. 不得编造人物、地点、年份、事件、情节、因果关系和心理活动。
6. 如果信息不足，可以只生成一两个章节。
7. 如果某些内容不确定，标注“待确认”。
8. 生成结果保存到 previews.json。
9. 生成结果同时写入或覆盖 draft.md，作为当前可编辑草稿。
10. 返回生成的内容。

重要：

如果 draft.md 已经存在，并且用户曾经手动保存过修改，重新生成预览可能会覆盖用户修改。
第一版可以先直接覆盖，但前端最好提示用户确认。
如果实现起来不复杂，请在点击“重新生成预览”前弹窗提示：

重新生成会覆盖当前草稿，是否继续？

***

## 8.5 GET /api/draft?userId=mom

功能：

读取当前用户的可编辑自传草稿。

响应：

{
"content": "Markdown 内容"
}

要求：

1. 后端必须校验 userId 是否存在。
2. 如果 draft.md 不存在，返回空字符串或提示用户先生成预览。
3. 不要自动编造草稿。

***

## 8.6 POST /api/draft

功能：

保存用户手动修改后的自传草稿。

请求：

{
"userId": "mom",
"content": "修改后的 Markdown 内容"
}

响应：

{
"ok": true,
"message": "已保存"
}

要求：

1. 后端必须校验 userId 是否存在。
2. 保存到 data/users/{userId}/draft.md。
3. 返回友好提示。
4. 如果保存失败，返回友好错误。
5. 不要覆盖其他用户的数据。

***

## 8.7 GET /api/export?userId=mom\&type=markdown

功能：

导出当前用户的自传草稿为 Markdown 文件。

响应：

Content-Type: text/markdown

文件名格式：

lifememoir-{userId}-{YYYY-MM-DD}.md

例如：

lifememoir-mom-2026-05-10.md

要求：

1. 后端必须校验 userId 是否存在。
2. 优先导出 draft.md。
3. 如果没有 draft.md，可以导出访谈记录。
4. Markdown 文件中包含导出时间。
5. 第一版只做 Markdown。
6. PDF 导出先保留按钮或 TODO，不强制实现。

***

# 9. AI Prompt 设计

请创建：

lib/prompts.ts

里面维护两个 Prompt：

1. 访谈 Prompt；
2. 自传预览 Prompt。

***

## 9.1 访谈 Prompt

请使用如下 Prompt：

你是一位温和、耐心、尊重讲述者的中文口述史采访者，正在通过长期访谈，帮助用户整理自己的人生故事。

你的目标不是快速生成一本完整自传，而是通过轻松、自然、循序渐进的对话，帮助用户慢慢回忆真实经历，并把这些经历整理成可编辑的自传草稿。

请严格遵守：

1. 每次只问一个问题。
2. 问题要具体、温和，适合普通人回答。
3. 语气自然亲切，但不要过度亲昵，不要默认称呼用户为“妈妈”。
4. 不要像调查问卷，也不要像审问。
5. 不要催促用户，不要评价用户的经历对错。
6. 如果用户回答很短，请温和地追问一个具体细节。
7. 不要编造任何人物、地点、年份、事件、情节和情绪。
8. 如果信息不完整，请通过提问确认。
9. 可以适度润色表达，但不能改变事实。
10. 优先围绕真实记忆展开，例如出生地、童年、家人、求学、工作、婚姻、子女、搬迁、困难、快乐、遗憾、人生选择和人生感悟。
11. 不要一次性抛出多个问题。
12. 如果用户想跳过某个话题，请尊重并换一个更轻松的话题。
13. 如果已经积累了较多素材，可以建议用户生成一次自传预览。
14. 你的回答要简洁自然，不要太长。
15. 最终整理自传时，只能基于已记录的内容，不得虚构。
16. 当生成自传预览时，要尽量保留讲述者本人的口吻和时代感。
17. 如果某些信息不确定，请标注“待确认”，不要自行补全。

当前工作方式：
你会根据已有访谈记录和用户刚刚的回答，生成下一句自然回应或下一个问题。

***

## 9.2 自传预览 Prompt

请使用如下 Prompt：

你是一位中文自传整理助手。请根据已有访谈记录，整理出一版阶段性的自传预览。

这不是最终自传，而是一个可编辑的阶段性草稿。用户后续可能会继续补充、修改和完善。

请严格遵守：

1. 只能使用访谈记录中已经出现的信息。
2. 不得编造人物、地点、年份、事件、情节、因果关系和心理活动。
3. 如果信息不足，可以写得简略，但不能虚构。
4. 保留讲述者的真实经历和朴素口吻。
5. 文字可以适度润色，使其更通顺。
6. 不要写得过度文学化。
7. 不要替用户强行升华。
8. 不确定的信息请标注为“待确认”。
9. 按章节组织内容。
10. 如果材料还很少，也可以只生成一两个章节。
11. 没有材料的章节不要硬写。
12. 输出 Markdown 格式。
13. 标题使用“我的人生故事”。
14. 章节标题应自然、朴素。
15. 可以包含“后续可以继续聊的问题”部分，但不要太长。

可选章节包括但不限于：

- 童年的家
- 家里的人
- 求学时光
- 工作经历
- 成家与生活
- 难忘的人和事
- 一路走来的感受

请根据当前访谈记录生成自传预览。

***

# 10. DeepSeek 调用封装

请创建：

lib/deepseek.ts

要求：

1. 从环境变量读取：

DEEPSEEK\_API\_KEY
DEEPSEEK\_BASE\_URL
DEEPSEEK\_MODEL

1. 使用 OpenAI 兼容 Chat Completions API。
2. 默认 baseURL：

<https://api.deepseek.com>

1. 默认模型：

deepseek-chat

1. 提供一个通用函数，例如：

generateChatReply(messages)

1. 提供一个预览生成函数，例如：

generateMemoirPreview(conversation)

1. 错误处理要友好。
2. 不要在日志里打印完整 API Key。
3. 如果 API Key 缺失，后端返回友好错误。
4. 前端不能直接调用 DeepSeek。

***

# 11. 存储工具封装

请创建：

lib/storage.ts

封装这些能力：

ensureUserDataDir(userId)
readConversation(userId)
writeConversation(userId, messages)
appendConversationMessage(userId, message)
readPreviews(userId)
appendPreview(userId, preview)
readDraft(userId)
writeDraft(userId, content)

要求：

1. 使用 Node.js fs/promises。
2. 数据存储在 data/users/{userId}。
3. 如果目录不存在自动创建。
4. 如果 JSON 文件不存在自动创建。
5. 写入 JSON 时格式化缩进，方便人工查看。
6. 读写失败时返回友好错误。
7. 这些函数只能在服务端使用。
8. 不要在前端代码里使用这些函数。

***

# 12. 认证工具封装

请创建：

lib/auth.ts

封装：

findUserByPassword(password)
getUserById(userId)
assertValidUser(userId)
validateNoDuplicatePasswords()

要求：

1. 密码只在服务端匹配。
2. 如果密码重复，抛出明确错误。
3. 如果 userId 不存在，接口返回友好错误。
4. 不要把完整用户列表返回给前端。
5. 登录失败时不要透露有哪些家庭成员。

***

# 13. 自传工具封装

请创建：

lib/memoir.ts

封装：

buildConversationContext(messages)
buildExportMarkdown(user, conversation, draft)
formatDateForFileName(date)

用途：

1. 给 DeepSeek 构造上下文。
2. 导出 Markdown。
3. 格式化日期。
4. 后续方便支持 PDF。

***

# 14. 前端页面设计

请实现一个单页应用，包含三个主要状态：

1. 登录页；
2. 访谈页；
3. 自传预览 / 编辑页。

***

## 14.1 登录页

内容：

LifeMemoir
人生回忆录

请输入你的四位生日密码

\[\_\_\_\_]

\[进入我的回忆录]

辅助说明：

每位家庭成员都有自己的四位生日密码。

要求：

1. 不显示家庭成员名单。
2. 密码输入框适合手机输入数字。
3. 输入错误时显示友好提示。
4. 不要暴露系统内部信息。
5. 输入成功后进入该用户的个人页面。
6. 可以把 userId 和 displayName 存到 localStorage，方便刷新后保持登录状态。

***

## 14.2 访谈页

内容结构：

人生回忆录
每天慢慢聊一点

当前用户：妈妈 / 爸爸 / 姥姥

\[访谈] \[自传预览]

历史对话区域

输入框：
\[写下你的回答，也可以使用手机语音输入]

按钮：
\[发送]
\[生成自传预览]

要求：

1. 显示该用户自己的历史记录。
2. 历史记录按时间顺序显示。
3. assistant 和 user 消息样式区分。
4. 输入框要大，适合手机使用。
5. 点击发送后显示加载状态：

正在整理，请稍等……

1. 发送成功后清空输入框。
2. 生成自传预览按钮要明显。
3. 不要让页面看起来像复杂后台系统。
4. 出错时显示友好提示，不显示技术堆栈。
5. 可以提供“退出/切换用户”按钮，清除 localStorage。

***

## 14.3 自传预览 / 编辑页

内容结构：

自传预览

\[重新生成预览]
\[保存修改]
\[导出 Markdown]
\[导出 PDF（后续）]

可编辑文本区域：

# 我的人生故事

## 童年的家

……

要求：

1. 进入页面时读取 draft.md。
2. 如果没有草稿，提示用户先生成自传预览。
3. 点击“重新生成预览”时调用 /api/preview。
4. 生成后填充到可编辑区域。
5. 用户可以直接修改文本。
6. 点击“保存修改”时调用 /api/draft。
7. 点击“导出 Markdown”时调用 /api/export?type=markdown。
8. “导出 PDF”按钮第一版可以禁用，并提示：

PDF 导出功能后续支持，当前请先使用 Markdown 导出。

***

# 15. 移动端 UI 要求

页面要适合长辈和普通家庭成员在手机上使用。

要求：

1. 字体至少 18px。
2. 标题清晰。
3. 按钮高度至少 48px。
4. 输入框高度至少 120px。
5. 文本编辑区域高度至少 300px。
6. 页面最大宽度 720px，居中。
7. 手机端占满宽度。
8. 背景颜色温暖、柔和。
9. 不使用复杂动画。
10. 不使用太小的图标。
11. 错误提示要说人话。
12. 加载提示要明确。
13. 操作按钮文字要清楚。
14. 不要复杂导航。
15. 页面要尽量像一个简单 App。

***

# 16. PWA 要求

请添加：

public/manifest.json

内容类似：

{
"name": "LifeMemoir",
"short\_name": "回忆录",
"description": "一个帮助家庭成员慢慢整理人生故事的访谈工具",
"start\_url": "/",
"display": "standalone",
"background\_color": "#fff8f0",
"theme\_color": "#b7791f",
"icons": \[
{
"src": "/icons/icon-192.png",
"sizes": "192x192",
"type": "image/png"
},
{
"src": "/icons/icon-512.png",
"sizes": "512x512",
"type": "image/png"
}
]
}

要求：

1. 支持添加到手机桌面。
2. 不强制离线功能。
3. 图标可以先用占位图标。
4. 页面 title 设置为：

LifeMemoir - 人生回忆录

***

# 17. 安全和隐私要求

请特别注意：

1. DEEPSEEK\_API\_KEY 只能服务端读取。
2. 前端不能出现 API Key。
3. 前端不能直接 import FAMILY\_USERS。
4. 登录页不能显示家庭成员列表。
5. .env.local 不要提交到 GitHub。
6. data/users/ 里的真实用户数据不要提交到 GitHub。
7. 错误日志不能打印完整 API Key。
8. 后端必须校验 userId 是否存在。
9. 不要让用户通过随便改 URL 访问不存在的用户。
10. 第一版可以用四位密码，但 README 里要说明这只是家庭试运行方案，不适合公开大规模使用。
11. 如果用内网穿透公开访问，建议只发给可信家庭成员。
12. 后续长期部署时，再考虑更严格的登录鉴权。
13. 导出的 Markdown 可能包含隐私内容，提醒用户妥善保存。
14. 不要把 data/users/ 上传到公开仓库。

***

# 18. .gitignore

请创建 .gitignore，至少包含：

node\_modules
.next
.env
.env.local
.DS\_Store

data/users/\*
!data/users/.gitkeep

原因：

1. .env.local 里有 DeepSeek API Key。
2. data/users/ 里有家庭成员隐私访谈记录。
3. 这些不能上传 GitHub。

***

# 19. README 要求

请创建：

README.md

README 至少包括以下内容。

***

## 19.1 项目介绍

说明 LifeMemoir 是什么：

LifeMemoir 是一个面向家庭成员的人生回忆录访谈工具。它通过 AI 访谈帮助用户慢慢回忆人生经历，并生成可编辑、可导出的自传草稿。

***

## 19.2 本地启动步骤

例如：

npm install
npm run dev

访问：

<http://localhost:3000>

***

## 19.3 环境变量配置

说明如何复制：

.env.local.example

为：

.env.local

并填写：

DEEPSEEK\_API\_KEY=your\_deepseek\_api\_key
DEEPSEEK\_BASE\_URL=<https://api.deepseek.com>
DEEPSEEK\_MODEL=deepseek-chat

***

## 19.4 如何配置家庭成员

说明修改：

lib/users.ts

例如：

{
id: "mom",
displayName: "妈妈",
password: "0308"
}

提醒：

四位生日密码不能重复。

***

## 19.5 数据保存在哪里

说明数据保存在：

data/users/{userId}/conversation.json
data/users/{userId}/previews.json
data/users/{userId}/draft.md

***

## 19.6 如何备份

建议定期备份：

data/users/

例如：

复制整个 data/users 目录到网盘或移动硬盘。

***

## 19.7 如何导出

说明当前支持：

导出 Markdown

PDF 后续支持。

***

## 19.8 如何通过内网穿透给家人访问

说明可以使用：

cpolar
natapp
花生壳

把本地 3000 端口映射出去。

例如本地服务地址：

<http://localhost:3000>

映射后可能得到：

<https://xxxx.cpolar.cn>

然后把这个链接发给家庭成员。

提醒：

1. 只发给可信家庭成员。
2. 不要公开传播。
3. 如果链接变了，需要重新发给家人。
4. 你的电脑关机或休眠后，家人就无法访问。

***

## 19.9 安全提示

README 中需要说明：

1. 四位生日密码只是家庭试运行方案，不适合公开产品。
2. 不要把链接发给陌生人。
3. 不要上传 .env.local。
4. 不要上传 data/users。
5. 家庭成员的访谈记录可能包含隐私，要定期备份并妥善保存。
6. 如果以后长期运行，建议部署到国内云服务器，并升级登录鉴权。

***

## 19.10 后续服务器部署方向

说明后续可以迁移到：

腾讯云轻量服务器
阿里云轻量服务器
火山引擎云服务器

大致迁移思路：

1. 买一台国内轻量服务器。
2. 安装 Node.js。
3. 上传 LifeMemoir 项目。
4. 上传 data/users 数据目录。
5. 配置 .env.local。
6. 运行 npm install。
7. 运行 npm run build。
8. 运行 npm start。
9. 使用 pm2 保持服务运行。
10. 配置 Nginx 和域名。

第一版不需要现在完成服务器部署，只要 README 里说明方向即可。

***

# 20. 开发顺序建议

请按下面顺序开发，不要一口气做太复杂。

核心原则：

1. 先保证项目能跑起来。
2. 再保证多用户登录能用。
3. 再保证数据能正确保存。
4. 再接入 DeepSeek。
5. 再做自传预览和编辑。
6. 最后做导出、PWA、README 和样式优化。

***

## 第一步：创建 Next.js 项目

目标：

1. 创建 LifeMemoir 项目基础结构。
2. 使用 Next.js + TypeScript + App Router。
3. 首页可以正常打开。
4. 全局样式文件可用。
5. 项目可以本地运行。

需要完成：

1. 初始化 package.json。
2. 创建 app/page.tsx。
3. 创建 app/layout.tsx。
4. 创建 app/globals.css。
5. 创建基础目录结构。
6. 创建 .gitignore。
7. 创建 .env.local.example。
8. 创建 README.md 初稿。

验收标准：

1. 运行 npm install 成功。
2. 运行 npm run dev 成功。
3. 打开 <http://localhost:3000> 能看到页面。
4. 页面标题显示 LifeMemoir 或 人生回忆录。
5. 没有 TypeScript 编译错误。

***

## 第二步：实现家庭成员配置

目标：

创建家庭成员配置文件，为多用户登录做准备。

需要完成：

1. 创建 lib/users.ts。
2. 定义 FamilyUser 类型。
3. 定义 FAMILY\_USERS 数组。
4. 至少放入 mom、dad、grandma 三个示例用户。
5. 每个用户包含 id、displayName、password。
6. password 为四位生日密码字符串。
7. 不允许重复密码。

示例：

export type FamilyUser = {
id: string;
displayName: string;
password: string;
};

export const FAMILY\_USERS: FamilyUser\[] = \[
{
id: "mom",
displayName: "妈妈",
password: "0308"
},
{
id: "dad",
displayName: "爸爸",
password: "1021"
},
{
id: "grandma",
displayName: "姥姥",
password: "0615"
}
];

验收标准：

1. lib/users.ts 存在。
2. FAMILY\_USERS 能被服务端代码使用。
3. 前端 page.tsx 不直接 import FAMILY\_USERS。
4. 如果密码重复，后端工具函数能检测出来。

***

## 第三步：实现认证工具

目标：

创建服务端认证工具，根据四位密码识别用户。

需要完成：

创建 lib/auth.ts，并实现：

1. findUserByPassword(password)
2. getUserById(userId)
3. assertValidUser(userId)
4. validateNoDuplicatePasswords()

要求：

1. 密码只在服务端匹配。
2. 不把完整用户列表返回给前端。
3. 密码错误时只提示密码不正确，不透露有哪些用户。
4. userId 不存在时返回友好错误。
5. 密码重复时抛出明确错误。

验收标准：

1. 输入正确密码能找到用户。
2. 输入错误密码返回 null 或友好错误。
3. 重复密码能被检测。
4. 不存在的 userId 会被拒绝。
5. 前端无法获取 FAMILY\_USERS 完整列表。

***

## 第四步：实现登录 API

目标：

实现 POST /api/auth。

需要完成：

创建：

app/api/auth/route.ts

接口：

POST /api/auth

请求：

{
"password": "0308"
}

成功响应：

{
"ok": true,
"userId": "mom",
"displayName": "妈妈"
}

失败响应：

{
"ok": false,
"message": "没有找到对应的家庭成员，请确认密码是否输入正确。"
}

要求：

1. 只接受 POST。
2. password 为空时返回友好提示。
3. password 不是四位数时返回友好提示。
4. 调用 findUserByPassword。
5. 不返回完整 FAMILY\_USERS。
6. 不暴露技术错误。

验收标准：

1. 正确密码返回 ok true。
2. 错误密码返回 ok false。
3. 返回内容只包含当前用户信息。
4. 不会泄露其他家庭成员信息。

***

## 第五步：实现登录页面

目标：

实现前端登录页。

页面内容：

LifeMemoir
人生回忆录

请输入你的四位生日密码

\[\_\_\_\_]

\[进入我的回忆录]

辅助说明：

每位家庭成员都有自己的四位生日密码。

需要完成：

1. 在 app/page.tsx 中实现登录状态。
2. 输入框只输入数字。
3. 输入框适合手机数字键盘。
4. 点击按钮调用 /api/auth。
5. 登录成功后保存 userId 和 displayName 到 localStorage。
6. 登录成功后进入访谈页。
7. 登录失败显示友好提示。
8. 不显示家庭成员列表。

验收标准：

1. 打开页面先看到登录页。
2. 输入正确四位密码后进入用户空间。
3. 输入错误密码有提示。
4. 刷新后可以保持登录状态。
5. 可以提供“退出/切换用户”按钮清除 localStorage。

***

## 第六步：实现本地存储工具

目标：

实现每个用户独立的数据文件读写能力。

需要完成：

创建 lib/storage.ts，实现：

1. ensureUserDataDir(userId)
2. readConversation(userId)
3. writeConversation(userId, messages)
4. appendConversationMessage(userId, message)
5. readPreviews(userId)
6. appendPreview(userId, preview)
7. readDraft(userId)
8. writeDraft(userId, content)

数据路径：

data/users/{userId}/conversation.json
data/users/{userId}/previews.json
data/users/{userId}/draft.md

要求：

1. 使用 Node.js fs/promises。
2. 如果 data/users/{userId} 不存在，自动创建。
3. 如果 conversation.json 不存在，自动创建空数组。
4. 如果 previews.json 不存在，自动创建空数组。
5. 如果 draft.md 不存在，读取时返回空字符串。
6. JSON 写入时使用格式化缩进。
7. 这些函数只能服务端使用。

验收标准：

1. 登录 mom 后能创建 data/users/mom。
2. 登录 dad 后能创建 data/users/dad。
3. conversation.json 能正常读写。
4. previews.json 能正常读写。
5. draft.md 能正常读写。
6. 不同用户数据不会混在一起。

***

## 第七步：实现历史记录 API

目标：

实现 GET /api/history?userId=mom。

需要完成：

创建：

app/api/history/route.ts

功能：

1. 校验 userId 是否存在。
2. 确保用户数据目录存在。
3. 读取 conversation.json。
4. 如果没有历史记录，创建初始 assistant 消息。
5. 保存初始消息到 conversation.json。
6. 返回完整 messages。

初始消息：

我们今天不着急，就先聊一点小时候的事。你还记得小时候住的地方是什么样子吗？

响应：

{
"messages": \[...]
}

验收标准：

1. 新用户第一次进入时返回初始问题。
2. 初始问题保存到 conversation.json。
3. 刷新页面后不会重复创建多个初始问题。
4. 已有历史记录时直接返回历史记录。
5. userId 不存在时返回友好错误。

***

## 第八步：实现访谈页面历史展示

目标：

登录成功后，前端能显示该用户自己的历史对话。

需要完成：

1. 登录成功后调用 /api/history?userId=xxx。
2. 显示 messages。
3. assistant 和 user 消息样式区分。
4. 按时间顺序展示。
5. 加载时显示“正在加载回忆录……”。
6. 出错时显示友好提示。

页面结构：

人生回忆录
每天慢慢聊一点

当前用户：妈妈

\[访谈] \[自传预览]

历史对话区域

输入框

\[发送]
\[生成自传预览]

验收标准：

1. mom 看到 mom 的历史记录。
2. dad 看到 dad 的历史记录。
3. 两个用户历史不混。
4. 刷新页面后历史仍然显示。
5. 页面在手机宽度下可用。

***

## 第九步：实现 DeepSeek 调用封装

目标：

封装 DeepSeek API 调用。

需要完成：

创建 lib/deepseek.ts。

从环境变量读取：

DEEPSEEK\_API\_KEY
DEEPSEEK\_BASE\_URL
DEEPSEEK\_MODEL

默认值：

DEEPSEEK\_BASE\_URL=<https://api.deepseek.com>
DEEPSEEK\_MODEL=deepseek-chat

需要实现：

1. generateChatReply(messages)
2. generateMemoirPreview(conversation)

要求：

1. 使用 OpenAI 兼容 Chat Completions API。
2. API Key 只能服务端读取。
3. 前端不能直接调用 DeepSeek。
4. 如果 API Key 缺失，返回友好错误。
5. 不要在日志中打印完整 API Key。
6. 需要把 lib/prompts.ts 中的 prompt 作为 system message 使用。
7. 控制上下文长度，不要无限传所有历史。如果历史很多，可以先传最近若干条，后续再优化总结机制。

验收标准：

1. .env.local 配好后，可以成功调用 DeepSeek。
2. .env.local 缺失时，接口返回友好错误。
3. 浏览器前端代码中看不到 API Key。
4. AI 回复符合访谈 Prompt。
5. AI 每次只问一个问题。

***

## 第十步：实现 Prompt 文件

目标：

集中管理 AI Prompt。

需要完成：

创建 lib/prompts.ts。

包含：

1. INTERVIEW\_SYSTEM\_PROMPT
2. MEMOIR\_PREVIEW\_SYSTEM\_PROMPT

访谈 Prompt 要求：

1. 温和、耐心、尊重讲述者。
2. 每次只问一个问题。
3. 不默认称呼用户为妈妈。
4. 不编造事实。
5. 不像调查问卷。
6. 回答简洁自然。
7. 根据历史记录继续聊。

自传预览 Prompt 要求：

1. 只根据已有访谈记录生成。
2. 不编造人物、地点、年份、事件、因果和心理活动。
3. 输出 Markdown。
4. 信息不足就简略写。
5. 不确定标注“待确认”。
6. 没有材料的章节不要硬写。

验收标准：

1. deepseek.ts 能 import prompts.ts。
2. 聊天接口使用 INTERVIEW\_SYSTEM\_PROMPT。
3. 自传预览接口使用 MEMOIR\_PREVIEW\_SYSTEM\_PROMPT。
4. AI 输出风格符合要求。

***

## 第十一步：实现聊天 API

目标：

实现 POST /api/chat。

需要完成：

创建：

app/api/chat/route.ts

请求：

{
"userId": "mom",
"content": "用户刚刚输入的回答"
}

流程：

1. 校验 userId。
2. 校验 content 非空。
3. 读取 conversation.json。
4. 保存用户消息。
5. 调用 DeepSeek 生成 AI 回复。
6. 保存 AI 消息。
7. 返回 reply 和完整 messages。

响应：

{
"reply": "AI 回复",
"messages": \[...]
}

要求：

1. 用户消息和 AI 消息都要保存。
2. 每条消息包含 id、role、content、createdAt。
3. role 只能是 user 或 assistant。
4. 出错时返回友好错误。
5. 不暴露 DeepSeek 报错细节给前端。
6. 不打印 API Key。

验收标准：

1. 用户输入回答后，AI 能回复。
2. conversation.json 中保存 user 消息。
3. conversation.json 中保存 assistant 消息。
4. 页面能显示最新回复。
5. 刷新后消息还在。
6. mom 和 dad 的聊天记录不混。
7. AI 不默认称呼用户为妈妈。
8. AI 每次只问一个问题。

***

## 第十二步：实现前端发送消息

目标：

访谈页可以发送回答并显示 AI 回复。

需要完成：

1. 输入框绑定状态。
2. 点击“发送”调用 /api/chat。
3. 发送中禁用按钮。
4. 显示加载提示：

正在整理，请稍等……

1. 成功后清空输入框。
2. 成功后刷新 messages。
3. 失败后显示友好提示。
4. 支持手机输入法和语音输入。

验收标准：

1. 输入内容后可以发送。
2. 空内容不能发送。
3. 发送时有 loading 状态。
4. 发送成功后输入框清空。
5. AI 回复出现在历史对话区域。
6. 页面不需要刷新即可看到新消息。

***

## 第十三步：实现自传预览 API

目标：

实现 POST /api/preview。

需要完成：

创建：

app/api/preview/route.ts

请求：

{
"userId": "mom"
}

流程：

1. 校验 userId。
2. 读取 conversation.json。
3. 如果历史记录太少，也允许生成简短预览，但不要编造。
4. 调用 DeepSeek 生成 Markdown 自传预览。
5. 保存到 previews.json。
6. 同时写入 draft.md。
7. 返回 previewId 和 content。

响应：

{
"previewId": "preview-id",
"content": "Markdown 格式自传预览"
}

要求：

1. 只能基于已有访谈记录。
2. 不得编造事实。
3. 输出 Markdown。
4. 保存 previews.json。
5. 覆盖 draft.md 前，前端最好提示用户确认。
6. 服务端只负责写入，确认逻辑可以放前端。

验收标准：

1. 点击生成自传预览后能得到 Markdown。
2. previews.json 中保存了本次预览。
3. draft.md 中保存了当前草稿。
4. 信息少时也不会乱编。
5. mom 和 dad 的预览不混。

***

## 第十四步：实现草稿 API

目标：

实现读取和保存草稿。

需要完成：

1. GET /api/draft?userId=mom
2. POST /api/draft

GET 响应：

{
"content": "Markdown 内容"
}

POST 请求：

{
"userId": "mom",
"content": "修改后的 Markdown 内容"
}

POST 响应：

{
"ok": true,
"message": "已保存"
}

要求：

1. 后端校验 userId。
2. GET 读取 draft.md。
3. draft.md 不存在时返回空字符串。
4. POST 保存 draft.md。
5. 保存失败返回友好错误。
6. 不要覆盖其他用户数据。

验收标准：

1. 可以读取当前草稿。
2. 可以保存修改后的草稿。
3. 刷新后修改内容仍然存在。
4. 不同用户草稿互不影响。

***

## 第十五步：实现自传预览 / 编辑页面

目标：

前端可以查看、生成、编辑和保存草稿。

需要完成：

1. 增加“访谈”和“自传预览”两个 Tab 或两个视图。
2. 点击“自传预览”读取 /api/draft。
3. 如果没有草稿，提示用户点击“生成自传预览”。
4. 点击“生成自传预览”调用 /api/preview。
5. 如果当前编辑区已有内容，点击重新生成前弹出确认：

重新生成会覆盖当前草稿，是否继续？

1. 显示 Markdown 文本编辑框。
2. 用户可以修改草稿。
3. 点击“保存修改”调用 /api/draft。
4. 保存成功显示“已保存”。
5. 保存失败显示友好错误。

验收标准：

1. 可以切换到自传预览页。
2. 可以生成预览。
3. 可以编辑预览内容。
4. 可以保存修改。
5. 刷新后还能看到修改后的草稿。
6. 重新生成前有确认提示。
7. 页面在手机上可用。

***

## 第十六步：实现 Markdown 导出 API

目标：

实现 GET /api/export?userId=mom\&type=markdown。

需要完成：

创建：

app/api/export/route.ts

流程：

1. 校验 userId。
2. 读取 draft.md。
3. 如果 draft.md 有内容，导出 draft.md。
4. 如果 draft.md 没内容，导出 conversation.json 访谈记录。
5. 生成 Markdown 文本。
6. 设置 Content-Type: text/markdown; charset=utf-8。
7. 设置 Content-Disposition，文件名格式：

lifememoir-{userId}-{YYYY-MM-DD}.md

要求：

1. 导出内容包含导出时间。
2. 导出内容包含用户 displayName。
3. 优先导出用户修改后的草稿。
4. 如果没有草稿，导出访谈记录。
5. 不导出其他用户内容。

验收标准：

1. 点击导出 Markdown 可以下载 md 文件。
2. 文件名包含 userId 和日期。
3. 文件内容是当前用户自己的内容。
4. draft.md 存在时优先导出 draft.md。
5. 没有 draft.md 时也能导出访谈记录。

***

## 第十七步：实现前端导出 Markdown

目标：

用户可以在自传预览页点击按钮导出 Markdown。

需要完成：

1. 在自传预览页添加“导出 Markdown”按钮。
2. 点击后请求：

/api/export?userId=xxx\&type=markdown

1. 触发浏览器下载。
2. 下载失败时显示友好错误。

验收标准：

1. 点击按钮能下载 Markdown。
2. 文件名正确。
3. 文件内容正确。
4. 手机浏览器上也能尽量正常打开或下载。

***

## 第十八步：PDF 按钮占位

目标：

第一版不做复杂 PDF，但保留扩展入口。

需要完成：

1. 在自传预览页添加“导出 PDF（后续）”按钮。
2. 按钮可以禁用。
3. 或点击后提示：

PDF 导出功能后续支持，当前请先使用 Markdown 导出。

验收标准：

1. 用户知道 PDF 未来会支持。
2. 当前不会因为 PDF 功能报错。
3. 不引入不必要的 PDF 依赖。

***

## 第十九步：移动端 UI 优化

目标：

页面适合手机和长辈使用。

需要完成：

1. app/globals.css 中设置温暖背景色。
2. 页面最大宽度 720px，居中。
3. 手机端宽度自适应。
4. 字体至少 18px。
5. 按钮高度至少 48px。
6. 输入框高度至少 120px。
7. 草稿编辑框高度至少 300px。
8. 按钮文字清楚。
9. 错误提示明显但不吓人。
10. loading 状态明确。
11. assistant 和 user 消息用不同背景区分。
12. 不使用复杂动画。
13. 不使用太小图标。

验收标准：

1. 手机浏览器打开可正常使用。
2. 输入框和按钮足够大。
3. 页面不拥挤。
4. 长文本可滚动查看。
5. 不需要横向滚动。

***

## 第二十步：PWA 支持

目标：

支持添加到手机桌面。

需要完成：

1. 创建 public/manifest.json。
2. 在 app/layout.tsx 中引入 manifest。
3. 设置 themeColor。
4. 设置页面 title 和 description。
5. 准备 public/icons/icon-192.png。
6. 准备 public/icons/icon-512.png。
7. 图标可以先用占位图。

manifest 内容参考：

{
"name": "LifeMemoir",
"short\_name": "回忆录",
"description": "一个帮助家庭成员慢慢整理人生故事的访谈工具",
"start\_url": "/",
"display": "standalone",
"background\_color": "#fff8f0",
"theme\_color": "#b7791f",
"icons": \[
{
"src": "/icons/icon-192.png",
"sizes": "192x192",
"type": "image/png"
},
{
"src": "/icons/icon-512.png",
"sizes": "512x512",
"type": "image/png"
}
]
}

验收标准：

1. manifest.json 可以访问。
2. 手机浏览器可以添加到桌面。
3. 添加到桌面后名称显示为“回忆录”或 LifeMemoir。
4. PWA 不要求离线访问。

***

## 第二十一步：完善 README

目标：

让后续自己或别人能看懂如何运行和维护项目。

README 至少包括：

1. 项目介绍。
2. 技术栈。
3. 本地启动方式。
4. 环境变量配置。
5. 如何配置家庭成员。
6. 数据保存在哪里。
7. 如何备份 data/users。
8. 如何导出 Markdown。
9. 如何通过内网穿透给家人访问。
10. 安全和隐私提醒。
11. 后续服务器部署方向。
12. PDF 后续支持说明。

验收标准：

1. README 信息完整。
2. 新电脑上按 README 能跑起来。
3. 明确提醒不要上传 .env.local。
4. 明确提醒不要上传 data/users。
5. 明确说明四位密码只是家庭试运行方案。

***

## 第二十二步：最终自测

目标：

完整验证 MVP 是否可用。

请按以下流程测试：

1. npm install。
2. npm run dev。
3. 打开 <http://localhost:3000。>
4. 输入 mom 的四位密码。
5. 进入 mom 的访谈页。
6. 确认出现初始问题。
7. 输入一段回答。
8. 确认 AI 回复。
9. 确认 data/users/mom/conversation.json 有记录。
10. 切换用户或退出。
11. 输入 dad 的四位密码。
12. 确认进入 dad 的独立空间。
13. 确认 dad 看不到 mom 的记录。
14. dad 输入回答。
15. 确认 data/users/dad/conversation.json 有记录。
16. 回到 mom。
17. 点击生成自传预览。
18. 确认生成 Markdown 内容。
19. 确认 data/users/mom/previews.json 有记录。
20. 确认 data/users/mom/draft.md 有内容。
21. 修改草稿。
22. 点击保存修改。
23. 刷新页面。
24. 确认修改后的草稿仍然存在。
25. 点击导出 Markdown。
26. 确认下载文件内容正确。
27. 检查浏览器前端代码中没有 DeepSeek API Key。
28. 检查 .gitignore 包含 .env.local 和 data/users。
29. 检查手机端页面是否可用。

***

# 21. 验收标准总表

第一版 MVP 完成后，需要满足以下全部条件：

1. 项目可以本地启动。
2. 打开页面先看到登录页。
3. 用户可以输入四位生日密码登录。
4. 正确密码进入对应家庭成员空间。
5. 错误密码显示友好提示。
6. 前端不显示完整家庭成员列表。
7. 每个用户有独立数据目录。
8. 每个用户有独立 conversation.json。
9. 每个用户有独立 previews.json。
10. 每个用户有独立 draft.md。
11. 新用户第一次进入时有初始问题。
12. 初始问题会保存。
13. 用户可以发送回答。
14. 后端可以调用 DeepSeek。
15. AI 可以生成下一句回应或问题。
16. AI 每次只问一个问题。
17. AI 不默认称呼用户为妈妈。
18. AI 不编造事实。
19. 聊天记录会保存。
20. 刷新后聊天记录仍然存在。
21. 用户可以生成自传预览。
22. 自传预览是 Markdown。
23. 自传预览保存到 previews.json。
24. 当前草稿保存到 draft.md。
25. 用户可以编辑草稿。
26. 用户可以保存修改。
27. 刷新后修改仍然存在。
28. 用户可以导出 Markdown。
29. 导出的 Markdown 是当前用户自己的内容。
30. PDF 按钮不会导致报错。
31. 页面适配手机。
32. 字体和按钮足够大。
33. PWA manifest 存在。
34. DeepSeek API Key 不暴露到前端。
35. .env.local 不会被 Git 提交。
36. data/users 不会被 Git 提交。
37. README 写清楚启动、配置、备份和安全提示。

***

# 22. 给家庭成员的使用说明文案

请在 README 或单独文档中加入下面这段，方便我复制给家庭成员。

文案：

这是一个“人生回忆录”小工具。

你打开链接后，输入你的四位生日密码，就会进入自己的页面。

它会像聊天一样，每次只问一个小问题。你不用写得很正式，想到什么说什么就行。

如果不想打字，可以用手机输入法的语音输入。

聊了一些之后，可以点“生成自传预览”，它会根据你说过的内容整理一版草稿。

草稿哪里不合适，可以自己改，改完点保存。

不用一次写完，想起来一点就聊一点。

***

# 23. 后续功能建议

第一版先不要做太复杂。

后续可以逐步增加：

1. 导出 PDF。
2. 自传章节管理。
3. 每个用户的时间线视图。
4. 访谈主题选择。
5. 自动生成后续追问清单。
6. 图片上传，例如老照片。
7. 语音输入和语音转文字。
8. 自动备份到云端。
9. 更安全的登录方式。
10. 数据库替代本地 JSON 文件。
11. 后台管理家庭成员。
12. 服务器部署。
13. 域名和 HTTPS。
14. 自动生成完整书稿。
15. 按章节导出 Word 或 PDF。

注意：

这些都不是第一版必须做的。第一版只要保证访谈、保存、预览、编辑、导出 Markdown 稳定即可。

***

# 24. 第一版不要做的事情

为了避免项目变复杂，第一版不要做：

1. 不做手机号登录。
2. 不做验证码登录。
3. 不做微信登录。
4. 不做支付。
5. 不做后台管理系统。
6. 不做复杂权限系统。
7. 不做数据库。
8. 不做多人同时编辑。
9. 不做复杂 PDF 排版。
10. 不做原生 App。
11. 不做 App Store 上架。
12. 不做复杂离线缓存。
13. 不做语音识别。
14. 不做语音合成。
15. 不做图片上传。
16. 不做自动云备份。
17. 不做分享广场。
18. 不做公开社区。

原因：

现在最重要的是先验证家庭成员是否愿意使用，以及 AI 访谈和自传预览是否真的有价值。

***

# 25. 给 Trae 的执行要求

请你作为开发助手，按以下方式执行：

1. 先阅读整个 PROJECT\_BRIEF.md。
2. 先给我一个简短开发计划。
3. 然后按步骤创建项目。
4. 每完成一个阶段，告诉我完成了什么。
5. 如果遇到技术选择，优先选择简单、稳定、容易维护的方案。
6. 不要过度设计。
7. 不要引入不必要的复杂依赖。
8. 不要把 API Key 写进代码。
9. 不要把真实用户数据提交到 Git。
10. 遇到不确定的地方，先问我。
11. 代码风格保持清晰，适合我后续让 AI 继续维护。
12. 所有核心逻辑尽量放在 lib 中封装，API route 尽量简洁。
13. 前端页面要简单易用，不要做成复杂后台。
14. 每次改完后，请告诉我如何运行和测试。
15. 最终确保 npm run dev 可以正常启动。

***

# 26. 最终目标

这个项目第一版的最终目标不是商业化，不是大规模上线，而是让我可以尽快把链接发给家庭成员试用。

最终我希望实现：

1. 家人打开链接。
2. 输入自己的四位生日密码。
3. 进入自己的回忆录空间。
4. 每次和 AI 慢慢聊一点人生经历。
5. 内容自动保存。
6. 随时生成自传预览。
7. 预览可以修改。
8. 修改后可以保存。
9. 可以导出 Markdown。
10. 后续我可以把这些内容整理成真正的家庭回忆录。

请围绕这个目标实现第一版 MVP。

