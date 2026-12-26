import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { PageChrome } from '../i18n/PageChrome';
import { useSiteLocale } from '../i18n/siteLocale';
import { authClient } from '../lib/authClient';
import { fetchMe } from '../lib/commerceApi';

const ChangeEmail = () => {
  const { t, path } = useSiteLocale();
  const [me, setMe] = useState(undefined);
  const [newEmail, setNewEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMe()
      .then((data) => setMe(data))
      .catch((err) => {
        setError(err.message);
        setMe(null);
      });
  }, []);

  const onSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const { error: authError } = await authClient.changeEmail({
        newEmail,
        callbackURL: path('/mypage'),
      });
      if (authError) {
        throw new Error(authError.message || 'Failed to change email');
      }
      setNotice(t('pages.changeEmail.sentNotice'));
      setNewEmail('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (me === undefined) {
    return (
      <main className="py-10">
        <p className="text-[#4d4942]">{t('common.loading')}</p>
      </main>
    );
  }

  if (me === null) {
    return <Navigate to={path('/mypage')} replace />;
  }

  return (
    <main className="flex flex-col py-6 md:py-10">
      <section className="mx-auto w-full max-w-xl border border-[#161513]/14 bg-[#f7f4ec] p-6 md:p-8">
        <PageChrome backTo="/mypage" backLabel={t('common.backToMypage')} />
        <p className="text-[12px] font-medium tracking-[0.28em] text-[#8a8478]">ACCOUNT</p>
        <h1 className="mt-2 text-[28px] font-black tracking-tight md:text-[32px]">
          {t('pages.changeEmail.title')}
        </h1>
        <p className="mt-2 text-[14px] text-[#4d4942]">
          {t('pages.changeEmail.current')}{' '}
          <span className="font-medium text-[#161513]">{me.email}</span>
        </p>

        {error ? (
          <p className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        {notice ? (
          <p className="mt-4 border border-[#161513]/12 bg-lab-bg px-3 py-2 text-sm text-[#161513]">
            {notice}
          </p>
        ) : null}

        <form onSubmit={onSubmit} className="mt-6 flex max-w-md flex-col gap-3">
          <label className="text-sm font-medium text-[#161513]">
            {t('pages.changeEmail.newLabel')}
            <input
              type="email"
              required
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
              className="mt-2 w-full border border-[#161513]/20 bg-[#f7f4ec] px-3 py-2 text-sm font-normal text-[#161513]"
              placeholder="new@example.com"
              autoComplete="email"
            />
          </label>
          <p className="text-xs leading-relaxed text-[#4d4942]">
            {t('pages.changeEmail.note')}
          </p>
          <button
            type="submit"
            disabled={busy}
            className="self-start border border-[#161513] bg-[#161513] px-5 py-2 text-sm text-[#f7f4ec] hover:bg-[#2a2824] disabled:opacity-60"
          >
            {busy ? t('common.sending') : t('pages.changeEmail.submit')}
          </button>
        </form>
      </section>
    </main>
  );
};

export default ChangeEmail;
