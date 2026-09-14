# Agent Note: 私有 workspace 包不进入任何发布序列

Status: implemented

[English](2026-09-14-private-packages-out-of-release-families.md) | 中文

## 问题

`apps/desktop` 是一个 workspace 应用 —— 启动 Web UI 的 Electron 外壳 —— 它的 manifest 带 `private: true`，因为它通过桌面入口分发，而不是通过 npm。[发布序列的成员发现](2026-08-10-npm-release-sequences.md)按 glob 选取成员（`packages/*/*/package.json`、`apps/*/package.json`、`vendor/*/package.json`），而该应用命中 dsh 族的 `apps/*` 模式。

于是成员发现把一个 npm 拒绝发布的 manifest 当成了族成员，pack 因此在它上面失败。该应用没有声明 `files`，`pnpm pack` 把 `src/` 打进 tarball，族的 payload 策略拒绝了打包进来的源码：`@deepseek-ai/dsh-desktop publishes source file package/src/main.ts`。缺陷在成员身份，不在 manifest：一个能打出干净 tarball 的私有成员仍会留在发布顺序里，晚到 publish 步骤才失败，而 publish 只在发布输入之后运行，那里的门会把它报成 `publishing requires removing "private": true from: apps/desktop`。

## 决策

`ReleaseFamily.members()` 在校验包名与版本之前跳过标了 `private: true` 的 manifest，因此一个仅供开发使用的 workspace 应用仍是 `pnpm run` 的 workspace 成员，但不加入任何发布序列。成员身份由 manifest 自己的字段决定：npm 从不发布私有包，所以不必用一份排除列表点名这个应用，也不必为下一个应用维护它。

dsh 族现在打包 `packages/*/*` 的全部 manifest，加上 `apps/*` 下两个公开包。`apps/desktop` 保留自己的版本、依赖与构建，没有任何发布步骤读取它。

`verify.ts` 不再对成员集做可发布性断言。私有 manifest 已不在该集合内，断言没有任何可拒绝的对象，而它原本防的那件事 —— npm 拒绝私有包 —— 也到不了 publish。

## 测试

`scripts/release/families.spec.ts` 在一个 fixture 根目录上跑成员发现，其中放一个私有应用、一个公开应用和一个公开包，断言私有 manifest 不在族内。tag、版本基线、发布顺序与 payload 各用例保持不变。

## 曾考虑的替代方案

**给 `apps/desktop/package.json` 加 `files` 白名单。** 它能把 `src/` 挡在该 tarball 之外，让 pack 通过，同时把这个应用留在发布顺序里。npm 拒绝发布私有包，发布集于是仍会在 publish 步骤失败，而 publish 只在发布输入之后运行；一个覆盖着不可发布成员的绿色 pack，比它所替代的那次失败是更差的信号。

**去掉 `private: true`，真的发布这个桌面应用。** Electron 是它的 `devDependency`，manifest 没有 `files` 策略，也没有消费者会从 registry 解析这个外壳包。

**在族的模式旁边放一份排除列表。** 在 `families.ts` 里点名 `apps/desktop` 重复了 manifest 已经声明的事实，而且每出现一个仅供开发的应用就要再改一次。模式负责选出每个 `apps/*` manifest；`private` 已经区分出可发布的那些。

**当私有 manifest 命中族模式时报错。** 那样每个仅供开发的应用都需要一条允许例外，等于上面那份排除列表换了个形式，还多出几部分。

## 后果

族的成员集就是它发布的东西：pack、版本基线、发布顺序与 payload 策略读的是同一个定义。带着桌面应用的工作树也能通过 dsh 的 pack 步骤，下一个仅供开发的应用无需新增排除项就继承同样待遇。vendored 族保留它的九个公开 manifest，native 序列由自己的工作流发布。

代价：

- **`private: true` 成为发布成员身份的决定性字段。** 一个本应发布的包若被加上该字段，就会在没有门禁报告的情况下离开集合 —— pack、payload 策略与发布都不再覆盖它。发布路径也无法再报告这种情况，因为私有 manifest 根本到不了那里；要拦住它需要在 workspace 门禁里加一层 manifest 级检查，而目前没有证据表明有这个必要。
