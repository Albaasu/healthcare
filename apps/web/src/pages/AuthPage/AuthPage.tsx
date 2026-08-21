import { useAuthPage } from './useAuthPage';

export function AuthPage() {
  const {
    mode,
    toggleMode,
    email,
    setEmail,
    password,
    setPassword,
    error,
    info,
    loading,
    submit,
  } = useAuthPage();

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--color-bg)',
        padding: 20,
      }}
    >
      <div
        className='card elev-md'
        style={{ width: '100%', maxWidth: 360, padding: 28 }}
      >
        <div
          style={{
            fontSize: 20,
            fontWeight: 500,
            color: 'var(--color-text)',
            fontFamily: 'var(--font-heading)',
            marginBottom: 4,
          }}
        >
          ヘルスケア
        </div>
        <div
          style={{
            fontSize: 13,
            color: 'var(--color-neutral-400)',
            marginBottom: 20,
          }}
        >
          {mode === 'login'
            ? 'ログインして記録を続けましょう'
            : 'アカウントを作成しましょう'}
        </div>

        <form
          onSubmit={submit}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <div className='field'>
            <label>メールアドレス</label>
            <input
              className='input'
              type='email'
              required
              autoComplete='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className='field'>
            <label>パスワード</label>
            <input
              className='input'
              type='password'
              required
              minLength={8}
              autoComplete={
                mode === 'login' ? 'current-password' : 'new-password'
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {mode === 'signup' && (
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--color-neutral-500)',
                  marginTop: 4,
                }}
              >
                8文字以上
              </div>
            )}
          </div>

          {error && (
            <div style={{ fontSize: 12, color: 'var(--color-accent-300)' }}>
              {error}
            </div>
          )}
          {info && (
            <div style={{ fontSize: 12, color: 'var(--color-neutral-300)' }}>
              {info}
            </div>
          )}

          <button
            type='submit'
            className='btn btn-primary btn-block'
            disabled={loading}
          >
            {loading
              ? '処理中…'
              : mode === 'login'
                ? 'ログイン'
                : 'サインアップ'}
          </button>
        </form>

        <button
          type='button'
          className='btn-ghost'
          style={{
            marginTop: 16,
            fontSize: 13,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
          }}
          onClick={toggleMode}
        >
          {mode === 'login'
            ? 'アカウントをお持ちでない方はこちら'
            : 'すでにアカウントをお持ちの方はこちら'}
        </button>
      </div>
    </div>
  );
}
