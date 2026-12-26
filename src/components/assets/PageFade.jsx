import { useLocation } from 'react-router-dom';

/** Fade page content in when the path changes. Header and footer stay still. */
export default function PageFade({ children }) {
  const { pathname } = useLocation();

  return (
    <div key={pathname} className="page-fade">
      {children}
    </div>
  );
}
