# LifeMemoir - 人生回忆录

一个面向家庭成员的人生回忆录访谈工具。通过 AI 访谈帮助用户慢慢回忆人生经历，并生成可编辑、可导出的自传草稿。

## 核心理念

- 不急着一次写完整本自传
- 每天或每次只聊一点
- 每次只问一个问题
- 尊重讲述者的真实经历
- 不编造事实
- 聊到一定程度后，可以生成阶段性的自传预览
- 用户可以修改 AI 生成的内容
- 最后慢慢形成完整的人生回忆录

## 技术栈

- Next.js 14
- TypeScript
- App Router
- Tailwind CSS
- DeepSeek API
- 本地文件存储

## 本地启动步骤

1. 安装依赖：
```bash
npm install
```

2. 配置环境变量：
```bash
cp .env.local.example .env.local
```

编辑 `.env.local`，填入你的 DeepSeek API Key：
```
DEEPSEEK_API_KEY=your_actual_api_key
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-chat
```

3. 启动开发服务器：
```bash
npm run dev
```

4. 访问：
```
http://localhost:3000
```

## 试运行部署步骤（内网穿透）

如果你想让家人通过互联网访问，需要：

### 1. 构建生产版本

```bash
npm run build
```

确保构建成功，没有错误。

### 2. 启动生产服务器

```bash
npm run start
```

服务将在 `http://localhost:3000` 启动。

### 3. 内网穿透映射

使用以下任一工具将 3000 端口映射到公网：

**cpolar（推荐）**：
```bash
cpolar http 3000
```

**natapp**：
```bash
natapp -authtoken=你的token
```

**花生壳**：使用图形界面配置端口映射

映射成功后会得到一个公网链接，如 `https://xxxx.cpolar.cn`，发给家人即可访问。

### 4. 试运行检查清单

- [ ] `npm run build` 成功
- [ ] `npm run start` 正常启动
- [ ] 本地访问 `http://localhost:3000` 正常
- [ ] 内网穿透工具运行正常
- [ ] 手机用流量测试访问正常
- [ ] 四位密码可以正常登录
- [ ] AI 对话可以正常进行
- [ ] 生成预览功能正常

## 如何配置家庭成员

编辑 `lib/users.ts` 文件，修改 `FAMILY_USERS` 数组：

```typescript
export const FAMILY_USERS: FamilyUser[] = [
  {
    id: "mom",
    displayName: "妈妈",
    password: "0308"  // 四位生日密码
  },
  {
    id: "dad",
    displayName: "爸爸",
    password: "1021"
  },
  // 添加更多家庭成员...
];
```

**注意**：四位生日密码不能重复。

## 数据保存在哪里

每个用户的数据独立保存在：

```
data/users/{userId}/
  ├── conversation.json  # 访谈记录
  ├── previews.json      # 生成的预览历史
  └── draft.md          # 当前可编辑草稿
```

## 如何备份

建议定期备份 `data/users/` 目录：

```bash
# 复制整个数据目录
cp -r data/users /path/to/backup/
```

或使用网盘、移动硬盘等方式备份。

## 如何导出

当前支持导出 Markdown：

1. 进入"自传预览"页面
2. 点击"导出 Markdown"按钮
3. 文件将自动下载，格式为 `lifememoir-{userId}-{YYYY-MM-DD}.md`

PDF 导出功能后续支持。

## 如何通过内网穿透给家人访问

可以使用以下工具把本地 3000 端口映射出去：

- [cpolar](https://cpolar.com/)
- [natapp](https://natapp.cn/)
- [花生壳](https://hsk.oray.com/)

例如使用 cpolar：
```bash
cpolar http 3000
```

映射后可能得到类似 `https://xxxx.cpolar.cn` 的链接，发给家庭成员即可。

**重要提醒**：
1. 只发给可信家庭成员
2. 不要公开传播
3. 如果链接变了，需要重新发给家人
4. 你的电脑关机或休眠后，家人就无法访问

## 安全提示

1. **四位生日密码只是家庭试运行方案**，不适合公开产品使用
2. 不要把链接发给陌生人
3. **不要上传 `.env.local`** 到 GitHub（已包含在 `.gitignore` 中）
4. **不要上传 `data/users/`** 到 GitHub（已包含在 `.gitignore` 中）
5. 家庭成员的访谈记录可能包含隐私，要定期备份并妥善保存
6. 如果以后长期运行，建议部署到国内云服务器，并升级登录鉴权

## 后续服务器部署方向

后续可以迁移到：
- 腾讯云轻量服务器
- 阿里云轻量服务器
- 火山引擎云服务器

大致迁移思路：
1. 买一台国内轻量服务器
2. 安装 Node.js
3. 上传 LifeMemoir 项目
4. 上传 `data/users` 数据目录
5. 配置 `.env.local`
6. 运行 `npm install`
7. 运行 `npm run build`
8. 运行 `npm start`
9. 使用 pm2 保持服务运行
10. 配置 Nginx 和域名

## 给家庭成员的使用说明

这是一个"人生回忆录"小工具。

你打开链接后，输入你的四位生日密码，就会进入自己的页面。

它会像聊天一样，每次只问一个小问题。你不用写得很正式，想到什么说什么就行。

如果不想打字，可以用手机输入法的语音输入。

聊了一些之后，可以点"生成自传预览"，它会根据你说过的内容整理一版草稿。

草稿哪里不合适，可以自己改，改完点保存。

不用一次写完，想起来一点就聊一点。

## 开发说明

本项目第一版为 MVP（最小可用版本），主要验证家庭成员是否愿意使用，以及 AI 访谈和自传预览是否真的有价值。

后续可以逐步增加：
- 导出 PDF
- 自传章节管理
- 时间线视图
- 访谈主题选择
- 图片上传
- 语音输入
- 云备份
- 更安全的登录方式

## License

Private - 仅供家庭使用
