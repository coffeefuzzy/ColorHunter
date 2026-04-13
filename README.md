# Color Hunter

找异色小游戏（Vite + TypeScript + PWA）。

## 本地运行

```bash
npm install
npm run dev
```

## 部署到 GitHub Pages

1. 把本仓库推送到 GitHub（默认分支为 `main` 或 `master`）。
2. 打开仓库 **Settings → Pages**。
3. **Build and deployment** 里 **Source** 选 **GitHub Actions**（不要选 “Deploy from a branch” 指向 `dist`，`dist` 已在 `.gitignore` 中）。
4. 推送任意提交到 `main`/`master`，或手动运行 **Actions → Deploy to GitHub Pages → Run workflow**。
5. 部署完成后，站点地址为：  
   `https://<你的用户名>.github.io/<仓库名>/`  
   仓库名须与 GitHub 上完全一致（大小写敏感），工作流里的 `BASE_URL` 会自动使用仓库名。

若仓库名为 `ColorHunter`，则访问 `https://<user>.github.io/ColorHunter/`。

### 子路径本地预览

```bash
npm run build -- --base /你的仓库名/
npx vite preview --base /你的仓库名/
```

## 构建

```bash
npm run build
npm run preview
```
