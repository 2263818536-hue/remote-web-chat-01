# 异地网页聊天系统

这是一个可以异地使用的网页聊天系统。

## 功能

- 两个人不同地方也可以聊天
- 打开同一个网址即可使用
- 支持房间号
- 支持复制邀请链接
- 支持微信风格左右气泡
- 支持在线人数
- 支持正在输入提示
- 支持发送代码
- 支持 HTML 代码预览

## 重要说明

异地聊天不能只靠一个普通 HTML 文件完成，必须部署到公网服务器。

部署成功后，你会得到一个网址，例如：

https://your-chat-app.onrender.com

你和对方打开这个网址，输入同一个房间号，就可以聊天。

## 推荐部署方式：Render

### 1. 准备 GitHub

把整个项目上传到 GitHub 仓库。

项目文件结构应该是：

remote-web-chat/
├── server.js
├── package.json
├── render.yaml
├── public/
│   └── index.html

### 2. 在 Render 创建 Web Service

选择你的 GitHub 仓库。

Build Command 填：

npm install

Start Command 填：

npm start

### 3. 等待部署完成

部署成功后，Render 会给你一个公网网址。

打开这个网址即可使用。

## 本地测试

如果你电脑安装了 Node.js，也可以本地测试：

npm install
npm start

然后打开：

http://localhost:3000

## 注意

- 这个版本的聊天记录保存在服务器内存里，服务器重启后聊天记录会清空。
- 如果你要永久保存聊天记录，下一步需要加数据库。
- 如果你要账号登录、头像、图片、语音、好友列表，也可以继续升级。
