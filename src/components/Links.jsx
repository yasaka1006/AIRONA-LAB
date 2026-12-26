const Links = () => {
  const links = [
    {
      title: 'YouTube Guitar ch',
      description: 'ギターを弾く人気チャンネル',
      url: 'https://www.youtube.com/@AironA',
      image: '/thumbnail/youtube.webp',
      icon: 'youtube.svg',
    },
    {
      title: 'YouTube Game ch',
      description: '主にマイクラなチャンネル',
      url: 'https://www.youtube.com/@AironA_mc',
      image: '/thumbnail/anya.jpg',
      icon: 'youtube.svg',
    },
    {
      title: 'YouTube Life ch',
      description: '車中泊など他の趣味チャンネル',
      url: 'https://www.youtube.com/@AironA_wint',
      image: '/thumbnail/life.jpg',
      icon: 'youtube.svg',
    },
    {
      title: 'X',
      description: '飯やギターをのせる',
      url: 'https://x.com/airona_guitar',
      image: '/thumbnail/x.jpg',
      icon: 'x.svg',
    },
    {
      title: 'Instagram',
      description: '飯やギターをのせる',
      url: 'https://www.instagram.com/aironauau/',
      image: '/thumbnail/instagram.jpg',
      icon: 'instagram.svg',
    },
    {
      title: 'mymusic5',
      description: 'ギターChの楽譜を販売してます',
      url: 'https://www.mymusicfive.com/AironA',
      image: '/thumbnail/mymusic52.png',
    },
    {
      title: 'AIRONA-LAB',
      description: 'ポータルサイト兼、クイズゲームWebアプリ',
      url: 'https://airona-lab.com/',
      image: '/thumbnail/lab.png',
    },
  ];

  const videoData = [
    {
      id: 1,
      title: '【TAB譜】シルエット KANA-BOON ギター 弾いてみた',
      url: 'https://www.youtube.com/embed/Dc8bAgo4j70',
    },
    {
      id: 2,
      title: '【TAB譜】アイドル YOASOBI ギター 弾いてみた',
      url: 'https://www.youtube.com/embed/FrqWEu2NVlw',
    },
    {
      id: 3,
      title: '【TAB譜】KICK BACK 米津玄師 ギター 弾いてみた',
      url: 'https://www.youtube.com/embed/ov-6V7roDzg',
    },
  ];

  return (
    <main className="flex flex-col py-6 md:py-10">
      <header className="flex flex-col gap-4 border-b border-[#161513]/15 pb-7 md:flex-row md:items-end md:justify-between md:pb-8">
        <div>
          <p className="text-[12px] font-medium tracking-[0.28em] text-[#8a8478] md:text-[13px]">
            LINKS
          </p>
          <h1 className="mt-2 text-[32px] font-black leading-none tracking-[-0.04em] md:text-[48px]">
            AironA
          </h1>
        </div>
        <p className="max-w-sm text-[15px] leading-relaxed text-[#4d4942] md:text-right">
          チャンネル、SNS、楽譜の販売先
        </p>
      </header>

      <ul className="divide-y divide-[#161513]/12 border-b border-[#161513]/12 py-2">
        {links.map((link, index) => (
          <li key={link.url}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="grid grid-cols-[28px_56px_1fr_auto] items-center gap-3.5 py-4 hover:bg-[#161513]/[0.04] md:grid-cols-[32px_72px_1fr_auto] md:gap-5 md:py-5"
            >
              <span className="font-mono text-[12px] text-[#8a8478] md:text-[13px]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <img src={link.image} alt="" className="h-14 w-14 object-cover md:h-[72px] md:w-[72px]" />
              <div className="min-w-0">
                <p className="text-[16px] font-medium md:text-[18px]">{link.title}</p>
                <p className="mt-0.5 text-[13px] text-[#4d4942] md:text-[14px]">{link.description}</p>
              </div>
              <span className="flex items-center gap-1.5 text-[13px] text-[#4d4942]">
                {link.icon ? (
                  <img src={`/thumbnail/${link.icon}`} alt="" className="h-4 w-4" />
                ) : null}
                <img src="/thumbnail/external-link.svg" alt="" className="h-4 w-4" />
              </span>
            </a>
          </li>
        ))}
      </ul>

      <section className="py-10">
        <h2 className="mb-6 text-[13px] font-bold tracking-[0.18em]">VIDEOS</h2>
        <div className="grid gap-8 md:grid-cols-2">
          {videoData.map((video) => (
            <article key={video.id} className="min-w-0">
              <div className="relative aspect-video overflow-hidden bg-[#ddd8cc]">
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={video.url}
                  title={video.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
              <h3 className="mt-3 text-[14px] font-medium leading-snug md:text-[15px]">{video.title}</h3>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default Links;
