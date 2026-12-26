import { useState } from 'react';

function GearLinks({ item }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
      <a
        href={item.link}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 border border-[#161513]/20 bg-[#f7f4ec] px-3 py-1.5 text-sm font-medium text-[#161513] transition-colors hover:border-[#161513]"
      >
        <img src="/equipments/external-link.svg" alt="" className="h-4 w-4" />
        商品ページ{item.page || ""}
      </a>
      {item.link2 && (
        <a
          href={item.link2}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 border border-[#161513]/20 bg-[#f7f4ec] px-3 py-1.5 text-sm font-medium text-[#161513] transition-colors hover:border-[#161513]"
        >
          <img src="/equipments/external-link.svg" alt="" className="h-4 w-4" />
          代替品
        </a>
      )}
    </div>
  );
}

function GearDetail({ item }) {
  return (
    <>
      {item.category && (
        <p className="text-xs font-medium tracking-[0.16em] text-[#8a8478]">{item.category}</p>
      )}
      <h3 className="mt-1 text-lg font-black tracking-tight">{item.name}</h3>
      <p
        className="mt-3 text-sm leading-relaxed text-[#4d4942]"
        dangerouslySetInnerHTML={{ __html: item.description }}
      />
      <GearLinks item={item} />
    </>
  );
}

function GearGrid({ items }) {
  const [selected, setSelected] = useState(null);
  const active = selected == null ? null : items[selected];

  return (
    <div>
      <div className="hidden gap-4 lg:grid lg:grid-cols-3">
        {items.map((item, index) => (
          <article
            key={`${item.name}-${index}`}
            className="flex flex-col border border-[#161513]/14 bg-lab-bg"
          >
            <div className="bg-white">
              <img
                src={item.image}
                alt=""
                className="h-40 w-full object-contain p-3 md:h-44"
              />
            </div>
            <div className="flex flex-1 flex-col border-t border-[#161513]/12 px-4 py-4">
              <GearDetail item={item} />
            </div>
          </article>
        ))}
      </div>

      <div className="lg:hidden">
        <div className="grid grid-cols-3 gap-2">
          {items.map((item, index) => {
            const isSelected = selected === index;
            return (
              <button
                key={`${item.name}-${index}`}
                type="button"
                aria-pressed={isSelected}
                aria-label={item.name}
                onClick={() => setSelected(isSelected ? null : index)}
                className={`overflow-hidden border bg-white text-left transition ${
                  isSelected ? "border-[#161513]" : "border-[#161513]/14"
                }`}
              >
                <img
                  src={item.image}
                  alt=""
                  className="h-20 w-full bg-white object-contain p-1.5"
                />
                <p className="line-clamp-2 border-t border-[#161513]/12 bg-lab-bg px-1.5 py-1.5 text-[10px] font-medium leading-tight text-[#161513]">
                  {item.category || item.name}
                </p>
              </button>
            );
          })}
        </div>

        {active && (
          <div className="mt-3 border border-[#161513]/14 bg-lab-bg px-4 py-4">
            <GearDetail item={active} />
          </div>
        )}
      </div>
    </div>
  );
}

function SectionTitle({ en, ja }) {
  return (
    <div className="mb-8 border-b border-[#161513]/12 pb-4">
      <p className="text-[12px] font-medium tracking-[0.22em] text-[#8a8478]">{en}</p>
      <h2 className="mt-1 text-[24px] font-black tracking-tight md:text-[32px]">{ja}</h2>
    </div>
  );
}

const sectionClass = "relative scroll-mt-20 border border-[#161513]/14 bg-[#f7f4ec] px-4 py-8 md:px-8";

const Equipments = () => {

  const guitars = [
    {
      name: 'Fender American Performer Stratocaster HSS',
      image: '/equipments/guitarStrat.webp',
      description: 'Color: Satin Surf Green<br />2022年に購入<br />一番出演回数が多いメインギターです<br />とにかく見た目が好きで買いました<br />HSSピックアップと、艶無し塗装が気に入っています<br />今はあまり流通してないみたい<br />使用ジャンル: 全部',
      link: 'https://amzn.to/4puvWLP',
      link2: 'https://amzn.to/4sAbqfp'
    },
    {
      name: 'Fujigen NTL10MAH',
      image: '/equipments/guitarTele.webp',
      description: 'Neo Classic SERIES<br />Color: Off White Blonde<br />2017年に購入<br />自分の貯金で初めて買ったテレキャスです<br />現在は型番が変わっています<br />使用ジャンル: J-POP, ボカロなど',
      link: 'https://fujigen.shop/products/list.php?category_id=42',
      link2: 'https://amzn.to/49NpRFw'
    },
    {
      name: 'Gibson Lespaul Standard',
      image: '/equipments/guitarGibson.webp',
      description: 'Color: Unburst(淡色)<br />2023年に購入<br />ギタリストの王道<br />この絶妙な色味がいいんですよね<br />使用ジャンル: ロック, パンクなど',
      link: 'https://store.ishibashi.co.jp/search?q=Gibson+Les+Paul+Standard+Unburst',
    },
    {
      name: 'Gibson Lespaul Special',
      image: '/equipments/guitarGibSpe.webp',
      description: 'Color: TV Yellow<br />2026年に購入<br />昔から欲しくてやっと購入できました BUMPのイメージが強いですね<br />使用ジャンル: 洋楽など',
      link: 'https://www.digimart.net/search?keywordAnd=GIBSON+LES+PAUL+SPECIAL',
    },
    {
      name: 'Ibanez RG450DXB',
      image: '/equipments/guitarIbanez.webp',
      description: 'Color: White<br />2013年に購入<br />初心者の頃から使ってます<br />このギターのパワーコードの音がめちゃくちゃ好き<br />使用ジャンル: ロック, ゲーム曲など',
      link: 'https://store.ishibashi.co.jp/search?q=RG450DXB-WH+',
    },
    {
      name: 'Epiphone Lespaul Standard',
      image: '/equipments/guitarEpi.webp',
      description: 'Color: Trans Blue<br />2014年に購入<br />某弾いてみた投稿者に憧れてBUMP専用機として使用しています<br />ピックアップはSEYMOUR DUNCAN製に載せ替えています<br />使用ジャンル: BUMP',
      link: 'https://www.google.com/search?q=Epiphone+Lespaul+Standard+Trans+Blue&sca_esv=75d7ba9b8a0ac0c1&udm=28&biw=1920&bih=911&sxsrf=AE3TifNLiTC1qnHwG61rGLD1zx2TER0ZQA%3A1767574573309&ei=LQxbaYzUEtSi1e8P_rqp4Ac&ved=0ahUKEwjMnrm0mPORAxVUUfUHHX5dCnwQ4dUDCBE&oq=Epiphone+Lespaul+Standard+Trans+Blue&gs_lp=Ehlnd3Mtd2l6LW1vZGVsZXNzLXNob3BwaW5nIiRFcGlwaG9uZSBMZXNwYXVsIFN0YW5kYXJkIFRyYW5zIEJsdWUyBxAjGLQEGCdI9whQywFYywFwAXgBkAEAmAFYoAFYqgEBMbgBDMgBAPgBAZgCAqACXcICChAAGLADGNYEGEeYAwCIBgGQBgSSBwEyoAecArIHATG4B1vCBwMwLjLIBwOACAA&sclient=gws-wiz-modeless-shopping',
    },
    {
      name: 'YAMAHA STORIA I',
      image: '/equipments/guitarAco.webp',
      description: '2026年に購入<br />前のアコギのブリッジが折れたので買いました<br />使用ジャンル: J-POPなど',
      link: 'https://amzn.to/47S93vk',
    },
    {
      name: 'Bacchus WL4-AGED/RSM',
      image: '/equipments/bass.webp',
      description: 'Color: 3TS-AGED<br />2024年に購入<br />ベースよくわからないのでとりあえずBacchus製をチョイス<br />動画でたまに出演します<br />使用ジャンル: J-POPなど',
      link: 'https://www.deviser.co.jp/products/wl4-aged-rsm',
    },
  ]

  const effectors = [
    {
      category: 'アンプシミュレーター',
      name: 'Positive Grid BIAS FX 2',
      image: '/equipments/biasfx2.webp',
      description: 'ギタートーンはほぼ、このソフトで作っています<br />後継機(BIAS X)が出たみたいで、もう買えないみたいです。。。<br />いずれ後継機に移行したい',
      link: 'https://jp.positivegrid.com/pages/shop',
      page: '(公式サイト)'
    },
    {
      category: 'ミニアンプ',
      name: 'Positive Grid Spark GO',
      image: '/equipments/sparkgo.webp',
      description: 'サブアンプ<br />手軽に使えて便利です',
      link: 'https://amzn.to/4bitSTw',
      page: '(Amazon)'
    },
    {
      category: 'チューナーペダル',
      name: 'tc electronic POLYTUNE 3 NOIR',
      image: '/equipments/tuner.webp',
      description: '必須級<br />もうクリップチューナーには戻れません<br />精度がめちゃいいです',
      link: 'https://amzn.to/4q8jjqR',
      page: '(Amazon)'
    },
    {
      category: 'ワウペダル',
      name: 'Xotic Wah XW-1',
      image: '/equipments/xw1.webp',
      description: '使ってる有名人が多いので買いました',
      link: 'https://amzn.to/3Z12TV2',
      page: '(Amazon)'
    },
    {
      category: 'MIDIペダル',
      name: 'M-WAVE MIDIフットコントローラー',
      image: '/equipments/midi.webp',
      description: 'DAWの操作等に使っています<br />初期設定にクセあり',
      link: 'https://amzn.to/49o04m4',
      page: '(Amazon)'
    },
    {
      category: 'コンプレッサー',
      name: 'MXR M291 Dyna Comp Mini ',
      image: '/equipments/dynacomp.webp',
      description: 'BIAS FX2でよく使ってたので買いました<br />やはり実機は全然違うです',
      link: 'https://amzn.to/496BVRX',
      page: '(Amazon)'
    },
    {
      category: 'オーバードライブ',
      name: 'BOSS BD-2 Blues Driver',
      image: '/equipments/BD2.webp',
      description: '王道中の王道です',
      link: 'https://amzn.to/49FUmgw',
      page: '(Amazon)'
    },
    {
      category: 'ディストーション',
      name: 'Limetone Audio JACKAL',
      image: '/equipments/jackal.webp',
      description: '島村楽器限定カラーのオレンジ版を入手しました<br />白いバージョンもほしい',
      link: 'https://amzn.to/3LuLGQQ',
      page: '(Amazon)'
    },
    {
      category: 'パワーサプライ',
      name: 'VITAL AUDIO POWER CARRIER VA-08 Mk-II',
      image: '/equipments/supply.webp',
      description: '定番です',
      link: 'https://amzn.to/4solbxd',
      page: '(Amazon)'
    },
  ];

  const guitarGears = [
    {
      category: 'ピック',
      name: 'Jim Dunrop JazzⅢ ULTEX',
      image: '/equipments/pick.webp',
      description: 'このタイプならこいつで間違いないです！',
      link: 'https://amzn.to/4z8pRtn',
      page: '(Amazon)'
    },
    {
      category: '弦',
      name: 'Elixor エリクサー OPTIWEB Light .010-.046',
      image: '/equipments/string.webp',
      description: 'ズボラなのでこれで1年は持たせます(本当は3ヶ月に1回変えたい)',
      link: 'https://amzn.to/3WC1h6h',
      page: '(Amazon)'
    },
    {
      category: 'シールドケーブル',
      name: 'SOMMER CABLE The Spirit XXL Instrument',
      image: '/equipments/cable.webp',
      description: 'ドイツメーカーで径と音が太いです',
      link: 'https://www.soundhouse.co.jp/products/detail/item/291553/',
      page: '(サウンドハウス)'
    },
    {
      category: 'ストラップ',
      name: 'Ibanez(アイバニーズ) DCS50-BK',
      image: '/equipments/strap.webp',
      description: '素材いいし長さ調整しやすいのでオススメ',
      link: 'https://amzn.to/49IghCt',
      page: '(Amazon)'
    },
    {
      category: 'カポタスト',
      name: 'SHUBB エレキ/アコギ兼用 C-3 Nickel',
      image: '/equipments/capo.webp',
      description: 'シンプルでかっこいいし使いやすい！',
      link: 'https://amzn.to/49CI9ZT',
      page: '(Amazon)'
    },
    {
      category: '弦潤滑剤',
      name: 'MUSIC NOMAD STRING FUEL MN109',
      image: '/equipments/stringfuel.webp',
      description: '押し付けて使うタイプの潤滑剤<br />塗りやすいのでおすすめ',
      link: 'https://amzn.to/4qFALml',
      page: '(Amazon)'
    },
    {
      category: 'ギタースタンド',
      name: 'Leo Jaymz ギタースタンド 自動ロック式',
      image: '/equipments/stand.webp',
      description: '吊るして使うタイプのスタンド<br />自動ロック式なので安心',
      link: 'https://amzn.to/45x0AwD',
      page: '(Amazon)'
    },
  ];

  const deskGears = [
    {
      category: 'マウス',
      name: 'Razer Cobra Pro',
      image: '/equipments/mouse.webp',
      description: '左に2ボタン、ホイール手前に2ボタンあります<br />このボタン数の無線マウスあんまない',
      link: 'https://amzn.to/4q9C6SC',
      page: '(Amazon)'
    },
    {
      category: 'キーボード',
      name: 'ARCHISS Maestro2S JIS配列 静音赤軸 AS-KBM02/SRGBA',
      image: '/equipments/keyboard.webp',
      description: 'サイズ感が本当にちょうどいい。<br />テンキー付きで、フルサイズに比べてマウスを内側に持てるので姿勢が楽になります。',
      link: 'https://amzn.to/3NsYcRn',
      page: '(Amazon)'
    },
    {
      category: 'デスクチェア',
      name: 'FLEXISPOT HC4',
      image: '/equipments/chair.webp',
      description: '座面広くて気に入っています。ギター弾きやすいです',
      link: 'https://amzn.to/4zcoH0B',
      page: '(Amazon)'
    },
    {
      category: 'メインモニター',
      name: 'Acer VG272Xbmiipx 27型 IPS 240hz',
      image: '/equipments/monitor.webp',
      description: '144hzと240hzで迷いましたが、ブラウザとかでスクロールしたときヌルヌル感が違いすぎてこっちにしました',
      link: 'https://amzn.to/3LjJXxC',
      page: '(Amazon)'
    },
    {
      category: 'モニターライト',
      name: 'Quntis デスクライト ClassicPro',
      image: '/equipments/lightbar.webp',
      description: '今のデスク3年目にしてようやく買いましたが、バータイプに限らずライトは必須ですね。。。',
      link: 'https://amzn.to/44VHRuE',
      page: '(Amazon)'
    },
    {
      category: 'ヘッドフォン',
      name: 'beyerdynamic DT 700 PRO X',
      image: '/equipments/headphone.webp',
      description: '秋葉原のeイヤホンで試聴して買いました',
      link: 'https://amzn.to/49DKJil',
      page: '(Amazon)'
    },
    {
      category: 'モニタースピーカー',
      name: 'Edifier R1280DB',
      image: '/equipments/speaker.webp',
      description: 'カーテンレールにぶら下げてます。<br />ぶら下げて使うのはよくないのでやめましょう',
      link: 'https://amzn.to/3LvbcFB',
      page: '(Amazon)'
    },
    {
      category: 'マイク',
      name: 'Sennheiser e935',
      image: '/equipments/mic.webp',
      description: 'あんまないけど歌撮るとき用',
      link: 'https://amzn.to/3YqrEtL',
      page: '(Amazon)'
    },
    {
      category: 'オーディオインターフェイス',
      name: 'MOTU M4 4in 4out',
      image: '/equipments/audiointerface.webp',
      description: 'デザインが好き 3-4に外部音取り込んでます',
      link: 'https://amzn.to/4e1gBzw',
      page: '(Amazon)'
    },
    {
      category: 'オーディオミキサー',
      name: 'Behringer XENYX 502',
      image: '/equipments/mixer.webp',
      description: 'PC,Switch,Alexaの音をこれでミックスしてオーディオインターフェイスに送っています',
      link: 'https://amzn.to/4suNslS',
      page: '(Amazon)'
    },
    {
      category: 'スマートスピーカー',
      name: 'Echo Dot 第3世代 チャコール',
      image: '/equipments/alexa.webp',
      description: 'SwitchBotと連携用に使ってます。<br />最近こいつの耳が悪くなってる',
      link: 'https://amzn.to/49kO9W5',
      page: '(Amazon)'
    },
    {
      category: 'スマートリモコン',
      name: 'SwitchBot Hub Mini',
      image: '/equipments/switchbot.webp',
      description: '必須レベル 生活からリモコンがなくせます<br />外出先からエアコンを制御したり、PC起動ができるようになります',
      link: 'https://amzn.to/4eY4CCY',
      page: '(Amazon)'
    },
  ];

  const softs = [
    {
      category: 'TAB譜製作ソフト',
      name: 'TABbeast',
      image: '/equipments/tabbeast.webp',
      description: '私がつくったTAB制作ソフトです。操作感はTuxベースで、やりたかった操作全部つめました。',
      link: 'https://airona-lab.com/tabbeast',
    },
    {
      category: 'DAW',
      name: 'Cakewalk Sonar',
      image: '/equipments/cakewalk.webp',
      description: '無料です<br />以前のBandlab版を使ってました<br />セッティングがこれに慣れちゃって他に移行できない',
      link: 'https://www.cakewalk.com/sonar',
      page: '(公式サイト)'
    },
    {
      category: '動画編集ソフト',
      name: 'Wondershare Filmora',
      image: '/equipments/filmora.webp',
      description: '買い切り版を使ってます<br />そのへんのフリーソフトよりは使いやすい<br />サブスク入らないとAI機能がほぼ使えないので注意',
      link: 'https://filmora.wondershare.co.jp/ad/brand.html?fm_channel=cpc_google&gad_source=1&gad_campaignid=10254472540&gbraid=0AAAAADd-4IpIDgpdqZCceZ6tNTnq4Uutp&gclid=Cj0KCQiAvOjKBhC9ARIsAFvz5lhM-howNwwbuz0FdUtOmkLVrEMNaEZs8hURusS0y1EvDy5ByvSyv0YaAod0EALw_wcB',
      page: '(公式サイト)'
    },
    {
      category: 'アンプシミュレーター',
      name: 'Positive Grid BIAS FX 2',
      image: '/equipments/biasfx2.webp',
      description: 'ギタートーンはほぼ、このソフトで作っています<br />後継機(BIAS X)が出たみたいで、もう買えないみたいです。。。<br />いずれ後継機に移行したい',
      link: 'https://jp.positivegrid.com/pages/shop',
      page: '(公式サイト)'
    },
  ];

  const cameraGears = [
    {
      category: 'メインカメラ',
      name: 'SONY ミラーレス一眼カメラ ZV-E10',
      image: '/equipments/maincamera.webp',
      description: 'Sonyのエントリーモデルです<br />いずれはフルサイズに変えたい',
      link: 'https://amzn.to/4suJWIc',
      page: '(Amazon)'
    },
    {
      category: 'レンズ',
      name: 'SIGMA 18-50mm F2.8 DC DN Sony Eマウント APS-C',
      image: '/equipments/lens.webp',
      description: '特にこだわりはないけどこれ使ってます',
      link: 'https://amzn.to/49nqbcy',
      page: '(Amazon)'
    },
    {
      category: '三脚',
      name: 'K&F Concept 三脚 一眼レフ 4段 160cm 360度回転',
      image: '/equipments/tripod.webp',
      description: '三脚は安いの使うとすぐ壊れるので<br />こういうのがいいです',
      link: 'https://amzn.to/44S0GPl',
      page: '(Amazon)'
    },
    {
      category: 'アクションカメラ',
      name: 'Insta360 Ace Pro',
      image: '/equipments/actioncamera.webp',
      description: 'これでShortの主観動画を撮ってます<br />帽子マウントが必要です',
      link: ' https://amzn.to/49kO9W5',
      page: '(Amazon)'
    },
  ];

  return (
    <main id="top" className="flex flex-col py-6 md:py-10 scroll-mt-20">
      <header className="flex flex-col gap-4 border-b border-[#161513]/15 pb-7 md:flex-row md:items-end md:justify-between md:pb-8">
        <div>
          <p className="text-[12px] font-medium tracking-[0.28em] text-[#8a8478] md:text-[13px]">
            GEAR
          </p>
          <h1 className="mt-2 text-[32px] font-black leading-none tracking-[-0.04em] md:text-[48px]">
            使用機材リスト
          </h1>
        </div>
        <p className="max-w-sm text-[11px] leading-relaxed text-[#4d4942] md:text-right">
          ※本ページはAmazonアソシエイトを含む広告が含まれます
        </p>
      </header>

      <nav className="grid grid-cols-2 gap-x-6 gap-y-2 border-b border-[#161513]/12 py-6 text-[14px] md:grid-cols-4">
        <a href="#guitars" className="text-[#4d4942] hover:text-[#161513]">ギター本体</a>
        <a href="#guitarGears" className="text-[#4d4942] hover:text-[#161513]">ギター周辺機器</a>
        <a href="#effectors" className="text-[#4d4942] hover:text-[#161513]">アンプ・エフェクター</a>
        <a href="#deskAudioGears" className="text-[#4d4942] hover:text-[#161513]">デスク周辺機器</a>
        <a href="#pcSpecs" className="text-[#4d4942] hover:text-[#161513]">PCスペック</a>
        <a href="#softs" className="text-[#4d4942] hover:text-[#161513]">ソフトウェア</a>
        <a href="#cameraGears" className="text-[#4d4942] hover:text-[#161513]">カメラ周辺機器</a>
      </nav>

      <a
        href="https://www.youtube.com/@AironA"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 flex items-center gap-4 border border-[#161513]/14 bg-[#f7f4ec] p-4 hover:border-[#161513]/40 md:gap-6 md:p-5"
      >
        <img
          src="/thumbnail/youtube.webp"
          alt="AironA ギターチャンネル"
          className="h-16 w-16 object-cover md:h-20 md:w-20"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[18px] font-black tracking-tight md:text-[22px]">あいろな ギターCh</p>
          <p className="mt-1 text-[13px] text-[#4d4942] md:text-[14px]">このチャンネルの使用機材を掲載しています</p>
        </div>
        <img src="/thumbnail/external-link.svg" alt="" className="h-4 w-4 shrink-0" />
      </a>

      <div className="mt-8 space-y-8 pb-10">
        <section id="guitars" className={sectionClass}>
          <SectionTitle en="Guitars" ja="ギター本体" />

          <div className="space-y-10">
            {guitars.map((guitar, index) => (
              <article key={guitar.name}>
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:gap-8">
                  <div className="relative w-full overflow-hidden bg-[#161513] xl:w-[48%]">
                    <img
                      src={guitar.image}
                      alt={guitar.name}
                      className="aspect-[16/10] w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 bg-[#161513]/70 px-2 py-1 font-mono text-xs tracking-[0.18em] text-[#f7f4ec]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="w-full border-l border-[#161513]/20 px-4 xl:w-[52%] xl:py-2">
                    <h3 className="text-xl font-black tracking-tight sm:text-2xl">{guitar.name}</h3>
                    <p
                      className="mt-3 text-sm leading-relaxed text-[#4d4942] sm:text-base"
                      dangerouslySetInnerHTML={{ __html: guitar.description }}
                    />
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <a
                        href={guitar.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border border-[#161513]/20 px-3 py-1.5 text-sm font-medium hover:border-[#161513]"
                      >
                        <img src="/equipments/external-link.svg" alt="" className="h-4 w-4" />
                        商品ページ
                      </a>
                      {guitar.link2 && (
                        <a
                          href={guitar.link2}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 border border-[#161513]/20 px-3 py-1.5 text-sm font-medium hover:border-[#161513]"
                        >
                          <img src="/equipments/external-link.svg" alt="" className="h-4 w-4" />
                          代替品
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="guitarGears" className={sectionClass}>
          <SectionTitle en="Guitar Accessories" ja="ギター周辺機器" />
          <GearGrid items={guitarGears} />
        </section>

        <section id="effectors" className={sectionClass}>
          <SectionTitle en="Effectors" ja="アンプ・エフェクター" />
          <img src="/equipments/effector.jpg" alt="エフェクターボード" className="mx-auto mb-8 xl:w-[70%]" />
          <GearGrid items={effectors} />
        </section>

        <section id="deskAudioGears" className={sectionClass}>
          <SectionTitle en="Desk Gears" ja="デスク周辺機器" />
          <img src="/equipments/deskBanner.jpg" alt="デスク" className="mx-auto mb-8 xl:w-[70%]" />
          <GearGrid items={deskGears} />
        </section>

        <section id="pcSpecs" className={sectionClass}>
          <SectionTitle en="PC Specs" ja="PCスペック" />
          <img src="/equipments/PCBanner.jpg" alt="PC" className="mx-auto mb-6 xl:w-[50%]" />

          <div className="mx-auto xl:w-[55%]">
            <p className="mb-4 text-center text-[15px] font-medium">
              PC スペック <span className="text-[13px] text-[#8a8478]">(2019年自作)</span>
            </p>
            <dl className="divide-y divide-[#161513]/12 border-y border-[#161513]/12">
              {[
                ['CPU', 'AMD Ryzen 7 3700X'],
                ['GPU', 'NVIDIA GeForce RTX 2070'],
                ['MB', 'ASRock B450M Steel Legend'],
                ['RAM', 'Corsair 16GB DDR4'],
                ['Storage', 'SSD 2TB, HDD 8TB'],
                ['Case', 'Corsair Crystal 280X RGB'],
              ].map(([label, value]) => (
                <div key={label} className="grid grid-cols-[88px_1fr] gap-4 py-3 text-[14px] md:text-[15px]">
                  <dt className="font-medium text-[#8a8478]">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="softs" className={sectionClass}>
          <SectionTitle en="Softwares" ja="ソフトウェア" />
          <GearGrid items={softs} />
        </section>

        <section id="cameraGears" className={sectionClass}>
          <SectionTitle en="Camera Gears" ja="カメラ周辺機器" />
          <GearGrid items={cameraGears} />
        </section>
      </div>
    </main>
  );
};

export default Equipments;