# Vue 工具箱

[English](./README.md) | **简体中文**

一个基于 Vue 3 + Vite 的可插拔、纯前端工具箱，内置 19 个常用小工具（JSON 格式化、哈希计算、Excel 合并、二维码生成、密码生成等），采用**工具商店**的模式：把自己用得上的工具安装到"我的工具台"，每个工具都可以用链接分享。

> 界面目前只有中文。

## 特性

- **插件式工具。** 每个工具是 `src/tools/components/` 下一个独立文件夹，启动时自动发现，不需要改任何中心化的注册列表。
- **工具商店 + 我的工具台。** 在商店里浏览全部工具，安装自己需要的，选择结果按浏览器保存。
- **找工具快。** `Ctrl + K` 搜索，按分类筛选，`Ctrl + L` 在四种布局间切换。
- **可分享。** 每个工具都有固定链接：`/share/<tool-id>`。
- **在浏览器里运行。** 打开的文件都在本地处理，不会上传。唯一的例外是 IP 地址查询，它会调用公开的 ip-api.com 服务。
- **支持 Docker。** 自带 `Dockerfile` 和 Compose 文件。

## 内置工具

| 工具 | 功能 |
| --- | --- |
| 计算器 | 四则运算 |
| 单位转换器 | 长度、重量、面积、体积、温度、时间等 |
| JSON格式化工具 | 格式化、压缩、校验，带语法高亮 |
| MD5/SHA哈希计算器 | 计算文本和文件的 MD5、SHA1、SHA256 等哈希值，支持校验 |
| Base64编码解码工具 | 文本与 Base64 互转，支持中文和特殊字符 |
| URL编码解码工具 | URL 及 URL 组件的编码解码 |
| 正则表达式测试工具 | 实时测试，高亮匹配结果和捕获组 |
| 时间戳转换工具 | 秒/毫秒时间戳与日期时间互转，多种格式 |
| UUID生成器 | 批量生成 UUID，支持格式校验 |
| 密码生成器 | 可配置字符类型的随机密码，带强度评估 |
| 二维码生成器 | 把文本、链接、WiFi 信息生成二维码，支持自定义样式和下载 |
| 颜色代码转换工具 | HEX、RGB、HSL 互转，带取色器和预设颜色 |
| 文本计数器 | 字符数、词数、句数、段落数，词频分析和阅读时间估算 |
| 文本差异对比 | 比较两段文本，高亮增删内容 |
| CSV编码解析器 | 智能检测并修复 CSV 编码（GB18030 等），解决中文乱码 |
| Excel合并工具 | 多个 Excel 文件智能合并，可配置列匹配规则 |
| IP地址查询 | 查询 IPv4/IPv6 地址和域名的地理位置、ISP 信息 |
| 银行变更记录 | 解析酒店银行信息变更记录的 Excel 文件 |
| 取消政策解析器 | 解析 Excel 中的酒店取消政策数据 |

默认只安装了计算器。打开**工具商店**（`/store`）可以添加更多。

## 快速开始

环境要求：Node.js 16 及以上。

```bash
git clone https://github.com/1552658192/vue-toolbox.git
cd vue-toolbox
npm install
npm run dev
```

开发服务器地址：http://localhost:3000。

### 生产构建

```bash
npm run build      # 产物输出到 dist/
npm run preview    # 本地预览构建结果
```

### Docker

```bash
docker compose up -d --build
```

容器监听 3000 端口，但默认不对外发布。需要对外访问时，取消 `docker-compose.yml` 里 `ports` 部分的注释。

## 快捷键

| 快捷键 | 作用 |
| --- | --- |
| `Ctrl + K` | 聚焦搜索框 |
| `Ctrl + L` | 循环切换布局（卡片、列表、网格、详细列表） |
| `Esc` | 关闭打开的工具或菜单 |

## 添加一个工具

在 `src/tools/components/` 下新建一个文件夹，放两个文件：

```
src/tools/components/hello-tool/
├── HelloTool.vue     # 工具界面
└── index.js          # 导出组件和它的 toolConfig
```

`index.js`：

```js
import HelloTool from './HelloTool.vue'

export const toolConfig = {
  id: 'hello-tool',          // 必须唯一
  name: 'Hello Tool',
  description: '这个工具做什么',
  category: 'development',    // 在商店里的分组
  icon: '👋',                 // 卡片上显示的图标
  version: '1.0.0',
  author: '你的名字',
  tags: ['hello']
}

export default HelloTool
```

重启开发服务器，工具就会出现在工具商店里。

## 项目结构

```
src/
├── main.js                  # 应用入口，注册所有工具
├── router/                  # /（我的工具台）、/store、/share/:toolId
├── views/                   # MyTools、ToolStore、SharedTool
├── components/              # ToolList、ToolView、SearchBar、LayoutSelector
├── composables/
│   └── useLayoutStore.js    # 布局选择，本地持久化
├── stores/
│   └── userTools.js         # 已安装的工具和使用次数
└── tools/
    ├── registry.js          # 自动发现与工具注册表
    ├── store.js             # 分类、搜索和商店查询
    └── components/
        └── <tool>/          # 每个工具一个独立文件夹
```

更多说明见 [LAYOUT_SYSTEM.md](./LAYOUT_SYSTEM.md)（布局系统）和 [AI_INTEGRATION_GUIDE.md](./AI_INTEGRATION_GUIDE.md)（工具集成模板）。

## 已知限制

- 界面只有中文。
- IP 地址查询使用免费版的 ip-api.com 接口，只支持 HTTP。应用本身通过 HTTPS 部署时，浏览器会拦截这个请求。
- 工具分类没有统一：有的用 `development` 这样的 id，有的用 `开发工具` 这样的中文标签，所以分类筛选里会出现重叠的分组。
- 路由使用 HTML5 history 模式。静态部署时需要配置 SPA 回退，把未知路径重写到 `index.html`，否则直接访问 `/store` 和 `/share/...` 会 404。

## 许可证

[MIT](./LICENSE) © XiaoMing Zheng
