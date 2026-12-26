import { Link } from 'react-router-dom';
import { useSiteLocale } from '../i18n/siteLocale';

function CoverIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 md:h-4 md:w-4" fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function GameIcon() {
  return (
    <svg viewBox="248 70 784 588" className="h-3.5 w-3.5 md:h-4 md:w-4" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M822.261 333.427C805.814 333.427 792.481 346.776 792.481 363.243 792.481 379.71 805.814 393.058 822.261 393.058 838.708 393.058 852.04 379.71 852.04 363.243 852.04 346.776 838.708 333.427 822.261 333.427ZM881.82 269.244C865.373 269.244 852.04 282.593 852.04 299.06 852.04 315.526 865.373 328.875 881.82 328.875 898.266 328.875 911.599 315.526 911.599 299.06 911.599 282.593 898.266 269.244 881.82 269.244ZM762.702 269.244C746.255 269.244 732.923 282.593 732.923 299.06 732.923 315.526 746.255 328.875 762.702 328.875 779.149 328.875 792.481 315.526 792.481 299.06 792.481 282.593 779.149 269.244 762.702 269.244ZM427.05 220.791 427.05 273.991 373.915 273.991 373.915 339.859 427.05 339.859 427.05 393.058 492.839 393.058 492.839 339.859 545.974 339.859 545.974 273.991 492.839 273.991 492.839 220.791 427.05 220.791ZM822.261 209.613C805.814 209.613 792.481 222.962 792.481 239.429 792.481 255.895 805.814 269.244 822.261 269.244 838.708 269.244 852.04 255.895 852.04 239.429 852.04 222.962 838.708 209.613 822.261 209.613ZM774.74 82.1694C804.804 83.4634 836.807 92.2114 863.07 109.811 898.089 133.277 930.626 165.025 955.718 224.104 980.81 283.183 1007.28 406.034 1013.62 464.285 1019.96 522.535 1002.87 548.486 993.769 573.608 984.67 598.73 971.159 604.528 959.026 615.019 946.894 625.509 937.795 631.859 920.975 636.552 904.155 641.245 877.685 645.938 858.107 643.178 838.53 640.417 820.056 631.583 803.512 619.988 786.967 608.393 777.041 596.522 758.842 573.608 740.644 550.694 715.276 503.486 694.32 482.505 678.603 466.769 661.49 455.071 646.82 450.205L640 448.969 633.18 450.205C618.51 455.071 601.397 466.769 585.68 482.505 564.724 503.486 539.356 550.694 521.158 573.608 502.959 596.522 493.033 608.393 476.488 619.988 459.944 631.583 441.47 640.417 421.893 643.178 402.315 645.938 375.845 641.245 359.025 636.552 342.205 631.859 333.106 625.509 320.974 615.019 308.841 604.528 295.33 598.73 286.231 573.608 277.132 548.486 260.036 522.535 266.378 464.285 272.72 406.034 299.191 283.183 324.282 224.104 349.374 165.025 381.911 133.277 416.93 109.811 443.193 92.2114 475.196 83.4636 505.26 82.1694 515.281 81.7379 525.087 82.1348 534.393 83.3081 562.311 86.8279 588.601 101.762 614.483 119.549L665.517 119.549C691.399 101.762 717.689 86.8279 745.607 83.3081 754.913 82.1348 764.719 81.7379 774.74 82.1694Z"
      />
    </svg>
  );
}

const games = [
  { to: '/world', src: '/thumbnail/world.png', title: '世界の197カ国全部言えるかな？' },
  { to: '/japan', src: '/thumbnail/japan.png', title: '日本の47都道府県全部言えるかな？' },
  { to: '/tokyo', src: '/thumbnail/tokyo.webp', title: '東京都の市区町村全部言えるかな？' },
  { to: '/monhan', src: '/thumbnail/monhan.png', title: 'モンハン歴代モンスター全部言えるかな？' },
  { to: '/element', src: '/thumbnail/element.png', title: '周期表の元素全部言えるかな？' },
];

const others = [
  { to: '/equipments', src: '/equipments/guitarStrat.webp', title: '使用機材リスト' },
  { to: '/mcp', src: '/minecraft-portfolio/ (2).png', title: 'マインクラフト' },
  { to: '/links', src: '/thumbnail/youtube.webp', title: 'リンク' },
];

const Home = () => {
  const { path } = useSiteLocale();

  return (
    <main className="flex flex-col py-6 md:py-10">
      <header className="flex flex-col gap-4 border-b border-[#161513]/15 pb-7 md:flex-row md:items-end md:justify-between md:pb-8">
        <div>
          <p className="text-[12px] font-medium tracking-[0.28em] text-[#8a8478] md:text-[13px]">
            PERSONAL PROJECT
          </p>
          <h1 className="mt-2 text-[36px] font-black leading-none tracking-[-0.045em] md:text-[56px] lg:text-[64px]">
            AIRONA-LAB
          </h1>
        </div>
        <p className="max-w-sm text-[15px] leading-relaxed text-[#4d4942] md:text-right md:text-[18px]">
          あいろな のホームページ
        </p>
      </header>

      <section className="grid gap-8 py-6 lg:grid-cols-[1.45fr_1fr] lg:items-start lg:gap-12 lg:py-8">
        <Link
          to={path('/tabbeast')}
          className="group flex min-h-0 flex-col border border-[#161513]/15 bg-[#f7f4ec] transition-colors hover:border-[#161513]/45"
        >
          <div className="flex items-center justify-between px-5 py-4 md:px-6 md:py-5">
            <div className="flex items-center gap-3.5">
              <img src="/tabbeast/appIcon.SVG" alt="" className="h-10 w-10 md:h-12 md:w-12" />
              <div>
                <p className="text-[11px] tracking-[0.22em] text-[#8a8478] md:text-[12px]">SOFTWARE</p>
                <h2 className="text-[22px] font-black tracking-tight md:text-[28px]">TABbeast</h2>
              </div>
            </div>
            <span className="text-[14px] tracking-wide text-[#4d4942] group-hover:text-[#161513] md:text-[15px]">
              見る →
            </span>
          </div>
          <p className="px-5 pb-4 text-[14px] text-[#4d4942] md:px-6 md:text-[16px]">
            弾いてみた動画のためのTAB制作ソフト
          </p>
          <div className="h-[180px] overflow-hidden border-t border-[#161513]/10 bg-[#ddd8cc] md:h-[240px] lg:h-[560px]">
            <img
              src="/tabbeast/soft.png"
              alt="TABbeast"
              className="h-full w-full object-cover object-top"
            />
          </div>
        </Link>

        <div className="flex flex-col gap-8">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="inline-flex items-center gap-1.5 text-[13px] font-extrabold tracking-[0.06em] md:text-[14px]">
                <GameIcon />
                GAME
              </h2>
              <Link to="/minigames" className="text-[13px] text-[#4d4942] hover:text-[#161513] md:text-[15px]">
                すべて
              </Link>
            </div>
            <ul className="divide-y divide-[#161513]/12 border-y border-[#161513]/12">
              {games.map((game, index) => (
                <li key={game.to}>
                  <Link
                    to={game.to}
                    className="grid grid-cols-[28px_48px_1fr] items-center gap-3.5 py-1.5 hover:bg-[#161513]/[0.04] md:grid-cols-[32px_56px_1fr] md:gap-4 md:py-2"
                  >
                    <span className="font-mono text-[12px] text-[#8a8478] md:text-[13px]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <img src={game.src} alt="" className="h-12 w-12 object-cover md:h-14 md:w-14" />
                    <span className="text-[15px] font-medium md:text-[17px]">{game.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="inline-flex items-center gap-1.5 text-[13px] font-extrabold tracking-[0.06em] md:text-[14px]">
                <CoverIcon />
                COVERS
              </h2>
              <Link to="/covers" className="text-[13px] text-[#4d4942] hover:text-[#161513] md:text-[15px]">
                一覧
              </Link>
            </div>
            <Link
              to="/covers"
              className="flex items-center gap-3.5 border-y border-[#161513]/12 py-2.5 hover:bg-[#161513]/[0.04] md:gap-4 md:py-3.5"
            >
              <img src="/thumbnail/youtube.webp" alt="" className="h-12 w-12 object-cover md:h-14 md:w-14" />
              <span className="min-w-0">
                <span className="block text-[15px] font-medium md:text-[17px]">弾いてみた曲一覧</span>
                <span className="mt-0.5 block text-[12px] text-[#4d4942] md:text-[13px]">
                  難易度やチューニング、アーティストから探せます
                </span>
              </span>
            </Link>
          </section>

          <section>
            <h2 className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-extrabold tracking-[0.06em] md:text-[14px]">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                <path d="M4.5 4.5h6.2v6.2H4.5V4.5Zm8.8 0H19.5v6.2h-6.2V4.5ZM4.5 13.3h6.2v6.2H4.5v-6.2Zm8.8 0H19.5v6.2h-6.2v-6.2Z" />
              </svg>
              OTHER
            </h2>
            <ul className="grid grid-cols-3 gap-3 md:gap-4">
              {others.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group flex h-full flex-col border border-[#161513]/18 bg-[#f7f4ec] transition-colors hover:border-[#161513]/50 hover:bg-lab-bg focus-visible:border-[#161513] focus-visible:outline-none"
                  >
                    <div className="aspect-[4/3] overflow-hidden border-b border-[#161513]/12 bg-[#ddd8cc]">
                      <img
                        src={item.src}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex min-h-[2.5rem] items-center px-2 py-2 md:min-h-[2.75rem] md:px-2.5 md:py-2.5">
                      <p className="text-[12px] font-medium leading-snug md:text-[14px]">{item.title}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>
    </main>
  );
};

export default Home;
