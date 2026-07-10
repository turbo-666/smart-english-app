# EnglishAI - Smart English Learning Platform

## 2026第四届全国人工智能应用场景创新挑战赛

### 项目简介

EnglishAI 是一个基于人工智能的英语学习平台，专为雅思考生和英语学习者设计。平台提供全面的英语学习功能，包括口语练习、词汇学习、听力训练、阅读理解、语法练习和写作指导。

### 原始网址

本项目基于以下网址的现有功能进行开发：
https://9da1b2c3e5f7481293d9ad274ca0ac8d.app.codebuddy.work

### 功能特性

#### 1. 📊 仪表盘 (Dashboard)
- 经验值和等级系统
- 每日单词学习
- 连续学习天数追踪
- 每日学习目标
- 快速访问各学习模块
- 每日挑战任务
- 技能雷达图
- 成就系统

#### 2. 🎤 口语练习 (Speaking)
- IELTS 口语 Part 1/2/3 题目练习
- 语音录制和回放
- 麦克风音量检测
- AI 评分和反馈
- 发音分析
- 范文参考

#### 3. 📚 词汇学习 (Vocabulary)
- 分级词汇库
- 间隔重复学习法
- 单词发音
- 例句展示
- 同义词/反义词
- 学习进度追踪

#### 4. 👂 听力训练 (Listening)
- 多种听力材料
- 音频播放控制
- 字幕显示
- 理解问题测试

#### 5. 📖 阅读理解 (Reading)
- 分级阅读文章
- 阅读理解问题
- 即时反馈

#### 6. ✍️ 写作指导 (Writing)
- IELTS 写作题目
- 文本编辑器
- 字数统计
- AI 评分和反馈
- 语法错误检测
- 范文参考

#### 7. 📝 语法练习 (Grammar)
- 语法点讲解
- 互动练习题
- 即时反馈

#### 8. 🔊 发音练习 (Pronunciation)
- 音标练习
- 发音评分
- 音素分析
- 语调分析

#### 9. 🧑‍🏫 模拟考试 (Mock Test)
- AI 考官互动
- 完整 IELTS 口语模拟
- 详细评分报告
- 改进建议

#### 10. 💡 IELTS 技巧 (IELTS Tips)
- 考试技巧
- 评分标准解析
- 备考建议

#### 11. 📈 历史记录 (History)
- 学习历史
- 成绩追踪
- 进步分析

### 技术栈

- **前端**: HTML5, CSS3, JavaScript (ES6+)
- **设计**: 响应式设计，支持深色模式
- **PWA**: 支持离线使用，可安装到主屏幕
- **API**: Web Speech API (语音识别与合成)

### 设计风格

界面设计参考了以下主流语言学习平台的设计理念：
- **Duolingo** - 游戏化学习体验
- **Babbel** - 专业语言课程设计
- **Rosetta Stone** - 沉浸式学习方法
- **ELSA Speak** - AI 发音训练
- **Grammarly** - 写作反馈界面

设计特点：
- 🐱 **猫猫吉祥物** — 作为学习伙伴，出现在首页、加载动画、提示语中
- 温暖自然的界面风格，不像AI生成的塑料感
- 系统字体，原生手机App体验
- 暖色调配色方案（靛蓝+金色+粉色）
- 圆润的卡片设计和流畅动画
- 支持深色模式切换
- 响应式设计，适配桌面和手机

### 文件结构

```
smart-english-app/
├── index.html              # 主页面（12个模块，164个ID）
├── style-v2.css            # UI样式（猫猫吉祥物主题，4000+行）
├── style.css               # 原始样式（备份）
├── app.js                  # 主应用逻辑（2300+行）
├── scoring-engine.js       # 评分引擎 + UserMemory数据管理
├── recorder.js             # 录音模块（麦克风音量检测）
├── vocab-data.js           # 词汇数据库（2000+单词）
├── learning-modules.js     # 听力、阅读、写作、语法模块
├── dashboard.js            # 仪表盘（日历、雷达图、图表）
├── ai-examiner.js          # AI考官模拟面试
├── manifest.json           # PWA配置
├── icon-192x192.png        # 应用图标
├── icon-512x512.png        # 应用图标（大）
├── mascot.svg              # 猫猫吉祥物（戴学士帽）
├── cat-hero.svg            # 猫猫吉祥物（全身）
├── start.bat               # 启动脚本
└── README.md               # 项目说明
```

### 使用方法

**方法一：直接打开**
- 双击 `index.html` 文件即可在浏览器中查看

**方法二：使用启动脚本（推荐）**
- 双击 `start.bat` 文件
- 打开浏览器访问 `http://localhost:8080`

**方法三：手动启动服务器**
```bash
cd D:\deskfile\ai大赛\smart-english-app
npx serve -l 8080
```

### 浏览器兼容性

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

### 注意事项

1. 语音识别功能需要浏览器支持 Web Speech API
2. 部分功能需要网络连接
3. 数据存储在本地浏览器中，清除浏览器数据会丢失进度

### 比赛信息

- **比赛名称**: 2026第四届全国人工智能应用场景创新挑战赛
- **项目名称**: EnglishAI - Smart English Learning Platform
- **项目类型**: AI 英语学习平台
- **技术栈**: HTML5, CSS3, JavaScript, PWA, Web Speech API

---

**最后更新**: 2026-07-05