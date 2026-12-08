# Tomato Time｜沉浸式学习番茄钟与社交应用

> 将专注计时、游戏化成长和轻量学习社交整合在一起的全栈 Web 应用。

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)](https://neon.tech/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)](https://www.prisma.io/)

## 在线演示

- 演示地址：[https://tomato-time-omega.vercel.app](https://tomato-time-omega.vercel.app)
- 推荐使用最新版 Chrome、Edge 或 Safari 浏览器访问。
- Neon 数据库空闲时会自动休眠，首次访问可能需要等待数秒完成冷启动。
- 作者狗头保命声明，不是专业人士，当前阶段并不完善，只图一乐。谢谢大家。

## 项目介绍

Tomato Time 是一款面向学生和自主学习者的沉浸式专注应用。项目以番茄钟为核心，将专注记录转化为番茄、金币和个人成长数据，并通过动态、评论、关注和个人主页等功能构建轻量学习社区。

项目采用 Next.js 全栈架构，页面、服务端接口、身份认证和数据库访问均在同一代码库中完成。用户能够从注册登录、开始专注、记录学习事项，到获得奖励、购买番茄样式和参与社区互动，形成完整的产品使用闭环。

## 核心功能

### 专注与计时

- 支持正计时和倒计时两种模式。
- 支持沉浸式全屏专注界面、学习事项备注和本地待办管理。
- 专注完成后写入学习记录，支持结束、结算和记录删除。
- 每完成 15 分钟有效专注生成 1 个番茄；金币按有效专注分钟累计。
- 使用物理动画展示本周番茄，支持鼠标惯性与移动设备重力感应。
- 提供樱花、云朵、雪景等动态背景场景。

### 学习数据与事项

- 按日记录专注时长、学习主题和会话信息。
- 以月历和时间段方式查看历史专注记录。
- 支持待办事项的创建、更新、完成和删除。
- 记录本周番茄数量与累计专注分钟。

### 游戏化成长

- 专注结算后自动增加金币和番茄数量。
- 提供番茄样式商店，支持使用金币购买和装备样式。
- 通过钱包与金币流水记录奖励变化。
- 个人主页展示累计专注时间、番茄、金币和个人动态。

### 社交互动

- 支持发布文字与图片动态，并设置动态可见范围。
- 支持动态浏览、点赞、评论和评论回复。
- 支持关注与取消关注，查看关注列表和粉丝列表。
- 支持访问其他用户主页及个人动态。

### 用户与安全

- 基于 Better Auth 实现邮箱注册、登录、退出和会话管理。
- 支持通过邮件发送一次性链接找回密码，链接有效期为 1 小时。
- 支持修改昵称、简介、邮箱、头像和密码。
- 服务端接口统一校验用户会话和资源归属。
- 使用可信来源白名单保护认证接口，避免跨站请求伪造。

## 技术栈

| 分类 | 技术 |
| --- | --- |
| 前端框架 | Next.js 16 App Router、React 19、TypeScript 5 |
| 样式与组件 | Tailwind CSS 4、Base UI、shadcn、Lucide、Phosphor Icons |
| 动画与交互 | Motion、CSS 动画、Canvas/DOM 物理交互、Device Orientation |
| 服务端 | Next.js Route Handlers、Server Components、REST 风格 API |
| 身份认证 | Better Auth 1.6、Cookie Session |
| 数据库 | PostgreSQL、Neon Serverless Postgres |
| ORM | Prisma 7、`@prisma/adapter-pg`、node-postgres |
| 数据校验 | Zod |
| 部署 | Vercel、Docker、Docker Compose、Nginx |
| 工程工具 | ESLint、npm、Vercel CLI |

## 项目架构

```mermaid
flowchart LR
    U[浏览器用户] --> UI[Next.js 页面与 React 组件]
    UI --> AUTH[Better Auth 认证接口]
    UI --> API[Next.js Route Handlers]
    AUTH --> ORM[Prisma Client]
    API --> ORM
    ORM --> DB[(PostgreSQL / Neon)]

    subgraph 应用模块
        FOCUS[专注计时]
        MATTERS[事项与学习记录]
        SOCIAL[动态与关注]
        SHOP[金币与番茄商店]
        PROFILE[用户主页]
    end

    UI --> FOCUS
    UI --> MATTERS
    UI --> SOCIAL
    UI --> SHOP
    UI --> PROFILE
```

### 主要目录

```text
tomato-time/
├── prisma/
│   ├── schema.prisma              # PostgreSQL 数据模型
│   └── seed.ts                    # 初始番茄样式等演示数据
├── public/                         # 图片、头像与动态背景视频
├── src/
│   ├── app/
│   │   ├── (auth)/                # 登录与注册页面
│   │   ├── (dashboard)/           # 专注、事项、社交、商店、个人主页
│   │   └── api/                   # 认证及业务 API
│   ├── components/
│   │   ├── focus-room/            # 计时器、沉浸模式与番茄物理效果
│   │   ├── matters/               # 事项日历与专注记录
│   │   ├── social/                # 动态、评论、关注和商店组件
│   │   ├── profile/               # 用户资料与番茄花园
│   │   └── ui/                    # 通用 UI 组件
│   └── lib/
│       ├── auth.ts                # Better Auth 服务端配置
│       ├── prisma.ts              # Prisma/PostgreSQL 连接
│       └── generated/prisma/      # Prisma 生成客户端
├── Dockerfile
├── docker-compose.yml
└── DEPLOYMENT.md                  # 完整部署说明
```

### API 模块

| 路径 | 用途 |
| --- | --- |
| `/api/auth/*` | 注册、登录、退出和会话处理 |
| `/api/focus/sessions` | 专注记录查询与结算 |
| `/api/todos` | 待办事项管理 |
| `/api/social/posts` | 动态发布与列表查询 |
| `/api/social/posts/:id/like` | 点赞与取消点赞 |
| `/api/social/posts/:id/comments` | 评论与回复 |
| `/api/social/users/:id/follow` | 关注关系管理 |
| `/api/social/wallet` | 金币钱包与已拥有样式 |
| `/api/social/styles/:id/buy` | 购买番茄样式 |
| `/api/social/styles/:id/equip` | 装备番茄样式 |
| `/api/user/profile` | 用户资料查询与修改 |
| `/api/user/avatar` | 用户头像修改与历史记录 |
| `/api/notifications` | 通知查询和已读状态管理 |

## 数据库设计

项目使用 PostgreSQL，并通过 Prisma 维护数据模型。

```mermaid
erDiagram
    User ||--o{ Session : owns
    User ||--o{ Account : owns
    User ||--o{ StudyRecord : creates
    User ||--o{ Todo : manages
    User ||--o{ Post : publishes
    User ||--o{ PostLike : gives
    User ||--o{ PostComment : writes
    User ||--o{ Follow : follows
    User ||--o| UserWallet : owns
    User ||--o{ CoinLedger : receives
    User ||--o{ UserTomatoStyle : unlocks
    User ||--o{ WeeklyTomato : collects

    Post ||--o{ PostImage : contains
    Post ||--o{ PostLike : receives
    Post ||--o{ PostComment : receives
    PostComment ||--o{ PostComment : replies

    UserWallet }o--o| TomatoStyle : equips
    TomatoStyle ||--o{ UserTomatoStyle : unlocked_by
```

### 主要数据模型

| 模型 | 说明 |
| --- | --- |
| `User`、`Session`、`Account` | 用户资料、登录会话和认证账户 |
| `Verification` | 密码重置等认证流程的一次性验证记录 |
| `StudyRecord` | 单次专注日期、时长、主题和会话标识 |
| `Todo` | 用户待办事项及完成状态 |
| `Post`、`PostImage` | 社交动态、图片和可见范围 |
| `PostLike`、`PostComment` | 点赞、评论与评论回复 |
| `Follow` | 用户关注与粉丝关系 |
| `UserWallet`、`CoinLedger` | 金币余额、装备样式和奖励流水 |
| `TomatoStyle`、`UserTomatoStyle` | 番茄样式商品与用户已解锁样式 |
| `WeeklyTomato` | 用户每周番茄数量及专注分钟 |
| `Notification` | 用户通知与已读状态 |
| `AvatarChange` | 用户头像修改历史 |

## 本地运行

### 环境要求

- Node.js 20+
- npm 10+
- PostgreSQL 16+，或可用的 Neon PostgreSQL 数据库

### 1. 获取项目并安装依赖

```bash
git clone <your-github-repository-url>
cd tomato-time
npm install
```

### 2. 配置环境变量

复制示例文件：

```bash
cp .env.example .env
```

按照 `.env.example` 中的说明配置数据库连接、Better Auth 密钥、应用地址、QQ 邮箱 SMTP 和 Server Actions 加密密钥。真实 `.env` 已被 Git 忽略，请勿提交任何密钥。

### 3. 初始化数据库

```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

`prisma db seed` 用于写入演示所需的初始数据；已有数据库执行结构同步前请先备份。

### 4. 启动开发服务器

```bash
npm run dev
```

浏览器访问 [http://localhost:3000](http://localhost:3000)。

### 5. 代码检查与生产构建

```bash
npx prisma validate
npm run lint
npm run build
```

Docker、Nginx 和生产部署步骤请参考 [`DEPLOYMENT.md`](./DEPLOYMENT.md)。

## 项目截图

当前仓库尚未添加正式页面截图。建议后续在 `docs/screenshots/` 中补充以下图片，并在本节展示：

| 页面 | 建议截图内容 |
| --- | --- |
| 登录与注册 | 动态背景、登录表单和注册流程 |
| 沉浸专注 | 正/倒计时、动态场景和番茄物理效果 |
| 事项记录 | 月历、每日专注时间段和学习主题 |
| 社交动态 | 动态列表、点赞、评论和用户关系 |
| 番茄商店 | 金币余额、样式购买和装备状态 |
| 个人主页 | 专注数据、番茄花园、动态与关注列表 |

<!-- 示例：![沉浸专注页面](./docs/screenshots/focus-room.png) -->

## 开发说明

- 项目中的认证请求仅接受配置允许的可信来源。
- Neon 的计算节点空闲时可能显示 `SUSPENDED`，收到数据库请求后会自动唤醒。
- 请勿提交 `.env`、`.vercel`、`.next`、数据库文件或其他本地配置。
- 提交数据库结构变更前，请同步更新 `prisma/schema.prisma` 并重新生成 Prisma Client。

## License

本项目许可证信息见 [`LICENSE`](./LICENSE)。
