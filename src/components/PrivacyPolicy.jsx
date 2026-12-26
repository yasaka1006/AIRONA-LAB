import { useSiteLocale } from '../i18n/siteLocale';

const PrivacyPolicy = () => {
  const { t, path } = useSiteLocale();

  return (
    <main className="flex flex-col py-6 md:py-10">
      <header className="border-b border-[#161513]/15 pb-7 md:pb-8">
        <p className="text-[12px] font-medium tracking-[0.28em] text-[#8a8478] md:text-[13px]">
          POLICY
        </p>
        <h1 className="mt-2 text-[32px] font-black leading-none tracking-[-0.04em] md:text-[48px]">
          {t('pages.privacy.policyTitle')}
        </h1>
      </header>

      <div className="mx-auto w-full max-w-3xl space-y-12 py-10">
        <section>
          <h2 className="text-[20px] font-black tracking-tight md:text-[24px]">
            {t('pages.privacy.tabbeastTitle')}
          </h2>
          <p className="mt-4 text-[14px] leading-relaxed text-[#4d4942] md:text-[15px]">
            {t('pages.privacy.tabbeastBody')}
            <a href={path('/legal/terms')} className="mx-1 underline hover:text-[#161513]">
              {t('pages.privacy.termsLink')}
            </a>
            {t('pages.privacy.and')}
            <a href={path('/legal/tokushoho')} className="mx-1 underline hover:text-[#161513]">
              {t('pages.privacy.tokushohoLink')}
            </a>
            {t('pages.privacy.referSuffix')}
          </p>
        </section>

        <section className="border-t border-[#161513]/12 pt-10">
          <h2 className="text-[20px] font-black tracking-tight md:text-[24px]">
            {t('pages.privacy.affiliateTitle')}
          </h2>
          <p className="mt-4 text-[14px] leading-relaxed text-[#4d4942] md:text-[15px]">
            {t('pages.privacy.affiliateBody1')}
            <br />
            {t('pages.privacy.affiliateBody2')}
            <br />
            {t('pages.privacy.affiliateBody3')}
            <br />
            {t('pages.privacy.affiliateBody4Prefix')}
            <a
              href="https://myadcenter.google.com/home?sasb=true&ref=ad-settings"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[#161513]"
            >
              {t('pages.privacy.affiliateBody4Link')}
            </a>
            {t('pages.privacy.affiliateBody4Suffix')}
          </p>
        </section>

        <section className="border-t border-[#161513]/12 pt-10">
          <h2 className="text-[20px] font-black tracking-tight md:text-[24px]">
            {t('pages.privacy.disclaimerTitle')}
          </h2>
          <p className="mt-4 text-[14px] leading-relaxed text-[#4d4942] md:text-[15px]">
            {t('pages.privacy.disclaimerBody1')}
            <br />
            {t('pages.privacy.disclaimerBody2')}
            <br />
            {t('pages.privacy.disclaimerBody3')}
            <br />
            {t('pages.privacy.disclaimerBody4')}
            <br />
            {t('pages.privacy.disclaimerBody5')}
            <br />
            {t('pages.privacy.disclaimerBody6')}
          </p>
        </section>
      </div>
    </main>
  );
};

export default PrivacyPolicy;
