# 小组互评系统 (Peer Review Voting System)

## 🛠 技术栈
- **Frontend**: React + Vite + TailwindCSS (Glassmorphism UI)
- **Backend**: Node.js + Express + Prisma + PostgreSQL
- **Infrastructure**: Docker + Docker Compose

## 🚀 启动指南 (How to Run)
本系统完全容器化，支持一键启动。

1. 确保本地已安装 **Docker Desktop**。
2. 在项目根目录下打开终端，执行：
   ```bash
   docker compose up --build
   ```
3. 等待容器启动完成（首次启动会自动初始化数据库并填充测试数据）。
4. 浏览器访问 **http://localhost:3567** 开始使用。

## � 开发环境配置 (IDE Setup)
如果你需要进行代码修改和调试，可以按以下方式配置开发工具：

### 1. 前端 (HBuilder X)
1. 打开 **HBuilder X**。
2. 点击菜单 `文件` -> `打开目录`，选择项目下的 `frontend` 文件夹。
3. 在 HBuilder X 底部栏打开 **终端 (Terminal)**。
4. 安装依赖：
   ```bash
   npm install
   ```
5. 启动开发服务器：
   ```bash
   npm run dev
   ```
6. 浏览器访问终端显示的地址 (通常是 http://localhost:5173)。

### 2. 后端 (IntelliJ IDEA)
1. 打开 **IntelliJ IDEA**。
2. 点击 `Open`，选择项目下的 `backend` 文件夹。
3. 确保你的 **Database** 正在运行。可以使用 Docker 单独启动数据库：
   ```bash
   # 在项目根目录执行
   docker compose up -d db
   ```
4. 在 IDEA 中打开 `backend/src/app.ts` 或任意文件，IDEA 会自动检测 TypeScript 配置。
5. 打开 IDEA 底部 **Terminal**，安装依赖：
   ```bash
   npm install
   ```
6. 同步数据库结构（确保 `.env` 中连接信息正确）：
   ```bash
   npx prisma generate
   npx prisma db push
   ```
7. 启动后端服务：
   ```bash
   npm run dev
   ```

## �🔗 服务地址 (Services)
- **前端页面**: http://localhost:3567
- **后端 API**: http://localhost:8567
- **数据库**: localhost:5467 (user: user / pass: password)

## 🧪 测试账号 (Test Accounts)
为了方便验收，系统预置了以下账号：

### 老师 (管理员)
| 用户名 | 密码 | 说明 |
| :--- | :--- | :--- |
| `admin` | `123456` | 老师账号：查看统计评分与管理项目 |

### 学生账号 (参与评分)
| 班级/组别 | 学生用户名 | 密码 |
| :--- | :--- | :--- |
| **第一组 (三年二班)** | `student1_1`, `student1_2`, `student1_3` | `123456` |
| **第二组 (三年二班)** | `student2_1`, `student2_2`, `student2_3` | `123456` |
| **第三组 (三年三班)** | `student3_1`, `student3_2`, `student3_3` | `123456` |
| **第四组 (三年三班)** | `student4_1`, `student4_2`, `student4_3` | `123456` |
| **第五组 (三年四班)** | `student5_1`, `student5_2`, `student5_3` | `123456` |
| **访客学生** | `student_guest_1`, `student_guest_2` | `123456` |

> [!TIP]
> 登录系统后，学生可以在大厅顶部看到**评分进度条**，实时显示是否已在所有要求班级中完成至少一次评分。

## 🐳 Docker 配置说明

### 1. 容器编排
项目包含三个核心容器：
- `voting_db_567`: PostgreSQL 15 (Alpine版)，数据持久化挂载到 volume。
- `voting_backend_567`: Node.js 后端，自动运行 Prisma 迁移和 Seeding。
- `voting_frontend_567`: Nginx 托管 React 静态资源，反向代理 API 请求。

### 2. 优化细节
- **分层构建**: Dockerfile 采用 Multi-stage build，减小镜像体积。
- **依赖缓存**: `package.json` 变动前利用缓存加速构建。
- **自动恢复**: 容器配置了 `restart: always` 和健康检查 (`healthcheck`)。
- **国内源**: 构建过程中使用了 npm 淘宝源和 Alpine 国内源（视网络情况自动适配）。

## 📂 目录结构
```tree
.
├── backend/            # 后端源码 (Express + Prisma)
├── frontend/           # 前端源码 (React + Tailwind)
├── docker-compose.yml  # 容器编排文件
└── README.md           # 说明文档
```
