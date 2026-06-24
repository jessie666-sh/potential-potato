# 群面模拟器 — 架构与文件结构总览

> **用途：研发需求沟通、新人 Onboarding、技术方案评审**
>
> 一个模拟无领导小组群面的在线练习平台，纯前端方案，内置 AI 模拟引擎。

---

## 一、项目概览

| 维度 | 说明 |
|------|------|
| **项目名** | Group Interview Simulator（群面模拟器） |
| **技术栈** | React 18 + TypeScript + Vite 5 + Tailwind CSS + shadcn/ui |
| **状态管理** | Zustand（轻量、跨组件共享） |
| **AI 引擎** | 内置模拟引擎（规则 + 模板 + 性格驱动），可插拔接口设计 |
| **语音输入** | Web Speech API（浏览器原生转写） |
| **国际化** | 自研 i18n（中 / 英双语） |
| **运行方式** | `npm run dev`（纯前端，无需后端） |

---

## 二、系统架构全景图

```
┌─────────────────────────────────────────────────────────────┐
│                       src/App.tsx                           │
│              （根组件，视图路由 & 全局状态调度）                │
└───────────┬───────────┬───────────┬──────────┬─────────────┘
            │           │           │          │
        ┌───▼──┐   ┌───▼───┐  ┌───▼───┐  ┌──▼────┐
        │Setup │   │Matching│  │Interview│  │Summary/│
        │ 视图  │   │  过渡  │  │  核心  │  │Eval   │
        └──────┘   └───────┘  └───┬───┘  └───────┘
                                  │
              ┌───────────────────┼───────────────────┐
              │                   │                   │
        ┌─────▼─────┐     ┌──────▼──────┐     ┌─────▼─────┐
        │  引擎层    │     │   状态层     │     │   视图层   │
        │  engine/  │     │   store/    │     │ components│
        └─────┬─────┘     └──────┬──────┘     └─────┬─────┘
              │                  │                  │
    ┌─────────┼─────────┐       │          ┌───────┼───────┐
    │         │         │       │          │       │       │
  ai/    case-gen/  session/ voice/     chat/  session/ timer/
  (AI引擎)(案例生成) (状态机)(语音)   (聊天)  (会话)  (计时)
```

---

## 三、分层架构 & 文件结构

### 层级关系

```
src/
├── main.tsx                    ◀── 入口层：挂载 React 应用
├── App.tsx                     ◀── 路由层：视图切换 & 全局调度
│
├── types/index.ts              ◀── 类型层：全局 TypeScript 类型
│
├── store/                      ◀── 状态层：Zustand 全局状态管理
│   ├── session-store.ts        ← 核心 Store：阶段/消息/组员/Case
│   ├── voice-store.ts          ← 语音输入状态
│   ├── language-store.ts       ← 中/英语言切换
│   └── session-storage.ts      ← localStorage 持久化 CRUD
│
├── engine/                     ◀── 引擎层：纯逻辑、零 UI 依赖
│   ├── ai/                     ← AI 模拟引擎
│   │   ├── builtin-provider.ts        ★ 核心：AIProvider 接口实现
│   │   ├── personality-db.ts          ★ 6 种 AI 性格预设数据
│   │   ├── response-generator.ts      ★ 模板匹配 + 变量替换 + AI 评委评分
│   │   └── response-templates.ts      ★ 中英双语回复模板库
│   ├── case-generator/         ← 案例生成
│   │   ├── index.ts                   ★ 随机 Case 生成器
│   │   └── case-templates.ts          ★ 8 类面试案例模板
│   ├── session/                ← 会话控制
│   │   ├── session-state-machine.ts   ★ 7 阶段状态机
│   │   └── timer-controller.ts        ★ requestAnimationFrame 精确定时器
│   └── voice/                  ← 语音处理
│       └── speech-recognition.ts      ★ Web Speech API 封装
│
├── hooks/                      ◀── Hook 层：React 逻辑封装
│   ├── useTimer.ts             ← 阶段倒计时（绑定状态机自动推进）
│   ├── useVoiceInput.ts        ← 语音输入全生命周期
│   └── useAISimulation.ts      ← AI 发言触发 & 频率控制
│
├── components/                 ◀── 视图层：UI 组件
│   ├── chat/                   ← 聊天区
│   │   ├── ChatContainer.tsx          ★ 聊天主容器（状态驱动）
│   │   ├── MessageBubble.tsx          ★ 消息气泡（打字动画）
│   │   ├── MessageList.tsx            ★ 消息列表（自动滚动）
│   │   └── VoiceInputBar.tsx          ★ 语音/文字输入 + 表决
│   ├── session/                ← 会话区
│   │   ├── SessionSetup.tsx           ★ 案例选择 & 开始面试
│   │   ├── CaseCard.tsx               ★ 案例材料卡片
│   │   ├── MemberList.tsx             ★ 组员侧边栏列表
│   │   └── MemberBadge.tsx            ★ 组员性格标签
│   ├── evaluation/             ← 评估区
│   │   ├── AIJudgeReport.tsx          ★ AI 评委评分报告
│   │   └── RadarChart.tsx             ★ SVG 雷达图组件
│   ├── layout/                 ← 布局
│   │   ├── AppLayout.tsx              ★ 面试主布局
│   │   └── TopBar.tsx                 ★ 顶部导航栏
│   └── timer/                  ← 计时器
│       ├── StageTimer.tsx             ★ 阶段计时器（进度条）
│       └── StageProgress.tsx          ★ 阶段进度指示器
│
├── i18n/                       ◀── 国际化
│   ├── index.ts                ← useI18n Hook
│   ├── zh.ts                   ← 中文翻译字典
│   └── en.ts                   ← 英文翻译字典
│
└── ui/                         ◀── shadcn/ui 组件（按需引入）
    └── (Button, Card, Badge, ScrollArea 等)
```

---

## 四、关键设计模式

### 4.1 可插拔 AI 引擎（策略模式）

```
        ┌──────────────┐
        │  AIProvider  │  ◀── 抽象接口
        │  (interface) │
        └──────┬───────┘
               │
    ┌──────────┼──────────┐
    │          │          │
┌───▼────┐ ┌──▼─────┐ ┌──▼──────┐
│BuiltIn │ │OpenAI  │ │DeepSeek │
│Provider│ │Provider│ │Provider │
└────────┘ └────────┘ └─────────┘
  当前实现     待扩展      待扩展
```

**接口定义**（`engine/ai/` 模块）：

```typescript
interface AIProvider {
  generateResponse(
    context: ChatContext,     // 最近消息、案例内容、当前阶段
    personality: PersonalityProfile,  // 性格参数
    stage: SessionStage       // 当前群面阶段
  ): Promise<string>;
}
```

### 4.2 会话状态机（有限状态机模式）

```
         ┌──────┐      ┌──────────┐      ┌─────────┐
  START→│ IDLE │─────→│ MATCHING │─────→│ ENTRY   │
         └──────┘      └──────────┘      └────┬────┘
                                               │
         ┌───────┐      ┌────────────┐   ┌────▼─────┐
  END←───│ ENDED │←─────│ DISCUSSION │←──│ READING  │
         └───────┘      └─────┬──────┘   └──────────┘
                              │
                        ┌─────▼──────┐
                        │  SUMMARY   │
                        └────────────┘
```

- 7 个阶段、12 条转换规则
- 每阶段绑定独立倒计时和自动推进逻辑

### 4.3 6 种 AI 性格模型

| 性格 ID | 中文标签 | 核心驱动力 | 发言特征 |
|---------|---------|-----------|---------|
| `framework-leader` | 框架主导者 | 凡事必有结构 | 用「第一/第二/第三」组织语言 |
| `opponent` | 独立反方辩手 | 多数意见有盲区 | 质疑主流观点、反问挑战 |
| `time-keeper` | 时间守门员 | 按时 > 完美 | 主动计时、冷静打断 |
| `storyteller` | 感性叙事者 | 故事比逻辑有说服力 | 先讲故事再归纳 |
| `integrator` | 汇报整合者 | 最终交付物是目标 | 前半段观察、中后段整合 |
| `adjuster` | 框架调整者 | 方向对了细节才有意义 | 听完后调整建议、拉回战略 |

### 4.4 视图路由（状态驱动）

`App.tsx` 通过单一 `view` 状态控制全部视图：

```
history → setup → matching → interview → summary → evaluation
  ↑                                                    │
  └────────────────────────────────────────────────────┘
```

---

## 五、数据流全景

```
┌─────────────────────────────────────────────────────┐
│                    Zustand Store                     │
│                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────┐ │
│  │ sessionStore │  │ voiceStore   │  │ langStore  │ │
│  │  · stage     │  │  · listening │  │  · locale  │ │
│  │  · messages  │  │  · transcript│  │            │ │
│  │  · members   │  │  · error     │  └────────────┘ │
│  │  · case      │  └──────────────┘                 │
│  └──────┬───────┘                                    │
└─────────┼───────────────────────────────────────────┘
          │ subscribe
    ┌─────┼──────────────┐
    │     │              │
┌───▼─────▼──┐  ┌───────▼──────┐  ┌──────────────┐
│  Chat UI   │  │  Timer UI    │  │  MemberList  │
│  组件层    │  │  组件层      │  │  组件层      │
└────────────┘  └──────────────┘  └──────────────┘
```

**数据流动规则**：
1. **用户操作** → Store Action → 状态变更 → 组件自动重渲染
2. **AI 发言** → Hook（`useAISimulation`）→ 调用 AI Engine → 消息推入 Store
3. **计时器** → Hook（`useTimer`）→ 阶段超时 → Store Action（`advanceStage`）
4. **语音输入** → Hook（`useVoiceInput`）→ 转写完成 → 作为用户消息发送

---

## 六、核心模块依赖关系

```
组件层 (components/)
    │ 依赖
    ▼
Hook 层 (hooks/)
    │ 依赖
    ▼
Store 层 (store/)  ────────────────┐
    │ 依赖                         │ 依赖
    ▼                              ▼
Engine 层 (engine/)          Types 层 (types/)
    │
    └── 本层内部模块无循环依赖
```

**关键原则**：
- **Engine 层**：纯 TypeScript 逻辑，零 React/UI 依赖，可独立测试
- **Store 层**：只依赖 Engine 层和 Types 层
- **Hook 层**：桥接 Store 和 Engine，封装副作用
- **组件层**：只依赖 Hook 层和 Store，不直接调 Engine

---

## 七、文件数量统计

| 层级 | 文件数 | 说明 |
|------|--------|------|
| **types/** | 1 | 全局类型定义 |
| **store/** | 4 | Zustand 状态管理 |
| **engine/ai/** | 4 | AI 模拟引擎核心 |
| **engine/case-generator/** | 2 | 面试案例生成 |
| **engine/session/** | 2 | 状态机 + 定时器 |
| **engine/voice/** | 1 | 语音识别封装 |
| **hooks/** | 3 | React Hooks |
| **components/chat/** | 4 | 聊天 UI |
| **components/session/** | 4 | 会话 UI |
| **components/evaluation/** | 2 | 评估 UI |
| **components/layout/** | 2 | 布局组件 |
| **components/timer/** | 2 | 计时器 UI |
| **i18n/** | 3 | 国际化 |
| **总计** | **~38** | 核心业务文件 |

---

## 八、扩展点 & 待优化项

| 扩展点 | 位置 | 说明 |
|--------|------|------|
| 接入真实 LLM | `engine/ai/` | 实现新的 `AIProvider` 即可 |
| 新增案例类型 | `engine/case-generator/case-templates.ts` | 追加模板对象 |
| 新增 AI 性格 | `engine/ai/personality-db.ts` | 追加 `PersonalityProfile` |
| 新增语言 | `i18n/` | 追加翻译文件 + 注册 |
| 评估维度扩展 | `engine/ai/response-generator.ts` | 修改评分逻辑 |
| UI 组件扩展 | `components/ui/` | shadcn/ui 按需引入 |

---

## 九、命名规范

| 规范 | 示例 |
|------|------|
| **文件名** | kebab-case：`session-store.ts`、`response-generator.ts` |
| **组件文件** | PascalCase：`MessageBubble.tsx`、`AppLayout.tsx` |
| **类型/接口** | PascalCase：`PersonalityProfile`、`SessionState` |
| **函数/变量** | camelCase：`generateResponse`、`currentSpeaker` |
| **Store** | `useXxxStore` 或 `xxx-store.ts` |
| **Hook** | `useXxx`：`useTimer`、`useAISimulation` |

---

> **最后更新**：2026-06-20 | **维护者**：研发团队
