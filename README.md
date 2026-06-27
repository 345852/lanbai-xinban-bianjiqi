# GameForge Studio Demo

一个无需依赖的小游戏编辑器静态 demo，界面参考 V8编辑器 的轻量编辑器布局。

功能包括：

- 一句话生成模板项目
- 模板切换：收集闯关、弹幕射击、星球大战、平台跳跃、超级玛丽、防守波次
- 画布选择、放置、擦除、拖拽对象
- 场景窗口支持鼠标滚轮按光标位置缩放
- 场景窗口支持右键拖动平移视图
- 场景窗口上下左右边缘可拖动调整布局大小
- 层级树、编辑器窗口、右侧窗口、项目资源可拖动切换为左右或上下排列
- 逻辑编辑器页面：事件节点图、节点检查器、事件列表同步、多级子节点新增/删除
- 素材列表和属性面板
- 胜利目标、倒计时、血量、难度规则
- 运行预览和 JSON 导出
- V8编辑器风格布局：顶部导航、层级、场景、检查器、项目资源、状态栏

直接打开 `index.html` 即可运行。

## 部署到阿里云 OSS

推荐部署方式：OSS 静态网站托管。

前置条件：

- 本机已安装并配置 `ossutil`
- 已创建 OSS Bucket
- Bucket 已开启静态网站托管，默认首页为 `index.html`

部署命令：

```bash
export ALIYUN_OSS_BUCKET=你的Bucket名称
export ALIYUN_OSS_PREFIX=可选路径前缀
./deploy-aliyun-oss.sh
```

脚本只上传 `index.html`、`styles.css`、`app.js`。

## 部署到腾讯云 COS

推荐部署方式：COS 静态网站托管。

前置条件：

- 本机已安装并配置 `coscli` 或 `coscmd`
- 已创建 COS Bucket
- Bucket 已开启静态网站托管，默认首页为 `index.html`

部署命令：

```bash
export TENCENT_COS_BUCKET=你的Bucket名称
export TENCENT_COS_REGION=ap-guangzhou
export TENCENT_COS_PREFIX=可选路径前缀
./deploy-tencent-cos.sh
```

如果你已经绑定了自定义域名，可以额外设置：

```bash
export TENCENT_COS_DOMAIN=https://你的域名
```

脚本只上传 `index.html`、`styles.css`、`app.js`，并会在上传完成后输出浏览链接。
