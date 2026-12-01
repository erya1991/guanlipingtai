# 管理平台原型

用于公司管理平台的需求确认、前端演示和研发交底。公共首页提供两个独立原型的入口，点击卡片会打开新页签。

| 需求 | 内容 |
| --- | --- |
| [项目流程管控](apps/project-flow/README.md) | 重点项目投标申请、项目工作台、节点办理和流程配置。使用 Vue CLI、Ant Design Vue 和 AntV X6。 |
| [企划赋能基层续期（服务项目）](apps/project-support/README.md) | 帮扶关系、重点工作、基层诉求、制度改进建议及日报。使用 Vite、Ant Design Vue 和 Vue Router。 |

两个应用均使用 Vue 2.7、JavaScript 和本地 Mock。项目级开发规则见 [AGENTS.md](AGENTS.md)，长期背景见 [项目协作说明](docs/项目协作说明.md)。

## 本地使用

以下命令在仓库根目录执行。环境使用 Node.js 24 和 npm，静态预览另需 Python 3。

```sh
npm --prefix apps/project-flow ci
npm --prefix apps/project-support ci
```

| 命令 | 用途 |
| --- | --- |
| `npm run dev:flow` | 流程管控开发服务，访问 [127.0.0.1:8090](http://127.0.0.1:8090/) |
| `npm run dev:support` | 服务项目开发服务，访问 [127.0.0.1:5173](http://127.0.0.1:5173/) |
| `npm --prefix apps/project-flow run build` | 独立构建到 `apps/project-flow/dist/` |
| `npm --prefix apps/project-support run build` | 独立构建到 `apps/project-support/dist/` |
| `npm run build` | 重新构建应用，将首页与应用汇总到根 `dist/` |
| `npm run preview` | 构建后访问 [127.0.0.1:4180](http://127.0.0.1:4180/) |

## 增加原型

在 `apps/<id>/` 维护源码、锁文件、业务文档及专属脚本。应用的 `npm run build` 需生成 `dist/index.html`，并支持相对子目录访问。在 [首页清单](portal/projects.mjs) 添加唯一的应用标识、名称和简介，该条目也供统一构建使用。应用标识使用小写字母、数字和连字符。

## 静态发布

将根 `dist/` 的全部内容作为一个站点发布。首页和应用路径依次为 `/`、`/project-flow/`、`/project-support/`。同一份产物也可以部署在站点子路径。两个应用均使用普通静态文件服务。

使用现有 WorkBuddy 发布方式时，先将其独立工作区的 `origin` 指向 [统一仓库](https://github.com/erya1991/guanlipingtai)，同步 `main` 并执行上述安装和构建命令，再将该工作区的 `repo/dist` 发布为静态站点。服务项目旧书签 `/#/…` 改用 `/project-support/#/…`。保留原协议、主机和端口时，本地业务数据可继续读取。
