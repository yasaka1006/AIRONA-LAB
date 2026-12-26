import { Link } from 'react-router-dom';

const gamesClass =
  'inline-flex shrink-0 items-center border border-[#161513]/25 bg-[#f7f4ec] px-3 py-1.5 text-[12px] font-bold tracking-wide text-[#161513] transition-colors hover:border-[#161513]/55 hover:bg-lab-bg md:px-4 md:py-2 md:text-[13px]';
const rankingClass =
  'inline-flex shrink-0 items-center bg-[#161513] px-3 py-1.5 text-[12px] font-bold tracking-wide text-[#f7f4ec] transition-colors hover:bg-[#2a2824] md:px-4 md:py-2 md:text-[13px]';

const QuizPageNav = ({ gameid, title, subtitle, titleClassName = '', heading: Heading = 'h2' }) => {
  return (
    <div className="mb-4 md:mb-5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-3 px-1 md:grid md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:gap-4 md:px-0">
        <Link to="/minigames" className={`${gamesClass} order-1`}>
          ほかのゲーム
        </Link>
        <Link to={`/ranking?gameid=${gameid}`} className={`${rankingClass} order-2 md:order-3`}>
          ランキングを見る
        </Link>
        <Heading className={`order-3 w-full text-center font-extrabold md:order-2 md:w-auto ${titleClassName}`}>
          {title}
        </Heading>
      </div>
      {subtitle ? <div className="mt-2 text-center">{subtitle}</div> : null}
    </div>
  );
};

export default QuizPageNav;
