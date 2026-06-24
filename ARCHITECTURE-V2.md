# 群面模拟器 V2 — 架构文档

> 更新日期：2026-06-23  
> 技术栈：React 18 + TypeScript + Vite 5 + Tailwind CSS 3 + Zustand 5 + DeepSeek API

---

## 一、项目结构总览

```
group-interview-simulator/
├── index.html                      # 浏览器入口
├── package.json                    # 依赖与脚本
├── vite.config.ts                  # Vite 构建配置
├── tailwind.config.js              # Tailwind 主题 (CSS变量驱动)
├── postcss.config.js               # PostCSS 配置
├── tsconfig.json                   # TS 编译配置
├── .env                            # 环境变量 (API Key)
├── ARCHITECTURE.md                 # V1 架构文档
├── ARCHITECTURE-V2.md              # ★ V2 架构文档 (本文件)
│
└── src/
    ├── main.tsx                    # React 应用入口
    ├── App.tsx                     # ★ 根组件 - 7种视图路由 + 语言切换
    ├── index.css                   # 全局样式 + CSS变量主题 + 自定义动画
    ├── vite-env.d.ts               # Vite 类型声明
    │
    ├── types/
    │   └── index.ts                # ★ 全局TS类型 (Member/Case/Message/Evaluation/...)
    │
    ├── store/                      # Zustand 状态管理
    │   ├── session-store.ts        # ★ 核心Store - 会话生命周期管理
    │   ├── session-storage.ts      # localStorage CRUD
    │   ├── language-store.ts       # ★ 语言 + 语速控制
    │   └── voice-store.ts          # 语音输入状态
    │
    ├── engine/                     # 纯逻辑引擎 (零UI依赖)
    │   ├── ai/
    │   │   ├── openai-provider.ts  # ★ DeepSeek API 调用 (讨论发言)
    │   │   ├── builtin-provider.ts # 降级方案 - 本地模板引擎
    │   │   ├── personality-db.ts   # ★ 6种AI性格定义 + 随机匹配
    │   │   ├── response-generator.ts # ★ 模板回复生成 + AI评委评分
    │   │   └── response-templates.ts # 中英双语回复模板库 (29KB)
    │   ├── case-generator/
    │   │   ├── index.ts            # 聚合导出 (随机/按类型)
    │   │   ├── ai-case-generator.ts # ★ AI Case生成 + 自定义话题生成
    │   │   └── case-templates.ts   # 8类16个中英双语模板
    │   ├── session/
    │   │   ├── session-state-machine.ts # 7阶段状态机
    │   │   └── timer-controller.ts # RAF精确定时器
    │   └── voice/
    │       └── speech-recognition.ts # Web Speech API封装
    │
    ├── hooks/                      # React Hooks
    │   ├── useAISimulation.ts      # ★ AI串行发言控制 (互斥锁+等待逻辑)
    │   ├── useTimer.ts             # 阶段倒计时
    │   └── useVoiceInput.ts        # 语音输入生命周期
    │
    ├── components/
    │   ├── chat/
    │   │   ├── ChatContainer.tsx   # ★ 面试主容器 (计时/消息/输入/阶段控制)
    │   │   ├── MessageBubble.tsx   # 消息气泡 + 逐字打字动画
    │   │   ├── MessageList.tsx     # 消息列表 + 自动滚动
    │   │   └── VoiceInputBar.tsx   # ★ 输入栏 (语音/文字/汇报表决/补充发言)
    │   ├── session/
    │   │   ├── SessionSetup.tsx    # ★ 群面设置页 (选题/自定义话题)
    │   │   ├── CaseCard.tsx        # 案例材料卡片
    │   │   ├── MemberList.tsx      # 组员侧边栏 (仅显示姓名)
    │   │   └── MemberBadge.tsx     # 性格标签徽章
    │   ├── evaluation/
    │   │   ├── AIJudgeReport.tsx   # ★ AI评委评分报告页
    │   │   └── RadarChart.tsx      # SVG雷达图
    │   ├── layout/
    │   │   ├── AppLayout.tsx       # 面试主布局
    │   │   └── TopBar.tsx          # ★ 顶部导航栏 (语速调节+语言切换)
    │   └── timer/
    │       ├── StageTimer.tsx      # 倒计时组件
    │       └── StageProgress.tsx   # 阶段进度指示器
    │
    └── i18n/
        ├── index.ts               # useI18n Hook + tStatic函数
        ├── zh.ts                   # ★ 中文翻译字典
        └── en.ts                   # ★ 英文翻译字典
```

---

## 二、V2 新增/修改功能清单

### 1. AI语速滑块 (NEW)
- **位置**: `store/language-store.ts` + `components/layout/TopBar.tsx`
- **功能**: 顶部导航栏新增语速调节按钮，支持三档切换
  - 中文模式: 较慢(~3字/秒) | 推荐(~6字/秒) | 较快(~8字/秒)
  - 英文模式: Slow(~2词/秒) | Normal(~5词/秒) | Fast(~7词/秒)
- **默认**: 推荐档 (~6字/秒)
- **持久化**: localStorage `group-interview-speed`

### 2. 汇报环节按钮重构 (UPDATED)
- **位置**: `components/chat/VoiceInputBar.tsx` + `ChatContainer.tsx`
- **按钮逻辑**:
  - 有提名汇报人时: 「同意 XX 汇报」+ 「我来汇报」两个按钮
  - 无提名时: 「我来汇报」按钮
  - 用户点「我来汇报」后 → 显示输入框，禁止任何AI发言
  - 其他人汇报时 → 显示「我来补充」按钮
  - 点「我来补充」后 → 同样禁止AI发言，仅用户可说话

### 3. 自由定制话题 (NEW)
- **位置**: `components/session/SessionSetup.tsx` + `engine/case-generator/ai-case-generator.ts`
- **功能**: 删除「运营优化」模块，新增「自由定制」
- 点击「自由定制」→ 显示输入框 → 输入话题 → API生成专属Case
- 保持8个模块总数不变
- `generateCustomCase(topic)` 函数调用 DeepSeek API

### 4. 隐藏AI组员标签身份 (UPDATED)
- **位置**: `components/session/MemberList.tsx`
- 侧边栏仅显示姓名，不显示 `traitLabel`（如"框架主导者"等）

### 5. AI评委系统 (NEW)
- **位置**: `ChatContainer.tsx` (ended阶段) + `response-generator.ts`
- 群面结束时自动触发：
  1. AI评委发送介绍消息
  2. AI评委发送总体评价
  3. AI评委发送各维度评分拆解
- 评分维度: 参与度/逻辑性/团队协作/创新力/领导力/沟通表达
- 用户发言逐条评分(1-10分)
- SVG雷达图可视化

### 6. Bug修复
- ✅ 汇报阶段增加 Skip 按钮
- ✅ 中英文完全分离 (transitionLines/system messages/UI文本全部双语化)
- ✅ 倒计时延长按钮保留 (设计上为hover显示，符合预期)

---

## 三、核心数据流

```
用户操作
  │
  ├─ 首页 → handleNewSession()
  │   └─ initSession() → generateAICase() → DeepSeek API
  │
  ├─ 选择案例类型 → handleSelectCase(type)
  │   └─ initSession(type) → generateAICase(type) → DeepSeek API
  │
  ├─ 自定义话题 → handleCustomTopic(topic)
  │   └─ initSession('custom-free') → generateCustomCase(topic) → DeepSeek API
  │
  ├─ 开始群面 → handleStartMatching()
  │   └─ startMatching() → completeMatching() → pickMembers()
  │       ├─ entry (组员入场问候)
  │       ├─ reading (阅读材料, 5分钟)
  │       ├─ discussion (自由讨论, 25分钟)
  │       │   └─ useAISimulation.runDiscussionAI()
  │       │       └─ 互斥锁 → 选发言人 → DeepSeek API → 打字动画 → 等待10秒 → 下一轮
  │       ├─ summary (汇报, 5分钟)
  │       │   └─ VoiceInputBar 表决/汇报/补充
  │       └─ ended (AI评委点评)
  │           └─ generateEvaluation() → AIJudgeReport
  │
  └─ 语言/语速切换
      └─ language-store → setLang/setSpeed → charsPerSecond 更新 → 打字动画速度变化
```

---

## 四、阶段状态机

```
idle → matching → entry → reading → discussion → summary → ended
  │       │         │        │          │           │         │
  │       │         │        │          │           │         └─ AI评委点评+报告
  │       │         │        │          │           └─ 表决/汇报/补充 (有Skip)
  │       │         │        │          └─ AI轮流发言 (互斥锁+10秒间隔)
  │       │         │        └─ 阅读材料 (5分钟, 有Skip)
  │       │         └─ 组员入场问候动画
  │       └─ 匹配5-6名AI组员
  └─ 初始状态
```

---

## 五、API调用汇总

| 调用场景 | 文件 | 触发条件 | Token消耗 |
|---------|------|---------|-----------|
| 生成Case | `ai-case-generator.ts` | 用户选题/换题/自定义话题 | ~800 tokens/次 |
| 讨论发言 | `openai-provider.ts` | 讨论阶段AI自动轮流发言 | ~300 tokens/次 |
| 自定义Case | `ai-case-generator.ts` (generateCustomCase) | 用户输入话题并提交 | ~800 tokens/次 |

**降级机制**: API Key未配置或API调用失败 → 自动降级到本地模板引擎，不消耗Token。

---

## 六、关键设计模式

| 模式 | 应用位置 | 说明 |
|------|---------|------|
| 策略模式 | `AIProvider` 接口 | OpenAIProvider ↔ BuiltInProvider 自动降级 |
| 有限状态机 | `session-state-machine.ts` | 7阶段严格顺序流转 |
| 互斥锁 | `useAISimulation.ts` | `isSimulating.current` 确保同时只有1个AI发言 |
| 工厂模式 | `timer-controller.ts` / `speech-recognition.ts` | createTimer / createSpeechEngine |
| 状态驱动视图 | `App.tsx` | 单一 `view` 状态控制7种页面 |

---

## 七、环境变量 (.env)

```
VITE_OPENAI_API_KEY=sk-xxx        # DeepSeek API Key
VITE_API_BASE_URL=https://api.deepseek.com/v1/chat/completions
VITE_API_MODEL=deepseek-chat
```
