---
name: folder-structure
applies-to: apps/web (Vite + React)
---

# フォルダ構造規約

`.claude/skill/folder-structure/README` のコロケーション原則を、このプロジェクト(`apps/web`)向けに具体化したもの。

## 基本方針

- **コロケーション**: 関連ファイルは同じフォルダに置く
- **機能単位**: コンポーネント・フック・テストをまとめて1フォルダに
- **バレルファイル**: `index.ts` で外部からの import を一本化
- **データ層は3層に分離する**(このプロジェクト固有の追加規約。下記参照)

## データ層: repositories / queries / pages の3層構造

```
pages・components (UI)
      ↓ 呼ぶ
queries/   (useQuery / useMutation でReactに結線するだけの薄いhook)
      ↓ 呼ぶ
repositories/ (fetchするだけの純粋な非同期関数。Reactに依存しない)
```

- `src/repositories/` — HTTP通信の共通処理(`httpClient.ts`)と、リソースごとの素朴な非同期関数(`mealsRepository.ts` の `addMeal`/`deleteMeal` など)。Reactを一切importしない
- `src/queries/` — repositoryの関数を `useQuery`/`useMutation`(TanStack Query)で包むだけのhook。1関数=1ファイル(`useAppState.ts`, `useAddMeal.ts` など)。ミューテーション成功時は原則 `queryClient.invalidateQueries({ queryKey: appStateQueryKey })` で再取得する
- ページ・コンポーネントは `queries/` のhookを直接呼ぶ。上位コンポーネントからpropsでデータを引き回さない(TanStack Queryが同じqueryKeyならキャッシュを共有するため、複数箇所で呼んでも通信は1回にまとまる)

## フォルダ構造(Vite + React)

```
src/
  App/
    App.tsx
    useSession.ts
    useNavigation.ts
    index.ts
  pages/
    HomePage/
      HomePage.tsx
      useHomePage.ts
      index.ts
    LogPage/
      LogPage.tsx
      index.ts
      MealPanel/            ← LogPageの中でだけ使う子コンポーネント
        MealPanel.tsx
        useMealPanel.ts
        index.ts
      WeightPanel/
        WeightPanel.tsx
        useWeightPanel.ts
        index.ts
  components/
    common/
      AppShell/
        AppShell.tsx
        index.ts
      AdviceCard/
      EntryRow/
      Segmented/
      icons.tsx             ← 例外(下記「例外」参照)
  repositories/
  queries/
  lib/                       ← Reactに依存しない純粋関数・外部クライアント設定(calc.ts, supabase.ts, types.ts)
```

`tabs/` のような画面単位のディレクトリ名は使わず、Next.jsのApp Routerと呼び方を揃えて `pages/` とする(このアプリはURLルーティングを持たないが、4つのタブは実質的に「ページ」として扱う)。

## フィーチャー内ファイルの配置判断

| 配置場所 | 基準 |
|---|---|
| ページルート直下(例: `pages/LogPage/LogPage.tsx`) | ページ内の複数コンポーネントから参照される共有ファイル |
| コンポーネントフォルダ内(例: `pages/LogPage/MealPanel/`) | **そのコンポーネントだけ**が使うファイル |

## コンポーネントフォルダの構成

```
ComponentName/
  ComponentName.tsx        ← UI
  useComponentName.ts      ← ロジック(状態・ハンドラー・データ取得がある場合のみ)
  index.ts                 ← バレルファイル
```

## バレルファイル

```ts
// index.ts
export { ComponentName } from './ComponentName';
```

外部からの import は必ず `index.ts` 経由:

```ts
// Good
import { GoalsPage } from '../pages/GoalsPage';

// Bad
import { GoalsPage } from '../pages/GoalsPage/GoalsPage';
```

## フック切り出し基準

| 切り出す | 切り出さない |
|---|---|
| `useState` が複数ある | 状態なし・JSXのみ(例: `AppShell.tsx`) |
| データ取得(`useQuery`/`useMutation`の呼び出し) | 単純な表示コンポーネント |
| `onSubmit` などのハンドラー | props を受け取って描画するだけ |
| 外部API・ライブラリとの連携(例: `useSession.ts` の `supabase.auth.onAuthStateChange`) | |

`LogPage.tsx` は `logType` の `useState` が1つだけで、データ取得は子の `MealPanel`/`WeightPanel` 側が担うため、専用hookを作らずコンポーネント内に留めている。単一の単純なuseStateだけなら必ずしも切り出さない。

## 子コンポーネントの置き場所

- **そのコンポーネント内でのみ使う** → 同じフォルダ内に置く(例: `LogPage/MealPanel/`)
- **複数箇所から使う** → `components/common/` 配下に移動

## 共通コンポーネントの分類(`components/common/`)

複数のページ・コンポーネントから使われる共通コンポーネントは `components/common/` 配下にフラットに置く。サブフォルダ規約(`ComponentName/ComponentName.tsx`)は適用する(このプロジェクトでは共通コンポーネントも1機能=1フォルダで統一している)。

### 例外: `components/common/icons.tsx`

1行程度のSVGラッパー関数の集合であり、個々が独立した「コンポーネント」というより定数集に近いため、フォルダ化せずフラットな1ファイルのまま例外的に配置する。新しいアイコンを追加する場合もこのファイルに追記する。

## テストの配置

```
ComponentName/
  __tests__/
    ComponentName.test.tsx
```

(現時点でテストコードは未整備。追加する際はこの配置に従う)

## 移行方針

1. **新規作成** は必ず新規則(`pages/` + `queries/` + `repositories/`)で作る
2. 既存コードへの修正・追加が発生したときは、そのページ・コンポーネントを合わせて移行する
