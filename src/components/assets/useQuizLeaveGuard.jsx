import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const GUARD_STATE = { quizLeaveGuard: true };

function currentPath() {
  return `${window.location.pathname}${window.location.search}${window.location.hash}`;
}

function clearGuardFlag() {
  if (window.history.state?.quizLeaveGuard) {
    window.history.replaceState({}, '', window.location.href);
  }
}

export function useQuizLeaveGuard(when) {
  const navigate = useNavigate();
  const location = useLocation();
  const [pending, setPending] = useState(null);

  useEffect(() => {
    if (!when) {
      clearGuardFlag();
      return undefined;
    }

    if (!window.history.state?.quizLeaveGuard) {
      window.history.pushState(GUARD_STATE, '', window.location.href);
    }

    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;

      const next = `${url.pathname}${url.search}${url.hash}`;
      if (next === currentPath()) return;

      event.preventDefault();
      event.stopPropagation();
      setPending(next);
    };

    const onPopState = () => {
      window.history.pushState(GUARD_STATE, '', window.location.href);
      setPending('back');
    };

    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPopState);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPopState);
    };
  }, [when, location.pathname, location.search, location.hash]);

  const stay = () => setPending(null);

  const leave = () => {
    const dest = pending;
    setPending(null);
    clearGuardFlag();
    if (dest === 'back') {
      window.history.go(-2);
      return;
    }
    if (dest) navigate(dest);
  };

  if (!when || !pending) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="mx-4 max-w-md rounded-2xl bg-[#f7f4ec] p-8 text-center shadow-2xl">
        <h2 className="mb-3 text-2xl font-bold text-[#161513]">他のページに移動しますか？</h2>
        <p className="mb-6 text-[14px] text-[#4d4942]">回答中の内容は失われます。</p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={leave}
            className="rounded-lg bg-[#161513] px-8 py-3 font-bold text-[#f7f4ec] hover:bg-[#2a2824]"
          >
            はい
          </button>
          <button
            type="button"
            onClick={stay}
            className="rounded-lg bg-[#8a8478] px-8 py-3 font-bold text-white hover:bg-[#6f6a60]"
          >
            いいえ
          </button>
        </div>
      </div>
    </div>
  );
}
