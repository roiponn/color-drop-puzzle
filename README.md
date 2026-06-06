# Color Drop Puzzle

5色のブロックをつなげて消す、ブラウザ向けの落ちものパズルゲームです。
2つ1組のブロックを操作し、同じ色を上下左右に4つ以上つなげると消去できます。
消去後に新しいまとまりができると連鎖になり、連鎖数に応じてスコアが増えます。

既存ゲームの商標、キャラクター、画像、音源は使用していません。

## 主な機能

- 6列 × 12行のフィールド
- 5種類のカラーブロック
- 左右移動、ソフトドロップ、左右回転、ハードドロップ
- 4個以上の連結判定、消去、重力、連鎖処理
- スコア、現在の連鎖数、最大連鎖数、NEXT表示
- ゲームオーバー判定とリスタート
- PCのキーボード操作とスマートフォン用タッチ操作
- PC・スマートフォン両対応のレスポンシブUI

## 使用技術

- React 18
- TypeScript
- Vite
- 通常のCSS（追加UIライブラリなし）

## ローカル起動方法

事前に [Node.js](https://nodejs.org/) のLTS版をインストールしてください。

1. ターミナルでプロジェクトへ移動します。

   ```bash
   cd color-drop-puzzle
   ```

2. 必要なパッケージをインストールします。

   ```bash
   npm install
   ```

3. 開発サーバーを起動します。

   ```bash
   npm run dev
   ```

4. ターミナルに表示されたURL（通常は `http://localhost:5173`）をブラウザで開きます。

5. 終了するときはターミナルで `Ctrl + C` を押します。

## 操作方法

### PC

| キー | 操作 |
| --- | --- |
| `←` / `→` | 左右移動 |
| `↓` | 下に落とす |
| `↑` または `X` | 右回転 |
| `Z` | 左回転 |
| `Space` | ハードドロップ |

### スマートフォン

画面下部の「左」「右」「下」「左回転」「右回転」「落とす」ボタンをタップします。

## ビルド確認

公開用ファイルを作成するには次を実行します。

```bash
npm run build
```

生成されたファイルは `dist` フォルダーに入ります。ローカルで公開版を確認する場合は次を実行します。

```bash
npm run preview
```

## Vercelで公開する方法（推奨）

VercelはViteを自動判定するため、追加設定なしで公開できます。

### 1. GitHubへアップロードする

1. [GitHub](https://github.com/) にログインします。
2. 右上の `+` から `New repository` を選びます。
3. Repository nameに `color-drop-puzzle` と入力します。
4. PublicまたはPrivateを選び、`Create repository` を押します。
5. このプロジェクトのターミナルで、GitHub画面に表示されたURLを使って次を実行します。

   ```bash
   git add .
   git commit -m "Create Color Drop Puzzle"
   git branch -M main
   git remote add origin https://github.com/YOUR_NAME/color-drop-puzzle.git
   git push -u origin main
   ```

   `YOUR_NAME` は自分のGitHubユーザー名に置き換えてください。

### 2. Vercelへインポートする

1. [Vercel](https://vercel.com/) を開き、GitHubアカウントでログインします。
2. `Add New...` → `Project` を選びます。
3. GitHubリポジトリ一覧から `color-drop-puzzle` の `Import` を押します。
4. Framework Presetが `Vite` になっていることを確認します。
5. Build Commandは `npm run build`、Output Directoryは `dist` のままで構いません。
6. `Deploy` を押します。
7. 完了画面に表示された `https://...vercel.app` が公開URLです。

以後は `main` ブランチへpushするたびに自動で再公開されます。

## GitHub Pagesで公開する方法

このリポジトリには `.github/workflows/deploy-pages.yml` が含まれており、`main` ブランチへのpush時に自動公開できます。

1. 上記の「GitHubへアップロードする」の手順でコードをpushします。
2. GitHub上でリポジトリの `Settings` を開きます。
3. 左メニューの `Pages` を開きます。
4. `Build and deployment` のSourceで `GitHub Actions` を選びます。
5. 上部の `Actions` タブを開き、`Deploy to GitHub Pages` が成功するまで待ちます。
6. `Settings` → `Pages` に表示されるURLを開きます。

通常のURLは次の形式です。

```text
https://YOUR_NAME.github.io/color-drop-puzzle/
```

Viteの `base` は相対パスに設定済みなので、リポジトリ名を変更してもそのまま動作します。

## ファイル構成

```text
color-drop-puzzle/
├── .github/workflows/deploy-pages.yml
├── src/
│   ├── game/
│   │   ├── logic.ts
│   │   ├── random.ts
│   │   └── types.ts
│   ├── App.css
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 今後追加できる機能案

- 消去・連鎖アニメーション
- 効果音とBGM、音量設定
- 一時停止機能
- 難易度と落下速度の選択
- ハイスコアのブラウザ保存
- ゴースト表示
- おじゃまブロックや対戦モード
- 色覚特性に配慮した模様・記号表示
