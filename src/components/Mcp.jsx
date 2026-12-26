import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const images = [
  { id: 1, src: '/minecraft-portfolio/ (1).png', title: '@2020 Champon Island', description: 'さばちゃんぽん' },
  { id: 2, src: '/minecraft-portfolio/ (2).png', title: '@2015 Quartz Castle', description: '某鯖4周年記念で作ったやつ' },
  { id: 3, src: '/minecraft-portfolio/ (3).png', title: '@2016 Lobby', description: 'ロビー浮島' },
  { id: 4, src: '/minecraft-portfolio/ (4).png', title: '@2015 Aquanoa', description: '水上都市' },
  { id: 5, src: '/minecraft-portfolio/ (5).png', title: '@2016 The Tower', description: 'なにかの塔' },
  { id: 6, src: '/minecraft-portfolio/ (6).png', title: '@2014 Farm Village', description: '農村' },
  { id: 7, src: '/minecraft-portfolio/ (7).png', title: '@2022 Rathalos', description: 'リオレウス Blender使用' },
  { id: 8, src: '/minecraft-portfolio/ (8).png', title: '@2022 Nergigante', description: 'ネルギガンテ Blender使用' },
  { id: 9, src: '/minecraft-portfolio/ (9).png', title: '@2021 Anya', description: 'Youtube アイコン用 Blender使用' },
  { id: 10, src: '/minecraft-portfolio/ (10).png', title: '@2016 First Island', description: 'RPGの最初の島的な' },
  { id: 11, src: '/minecraft-portfolio/ (11).png', title: '@2015 Aquanoa', description: '水上都市' },
  { id: 12, src: '/minecraft-portfolio/ (12).png', title: '@2013 FDD', description: '某鯖初めての共同拠点' },
  { id: 13, src: '/minecraft-portfolio/ (13).png', title: '@2013 MyHome', description: '某鯖個人拠点' },
  { id: 14, src: '/minecraft-portfolio/ (14).png', title: '@2012 MyCity', description: 'シングルクリエイティブワールド#2' },
  { id: 15, src: '/minecraft-portfolio/ (15).png', title: '@2012 MyTown', description: 'シングルクリエイティブワールド' },
  { id: 16, src: '/minecraft-portfolio/ (16).png', title: '@2012 Survival World', description: '始めて間もないシングルサバイバルワールド' },
  { id: 17, src: '/minecraft-portfolio/ (17).png', title: '@2013 Test World', description: '試作用フラットワールド' },
];

const galleryOrder = [0, 1, 2, 4, 5, 7, 8, 9, 11, 3, 6, 10, 12, 13, 14, 15, 16];

const Mcp = () => {
  const [selectedImage, setSelectedImage] = useState(null);

  const closeModal = () => setSelectedImage(null);

  useEffect(() => {
    if (!selectedImage) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedImage]);

  return (
    <>
      {selectedImage && createPortal(
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-[#161513]"
          onClick={closeModal}
        >
          <div className="group relative flex max-h-[calc(100dvh-8px)] max-w-[calc(100vw-8px)] cursor-pointer items-center justify-center">
            <img
              src={selectedImage.src}
              alt={`Minecraft Portfolio ${selectedImage.id}`}
              className="max-h-[calc(100dvh-8px)] max-w-[calc(100vw-8px)] object-contain"
            />
            <button
              type="button"
              onClick={closeModal}
              className="absolute top-2 right-2 p-2 text-white/80 opacity-0 transition-opacity hover:text-white group-hover:opacity-100 [@media(hover:none)]:opacity-100"
              aria-label="閉じる"
            >
              <svg className="h-6 w-6 drop-shadow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#161513]/80 to-transparent px-4 pb-4 pt-12 opacity-0 transition-opacity group-hover:opacity-100 [@media(hover:none)]:opacity-100">
              <h3 className="text-[18px] font-black tracking-tight text-white md:text-[22px]">{selectedImage.title}</h3>
              <p className="mt-1 text-[14px] text-white/85 md:text-[15px]">{selectedImage.description}</p>
            </div>
          </div>
        </div>,
        document.body,
      )}

      <main className="flex flex-col py-6 md:py-10">
        <header className="flex w-full flex-col gap-4 border-b border-[#161513]/15 px-6 pb-7 md:flex-row md:items-end md:justify-between md:px-10 md:pb-8">
          <div>
            <p className="text-[12px] font-medium tracking-[0.28em] text-[#8a8478] md:text-[13px]">
              ARCHIVE
            </p>
            <h1 className="mt-2 text-[32px] font-black leading-none tracking-[-0.04em] md:text-[48px]">
              Minecraft Portfolio
            </h1>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-[#4d4942] md:text-right">
            Since 2012
          </p>
        </header>

        <div className="masonry-container py-8">
          {galleryOrder.map((index) => {
            const image = images[index];
            return (
              <button
                key={image.id}
                type="button"
                className="masonry-item block w-full cursor-pointer overflow-hidden bg-[#ddd8cc] text-left"
                onClick={() => setSelectedImage(image)}
              >
                <img
                  src={image.src}
                  alt={`Minecraft Portfolio ${image.id}`}
                  className="h-auto w-full object-cover transition-transform duration-200 hover:scale-[1.02]"
                />
                <span className="block px-2 py-2 text-[12px] text-[#4d4942] md:text-[13px]">{image.title}</span>
              </button>
            );
          })}
        </div>
      </main>
    </>
  );
};

export default Mcp;
