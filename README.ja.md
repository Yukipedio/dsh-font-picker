# dsh-font-picker

[![npm version](https://img.shields.io/npm/v/dsh-font-picker.svg)](https://www.npmjs.com/package/dsh-font-picker) [![npm downloads](https://img.shields.io/npm/dm/dsh-font-picker.svg)](https://www.npmjs.com/package/dsh-font-picker)

[English](README.en.md) | [简体中文](README.md) | 日本語

DeepSeek Harness（DSH）用の**フォントセンター**です。サイドバーの `Aa` を開くと、インストール済みフォントを閲覧でき、本文・コード・ターミナルの**フォントとサイズ**をまとめて管理し、再利用可能なタイポグラフィプリセットを保存できます。変更はすべて DSH の**標準フォント設定**（設定 → 一般 → フォント）へ書き込まれます。CSS の上書きやフォントファイルの配信、テレメトリーはありません。

## 機能

- **フォントとサイズ**：役割ごとにフォントとサイズを個別設定（本文 10〜22px、コード 10〜16px、ターミナル 10〜20px）。標準設定と完全に同期します。
- **タイポグラフィプリセット**：組み込みの「デフォルト / 読書 / コーディング / コンパクト」で 3 役割を一括適用。現在の組み合わせを名前付きで保存し、削除したり JSON でエクスポート／インポートできます。
- **インストール済みフォントの列挙**：TTF / OTF / TTC の `name` テーブルと OS/2 ウェイトを解析し、実際のファミリー名、ローカライズ名（例：`LXGW WenKai（霞鹜文楷）`）、ウェイト、取得元を表示。並列スキャンと 2 分間のキャッシュ付き。
- **利用可否チェック**：canvas 計測と Windows レジストリのフォールバックで無効なフォント名を書き込みません。現在の設定が無効な場合は警告と「既定に戻す」を表示します。
- **便利な機能**：検索、取得元フィルター（すべて / お気に入り / システム / ユーザー / カスタム）、お気に入り（☆）、最近使用、プレビュー文字のカスタマイズとライブプレビュー、中国語・英語・日本語 UI、キーボードとスクリーンリーダー対応、狭い画面向けレイアウト。
- **クロスプラットフォーム**：Windows / macOS / Linux のフォントディレクトリを走査します（Windows はレジストリも参照）。
- **DSH 0.4 対応**：DSH 0.4.0-rc.1 で検証済み。標準フォント設定フィールドとテーマサービスは互換性を維持しています。

## 要件

- DSH ≥ 0.2.2（標準フォント設定が必要。`engines.dsh` で宣言済み）
- Web プロファイル（デスクトップ版は Web UI を内蔵）
- Windows / macOS / Linux（CI で 3 プラットフォームのテストを実行）

## インストール

### 方法 1：ローカルディレクトリ（推奨）

1. GitHub Releases からソースアーカイブをダウンロードするか、`git clone` して展開します；
2. DSH で **Plugins → Add plugin** を開き、`package.json` を含むプラグインディレクトリを選択します；
3. ページを再読み込みすると、サイドバーに `Aa` が表示されます。

### 方法 2：npm

パッケージ名は `dsh-font-picker` です。DSH のプラグインインストーラーが npm のインストール spec に対応していれば `dsh-font-picker@latest` を直接インストールできます。対応していない場合は `npm pack` で tarball を作成し、展開して方法 1 でインストールしてください。

## 使い方

1. サイドバーの `Aa` をクリックして「フォントセンター」を開きます。
2. 上部の 3 つの役割カード（本文 / UI、コード、ターミナル）に現在のフォントとサイズが表示されます。カードをクリックして役割を切り替え、スライダーでサイズを調整し、「リセット」でその役割の既定値に戻します。
3. 「タイポグラフィプリセット」で組み込みプリセットをワンクリック適用するか、名前を入力して「現在の設定を保存」をクリックします。カスタムプリセットは適用・削除・JSON エクスポート／インポートに対応します。
4. 「プレビュー」で独自の文字列を入力すると、一覧とプレビュー領域が各フォントでリアルタイムに表示します。
5. フォント一覧で検索・フィルター・お気に入り（☆）・行クリックで現在の役割に適用。「最近使用」には直近 6 件が表示されます。
6. 同じ設定は「設定 → 一般 → フォント」からも確認・変更できます。

## 設定

プラグインパッケージ内の `cordis.patch.yml` を編集します（変更後は DSH を再読み込み）：

```yaml
- insert:
    - id: font-picker
      name: dsh-font-picker
      config:
        scanSystemFonts: true   # プラットフォームのフォントディレクトリを走査
        extraFontDirs: []       # 追加で走査する絶対パス
```

## プラットフォーム別フォントディレクトリ

| プラットフォーム | 走査するディレクトリ |
| --- | --- |
| Windows | `%WINDIR%\Fonts`、`%LOCALAPPDATA%\Microsoft\Windows\Fonts` |
| macOS | `/System/Library/Fonts`、`/System/Library/Fonts/Supplemental`、`/Library/Fonts`、`~/Library/Fonts` |
| Linux | `~/.fonts`、`~/.local/share/fonts`、`/usr/local/share/fonts`、`/usr/share/fonts`（サブディレクトリも再帰的に走査） |

## セキュリティとプライバシー

- ローカルループバックの HTTP に `/dsh-font-picker/*` の 3 つのエンドポイントのみを公開します。外部通信やテレメトリーはありません。
- 読み取りはローカルのフォントディレクトリのみ、書き込みは DSH の `textFontFamily` / `codeFontFamily` / `terminalFontFamily` と `fontSize` / `codeFontSize` / `terminalFontSize` のみです。
- 書き込みエンドポイントはクロスオリジンのリクエストを拒否し、フォント名はローカルの一覧に存在するものだけを受け付けます。サイズ範囲は Host と Client の両方で検証します。
- カスタムプリセット、お気に入り、最近使用、プレビュー文字はブラウザの `localStorage` に保存されます（UI 設定のみ）。

## 開発

```bash
npm test
# 同等
node --test "test/*.test.mjs"
```

構成：Host 側 `index.js`（フォント走査 / 設定書き込み / ルート）、Client 側 `client.js`（サイドバーとフォントセンターページ）。`test/` は HTTP 契約、ページ描画、パッケージ整合性を検証します。CI は [.github/workflows/ci.yml](.github/workflows/ci.yml)、リリース手順は [docs/RELEASING.md](docs/RELEASING.md)、コントリビューションは [CONTRIBUTING.md](CONTRIBUTING.md)、セキュリティは [SECURITY.md](SECURITY.md) を参照してください。

## ドキュメント

- [CHANGELOG](CHANGELOG.md)
- プラグイン詳細：[docs/DETAIL.md](docs/DETAIL.md)

## ライセンス

[MIT](LICENSE)

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
