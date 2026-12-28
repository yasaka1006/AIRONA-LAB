import React, { useState, useEffect, useRef, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import RankingAddButton from './RankingAddButton';
import QuizPageNav from './QuizPageNav';
import RecommendedGames from './RecommendedGames';
import { useSpaceStartRetry } from './useSpaceStartRetry';
import { useQuizLeaveGuard } from './useQuizLeaveGuard';

const svgModules = import.meta.glob('../minigames/maps/*.svg', { query: '?raw', import: 'default' });
const dataModules = import.meta.glob('../minigames/data/*.json');

const MAP_CREDITS = {
    world: '地図データ：Natural Earth を加工して作成',
};
const PREF_CREDIT = '地図データ：「国土数値情報（行政区域データ）」（国土交通省）を加工して作成';

const mapPanBounds = (wrapper, scale) => {
    const content = wrapper.querySelector('.react-transform-component');
    const contentWidth = content?.offsetWidth || wrapper.clientWidth;
    const contentHeight = content?.offsetHeight || wrapper.clientHeight;
    const axis = (wrapperSize, scaledSize) => {
        if (scaledSize <= wrapperSize + 0.5) {
            const centered = (wrapperSize - scaledSize) / 2;
            return { min: centered, max: centered };
        }
        return { min: wrapperSize - scaledSize, max: 0 };
    };
    const x = axis(wrapper.clientWidth, contentWidth * scale);
    const y = axis(wrapper.clientHeight, contentHeight * scale);
    return { minX: x.min, maxX: x.max, minY: y.min, maxY: y.max };
};

// フォントはサイズごとに字形を作り直すので、ズーム中の文字サイズは 2% 刻みにそろえて使い回す
const LABEL_FONT_STEP = Math.log(1.02);
const snapLabelFontSize = (size) => Math.exp(Math.round(Math.log(size) / LABEL_FONT_STEP) * LABEL_FONT_STEP);

const MapSvgHost = React.memo(({ svgMarkup }) => (
    <div className="map-svg-host h-full w-full [&>svg]:block [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
));

const MapAppGame = ({ allDistricts, svgMarkup, gameTitle, gameid, isWide }) => {
    const [isGameStarted, setIsGameStarted] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const [correctAnswers, setCorrectAnswers] = useState([]);
    const [time, setTime] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(false);
    const [showCongratulations, setShowCongratulations] = useState(false);
    const [showSurrenderModal, setShowSurrenderModal] = useState(false);
    const [isSurrendered, setIsSurrendered] = useState(false);
    const [tooltip, setTooltip] = useState({ show: false, district: null, isCorrect: false, x: 0, y: 0 });
    const [mapScale, setMapScale] = useState(1);
    const [isNarrow, setIsNarrow] = useState(() => window.matchMedia('(max-width: 767px)').matches);
    const maxMapScale = gameid === 'world' ? 12 : 5;
    const fillSquareFrame = isWide && isNarrow;

    // ref
    const intervalRef = useRef(null);
    const hideTimeoutRef = useRef(null);
    const containerRef = useRef(null);
    const inputRef = useRef(null);
    const transformRef = useRef(null);
    const mapScaleTimerRef = useRef(null);
    const panInertiaRef = useRef(null);
    const hintDistrictRef = useRef(null);
    const hintHighlightTimerRef = useRef(null);

    const scheduleMapScale = (scale) => {
        if (mapScaleTimerRef.current) clearTimeout(mapScaleTimerRef.current);
        mapScaleTimerRef.current = setTimeout(() => {
            setMapScale((prev) => (Math.abs(prev - scale) < 0.01 ? prev : scale));
        }, 90);
    };

    // 音声ファイルの参照
    const correctSoundRef = useRef(new Audio('/audio/correct.mp3'));
    const wrongSoundRef = useRef(new Audio('/audio/wrong.mp3'));
    const startOrClearSoundRef = useRef(new Audio('/audio/start_or_clear.mp3'));

    // 音声再生の共通関数
    const playSound = (soundRef) => {
        soundRef.current.currentTime = 0;
        soundRef.current.play().catch(err => console.log('Audio play failed:', err));
    };

    useEffect(() => {
        const media = window.matchMedia('(max-width: 767px)');
        const update = () => setIsNarrow(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);

    // タイマーの処理
    useEffect(() => {
        if (isTimerRunning) {
            intervalRef.current = setInterval(() => {
                setTime((prev) => prev + 1);
            }, 1000);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isTimerRunning]);

    // 全問正解チェック
    useEffect(() => {
        if (isGameStarted && correctAnswers.length === allDistricts.length) {
            setIsTimerRunning(false);

            // クリア時の音声を再生
            playSound(startOrClearSoundRef);

            // Confettiを発射
            const duration = 3000;
            const animationEnd = Date.now() + duration;
            const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

            function randomInRange(min, max) {
                return Math.random() * (max - min) + min;
            }

            const interval = setInterval(function () {
                const timeLeft = animationEnd - Date.now();

                if (timeLeft <= 0) {
                    return clearInterval(interval);
                }

                const particleCount = 50 * (timeLeft / duration);

                // 複数の位置からconfettiを発射
                confetti({
                    ...defaults,
                    particleCount,
                    origin: { x: randomInRange(0, 0.3), y: Math.random() - 0.2 }
                });
                confetti({
                    ...defaults,
                    particleCount,
                    origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
                });
            }, 250);

            // お祝いメッセージを表示（閉じるボタンで閉じるまで表示）
            setShowCongratulations(true);
        }
    }, [correctAnswers.length, isGameStarted, allDistricts.length]);

    // 主な名前のリスト（地図表示用）
    const districtIds = allDistricts.map(district => district.id);

    // 時間のフォーマット
    const formatTime = (seconds) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    // デバッグ用：全問正解にする
    const handleDebugComplete = (trimmedValue) => {
        if (trimmedValue === 'allcomplete') {
            setCorrectAnswers(districtIds);
            setInputValue('');
            return true;
        }
        return false;
    };

    // クリア状態を判定
    const isCleared = isGameStarted && correctAnswers.length === allDistricts.length;

    // 降参状態またはクリア状態のときは再挑戦ボタンを表示
    const showRetryButton = isCleared || isSurrendered;

    // プレイ中だけ画面遷移の警告（beforeunload）を出す
    const isPlaying = isGameStarted && !isCleared && !isSurrendered;
    useEffect(() => {
        if (!isPlaying) return;
        inputRef.current?.focus();
    }, [isPlaying]);
    useEffect(() => {
        if (!isPlaying) return;

        const handleBeforeUnload = (e) => {
            e.preventDefault();
            e.returnValue = '';
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isPlaying]);
    const leaveGuardModal = useQuizLeaveGuard(isPlaying);

    // Twitter共有URL（シンプルなaタグ用・クリア時と降参時で文言を切り替え）
    const twitterShareUrl = useMemo(() => {
        const url = typeof window !== 'undefined' ? window.location.href : '';
        const text = isCleared
            ? `${gameTitle}を見事クリア！\nクリア時間: ${formatTime(time)}\n正解数: ${correctAnswers.length}/${allDistricts.length}\n\n#AIRONALAB`
            : `${gameTitle}に挑戦しました！\n経過時間: ${formatTime(time)}\n正解数: ${correctAnswers.length}/${allDistricts.length}\n\n#AIRONALAB`;
        return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    }, [gameTitle, time, isCleared, correctAnswers.length, allDistricts.length]);

    // 開始ボタンのハンドラー
    const handleStart = () => {
        setIsGameStarted(true);
        setIsTimerRunning(true);
        setCorrectAnswers([]);
        setTime(0);
        setInputValue('');
        setShowCongratulations(false);
        setIsSurrendered(false);
        hintDistrictRef.current = null;
        clearHintHighlight();

        // 開始時の音声を再生
        playSound(startOrClearSoundRef);
    };

    useSpaceStartRetry(!isGameStarted || showRetryButton, handleStart);

    const clearHintHighlight = () => {
        if (hintHighlightTimerRef.current) {
            clearTimeout(hintHighlightTimerRef.current);
            hintHighlightTimerRef.current = null;
        }
        const svgElement = containerRef.current?.querySelector('svg');
        svgElement?.querySelectorAll('[data-hint-highlight="1"]').forEach((path) => {
            const stroke = path.dataset.hintStroke;
            const strokeWidth = path.dataset.hintStrokeWidth;
            if (stroke) path.setAttribute('stroke', stroke);
            else path.removeAttribute('stroke');
            if (strokeWidth) path.setAttribute('stroke-width', strokeWidth);
            else path.removeAttribute('stroke-width');
            path.style.filter = '';
            delete path.dataset.hintHighlight;
            delete path.dataset.hintStroke;
            delete path.dataset.hintStrokeWidth;
        });
    };

    const labelAnchor = (textElement) => {
        if (!textElement) return null;
        const labelX = Number(textElement.getAttribute('x'));
        const labelY = Number(textElement.getAttribute('y'));
        if (Number.isFinite(labelX) && Number.isFinite(labelY)) return { x: labelX, y: labelY };
        const transform = textElement.getAttribute('transform') || '';
        const match = transform.match(/translate\(\s*([-\d.]+)(?:\s*,\s*|\s+)([-\d.]+)\s*\)/);
        if (match) return { x: Number(match[1]), y: Number(match[2]) };
        try {
            const box = textElement.getBBox();
            if (box.width || box.height) return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
        } catch {
            return null;
        }
        return null;
    };

    const districtParts = (districtId) => {
        const svgElement = containerRef.current?.querySelector('svg');
        if (!svgElement) return null;
        const textElement = Array.from(svgElement.querySelectorAll('#quiz-labels text, #group text'))
            .find((text) => text.textContent.trim() === districtId);
        const districtKey = textElement?.dataset.districtKey;
        const group = districtKey
            ? svgElement.querySelector(`#${CSS.escape(districtKey)}`)
            : textElement?.closest('g');
        const marker = districtKey
            ? svgElement.querySelector(`#quiz-markers path[data-district-key="${CSS.escape(districtKey)}"]`)
            : null;
        const paths = [...(group ? group.querySelectorAll('path') : []), marker].filter(Boolean);
        if (!paths.length) return null;
        return { svgElement, paths, marker, label: labelAnchor(textElement) };
    };

    const applyHintHighlight = (districtId) => {
        const parts = districtParts(districtId);
        if (!parts) return;
        parts.paths.forEach((path) => {
            if (path.dataset.hintHighlight !== '1') {
                path.dataset.hintStroke = path.getAttribute('stroke') || '';
                path.dataset.hintStrokeWidth = path.getAttribute('stroke-width') || '';
            }
            path.dataset.hintHighlight = '1';
            path.setAttribute('stroke', '#f59e0b');
            path.setAttribute('stroke-width', String(Math.max(1.6, Number(path.dataset.hintStrokeWidth || 1) * 2.2)));
            path.style.filter = '';
        });
    };

    const focusBoxForPaths = (paths) => {
        const boxes = paths.map((path) => {
            try {
                const box = path.getBBox();
                return box.width > 0 || box.height > 0 ? box : null;
            } catch {
                return null;
            }
        }).filter(Boolean);
        if (!boxes.length) return null;

        const union = boxes.reduce((acc, box) => ({
            x: Math.min(acc.x, box.x),
            y: Math.min(acc.y, box.y),
            width: Math.max(acc.x + acc.width, box.x + box.width) - Math.min(acc.x, box.x),
            height: Math.max(acc.y + acc.height, box.y + box.height) - Math.min(acc.y, box.y),
        }));
        const largest = boxes.reduce((best, box) => (
            box.width * box.height > best.width * best.height ? box : best
        ));
        const unionArea = Math.max(union.width, 0.01) * Math.max(union.height, 0.01);
        const largestArea = Math.max(largest.width, 0.01) * Math.max(largest.height, 0.01);
        if (unionArea > largestArea * 6 && (union.width > largest.width * 2.4 || union.height > largest.height * 2.4)) {
            return largest;
        }
        return union;
    };

    const focusUnansweredDistrict = () => {
        if (!isGameStarted || isCleared) return;
        const unanswered = allDistricts
            .map((district) => district.id)
            .filter((id) => !correctAnswers.includes(id));
        if (!unanswered.length) return;

        const api = transformRef.current;
        const wrapper = containerRef.current?.querySelector('.react-transform-wrapper');
        if (!api?.setTransform || !api.instance || !wrapper) return;

        const located = unanswered.map((id) => {
            const parts = districtParts(id);
            const box = parts ? (parts.marker ? focusBoxForPaths([parts.marker]) : focusBoxForPaths(parts.paths)) : null;
            if (!box) return null;
            const svgWidth = parts.svgElement.viewBox?.baseVal?.width || 1280;
            const svgHeight = parts.svgElement.viewBox?.baseVal?.height || 720;
            const oversized = !parts.marker && (box.width > svgWidth * 0.42 || box.height > svgHeight * 0.42);
            const anchor = parts.marker || !oversized
                ? { x: box.x + box.width / 2, y: box.y + box.height / 2 }
                : (parts.label || { x: box.x + box.width / 2, y: box.y + box.height / 2 });
            return { id, box, cx: anchor.x, cy: anchor.y };
        }).filter(Boolean).sort((a, b) => a.cx - b.cx || a.cy - b.cy);
        if (!located.length) return;

        const { scale, positionX, positionY } = api.instance.transformState;
        const wrapperRect = wrapper.getBoundingClientRect();
        const viewCenter = {
            x: (wrapperRect.width / 2 - positionX) / scale,
            y: (wrapperRect.height / 2 - positionY) / scale,
        };
        const currentId = hintDistrictRef.current;
        const currentIndex = located.findIndex((item) => item.id === currentId);
        let target = null;
        if (currentIndex >= 0) {
            target = located[(currentIndex + 1) % located.length];
        } else {
            const svgElement = containerRef.current.querySelector('svg');
            const ctm = svgElement?.getScreenCTM();
            target = located.reduce((best, item) => {
                if (!ctm || !svgElement) return best || item;
                const point = svgElement.createSVGPoint();
                point.x = item.cx;
                point.y = item.cy;
                const screen = point.matrixTransform(ctm);
                const contentX = (screen.x - wrapperRect.left - positionX) / scale;
                const contentY = (screen.y - wrapperRect.top - positionY) / scale;
                const distance = Math.hypot(contentX - viewCenter.x, contentY - viewCenter.y);
                if (!best || distance < best.distance) return { ...item, distance };
                return best;
            }, null);
        }
        if (!target) return;

        const parts = districtParts(target.id);
        const svgElement = parts?.svgElement;
        const ctm = svgElement?.getScreenCTM();
        if (!parts || !ctm) return;
        const focusBox = parts.marker ? focusBoxForPaths([parts.marker]) : focusBoxForPaths(parts.paths);
        if (!focusBox) return;
        const svgWidth = svgElement.viewBox?.baseVal?.width || 1280;
        const svgHeight = svgElement.viewBox?.baseVal?.height || 720;
        const oversized = !parts.marker && (focusBox.width > svgWidth * 0.42 || focusBox.height > svgHeight * 0.42);
        const anchor = parts.marker || !oversized
            ? { x: focusBox.x + focusBox.width / 2, y: focusBox.y + focusBox.height / 2 }
            : (parts.label || { x: focusBox.x + focusBox.width / 2, y: focusBox.y + focusBox.height / 2 });
        target = { ...target, box: focusBox, cx: anchor.x, cy: anchor.y, oversized };

        const toContent = (svgX, svgY) => {
            const point = svgElement.createSVGPoint();
            point.x = svgX;
            point.y = svgY;
            const screen = point.matrixTransform(ctm);
            return {
                x: (screen.x - wrapperRect.left - positionX) / scale,
                y: (screen.y - wrapperRect.top - positionY) / scale,
            };
        };
        const topLeft = toContent(target.box.x, target.box.y);
        const bottomRight = toContent(target.box.x + target.box.width, target.box.y + target.box.height);
        const contentWidth = Math.max(1, Math.abs(bottomRight.x - topLeft.x));
        const contentHeight = Math.max(1, Math.abs(bottomRight.y - topLeft.y));
        const fitScale = Math.min(
            (wrapper.clientWidth * 0.58) / contentWidth,
            (wrapper.clientHeight * 0.58) / contentHeight,
        );
        const readableScale = (gameid === 'world' ? 28 : 42) / Math.max(contentWidth, contentHeight);
        const contextScale = gameid === 'world' ? 7.2 : 3.4;
        const fittedScale = Math.min(maxMapScale, Math.max(1, fitScale, readableScale));
        const nextScale = target.oversized
            ? (gameid === 'world' ? 3.4 : 2.4)
            : (readableScale > contextScale
                ? Math.min(maxMapScale, readableScale)
                : Math.min(fittedScale, contextScale));
        const center = toContent(target.cx, target.cy);
        const nextX = wrapper.clientWidth / 2 - center.x * nextScale;
        const nextY = wrapper.clientHeight / 2 - center.y * nextScale;

        if (panInertiaRef.current) {
            cancelAnimationFrame(panInertiaRef.current);
            panInertiaRef.current = null;
        }
        clearHintHighlight();
        api.setTransform(nextX, nextY, nextScale, 280);
        hintDistrictRef.current = target.id;
        applyHintHighlight(target.id);
        hintHighlightTimerRef.current = setTimeout(() => {
            clearHintHighlight();
        }, 6000);
    };

    // 降参ボタンのハンドラー
    const handleSurrender = () => {
        if (isGameStarted && !isCleared && !isSurrendered) {
            setShowSurrenderModal(true);
        }
    };

    // 降参を確定するハンドラー
    const handleConfirmSurrender = () => {
        setIsTimerRunning(false);
        setIsSurrendered(true);
        setShowSurrenderModal(false);
    };

    // 降参をキャンセルするハンドラー
    const handleCancelSurrender = () => {
        setShowSurrenderModal(false);
    };

    const visibleDistrictRatio = (paths, viewRect) => {
        const isOnScreen = (x, y) => x >= viewRect.left && x <= viewRect.right && y >= viewRect.top && y <= viewRect.bottom;
        const steps = 10;
        let total = 0;
        let visible = 0;
        paths.forEach((path) => {
            let box;
            try {
                box = path.getBBox();
            } catch {
                return;
            }
            const ctm = path.getScreenCTM();
            if (!ctm || !(box.width > 0 && box.height > 0)) return;
            const cellArea = (box.width * box.height) / (steps * steps);
            const point = path.ownerSVGElement.createSVGPoint();
            for (let ix = 0; ix < steps; ix++) {
                for (let iy = 0; iy < steps; iy++) {
                    point.x = box.x + (box.width * (ix + 0.5)) / steps;
                    point.y = box.y + (box.height * (iy + 0.5)) / steps;
                    if (!path.isPointInFill(point)) continue;
                    total += cellArea;
                    const screen = point.matrixTransform(ctm);
                    if (isOnScreen(screen.x, screen.y)) visible += cellArea;
                }
            }
        });
        if (total > 0) return visible / total;

        let boxArea = 0;
        let boxVisible = 0;
        paths.forEach((path) => {
            const rect = path.getBoundingClientRect();
            const width = Math.min(rect.right, viewRect.right) - Math.max(rect.left, viewRect.left);
            const height = Math.min(rect.bottom, viewRect.bottom) - Math.max(rect.top, viewRect.top);
            boxArea += rect.width * rect.height;
            if (width > 0 && height > 0) boxVisible += width * height;
        });
        return boxArea > 0 ? boxVisible / boxArea : 0;
    };

    const panToDistrict = (districtId) => {
        const api = transformRef.current;
        const wrapper = containerRef.current?.querySelector('.react-transform-wrapper');
        if (!api?.setTransform || !api.instance || !wrapper) return;

        const { scale, positionX, positionY } = api.instance.transformState;
        if (scale <= 1.01) return;

        const parts = districtParts(districtId);
        const svgElement = parts?.svgElement;
        const ctm = svgElement?.getScreenCTM();
        if (!parts || !ctm) return;

        const focusBox = parts.marker ? focusBoxForPaths([parts.marker]) : focusBoxForPaths(parts.paths);
        if (!focusBox) return;
        const svgWidth = svgElement.viewBox?.baseVal?.width || 1280;
        const svgHeight = svgElement.viewBox?.baseVal?.height || 720;
        const oversized = !parts.marker && (focusBox.width > svgWidth * 0.42 || focusBox.height > svgHeight * 0.42);
        const anchor = parts.marker || !oversized
            ? { x: focusBox.x + focusBox.width / 2, y: focusBox.y + focusBox.height / 2 }
            : (parts.label || { x: focusBox.x + focusBox.width / 2, y: focusBox.y + focusBox.height / 2 });

        const wrapperRect = wrapper.getBoundingClientRect();
        if (visibleDistrictRatio(parts.paths, wrapperRect) >= 0.1) return;

        const point = svgElement.createSVGPoint();
        point.x = anchor.x;
        point.y = anchor.y;
        const screen = point.matrixTransform(ctm);
        const contentX = (screen.x - wrapperRect.left - positionX) / scale;
        const contentY = (screen.y - wrapperRect.top - positionY) / scale;
        const bounds = mapPanBounds(wrapper, scale);
        const nextX = Math.min(bounds.maxX, Math.max(bounds.minX, wrapper.clientWidth / 2 - contentX * scale));
        const nextY = Math.min(bounds.maxY, Math.max(bounds.minY, wrapper.clientHeight / 2 - contentY * scale));

        if (panInertiaRef.current) {
            cancelAnimationFrame(panInertiaRef.current);
            panInertiaRef.current = null;
        }
        api.setTransform(nextX, nextY, scale, 280);
    };

    // 正解判定
    const checkAnswer = (answer) => {
        // 入力値が地域名と一致するかチェック（複数の名前に対応）
        const matchedDistrict = allDistricts.find(
            (district) => district.names.includes(answer)
        );

        if (matchedDistrict) {
            // 既に正解済みの場合は無視（idで判定）
            if (correctAnswers.includes(matchedDistrict.id)) {
                // 入力済みの地域を再回答したときは音声を再生し、文字は消さない
                playSound(wrongSoundRef);
                return;
            }
            // 主な名前（id）を正解リストに追加
            setCorrectAnswers((prev) => [...prev, matchedDistrict.id]);
            setInputValue('');

            // 正解時の音声を再生
            playSound(correctSoundRef);
            panToDistrict(matchedDistrict.id);
        } else {
            // 何にも該当しないときは音声を再生
            playSound(wrongSoundRef);
        }
    };

    // 回答処理の共通関数
    const processAnswer = (trimmedValue) => {
        if (handleDebugComplete(trimmedValue)) return;
        checkAnswer(trimmedValue);
    };

    // 回答ボタンのハンドラー
    const handleAnswer = () => {
        if (inputValue.trim()) {
            processAnswer(inputValue.trim());
        }
    };

    // 入力確定時の処理
    const handleInputKeyPress = (e) => {
        if (e.key === 'Enter' && inputValue.trim()) {
            processAnswer(inputValue.trim());
        }
    };

    // ひらがな名を取得（names配列から漢字以外を取得）
    const getHiraganaName = (district) => {
        if (!district || !district.names) return '';
        return district.names.find(name => name !== district.id) || '';
    };

    // 未正解の場合の表示用テキストを生成
    const getMaskedText = (text, isCorrect) => {
        if (isCorrect || !text) return text || '';
        return '？？？';
    };

    // ツールチップの位置を計算
    const tooltipPosition = useMemo(() => {
        if (!tooltip.show || !containerRef.current) return null;

        const containerRect = containerRef.current.getBoundingClientRect();
        const x = tooltip.x - containerRect.left;
        const y = tooltip.y - containerRect.top;

        // ツールチップのサイズを考慮して位置を調整（上に表示）
        const tooltipWidth = 150; // 推定幅
        const tooltipHeight = 60; // 推定高さ
        let tooltipX = x + 10;
        let tooltipY = y - tooltipHeight - 10;

        // 右端を超える場合は左に表示
        if (tooltipX + tooltipWidth > containerRect.width) {
            tooltipX = x - tooltipWidth - 10;
        }

        // 上端を超える場合は下に表示
        if (tooltipY < 0) {
            tooltipY = y + 10;
        }

        return { x: tooltipX, y: tooltipY };
    }, [tooltip.show, tooltip.x, tooltip.y]);

    useEffect(() => () => {
        if (mapScaleTimerRef.current) clearTimeout(mapScaleTimerRef.current);
        if (hintHighlightTimerRef.current) clearTimeout(hintHighlightTimerRef.current);
    }, []);

    useEffect(() => {
        const root = containerRef.current;
        const wrapper = root?.querySelector('.react-transform-wrapper');
        if (!wrapper) return undefined;

        const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

        const handleWheelZoom = (event) => {
            const api = transformRef.current;
            if (!api?.instance) return;
            event.preventDefault();

            let delta = event.deltaY;
            if (event.deltaMode === 1) delta *= 16;
            if (event.deltaMode === 2) delta *= wrapper.clientHeight;

            const { scale, positionX, positionY } = api.instance.transformState;
            const speed = event.ctrlKey ? 0.01 : 0.0022;
            const nextScale = clamp(scale * Math.exp(-delta * speed), 1, maxMapScale);
            if (Math.abs(nextScale - scale) < 0.0001) return;

            const rect = wrapper.getBoundingClientRect();
            const mouseX = event.clientX - rect.left;
            const mouseY = event.clientY - rect.top;
            const contentX = (mouseX - positionX) / scale;
            const contentY = (mouseY - positionY) / scale;
            let nextX = mouseX - contentX * nextScale;
            let nextY = mouseY - contentY * nextScale;
            const bounds = mapPanBounds(wrapper, nextScale);
            nextX = clamp(nextX, bounds.minX, bounds.maxX);
            nextY = clamp(nextY, bounds.minY, bounds.maxY);

            api.setTransform(nextX, nextY, nextScale, 0);
        };

        wrapper.addEventListener('wheel', handleWheelZoom, { passive: false });
        return () => wrapper.removeEventListener('wheel', handleWheelZoom);
    }, [maxMapScale, fillSquareFrame]);

    useEffect(() => {
        const root = containerRef.current;
        const wrapper = root?.querySelector('.react-transform-wrapper');
        if (!wrapper) return undefined;

        const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
        let dragging = false;
        let samples = [];

        const stopInertia = () => {
            if (panInertiaRef.current) {
                cancelAnimationFrame(panInertiaRef.current);
                panInertiaRef.current = null;
            }
        };

        const clampPosition = (x, y, scale) => {
            const bounds = mapPanBounds(wrapper, scale);
            return {
                x: clamp(x, bounds.minX, bounds.maxX),
                y: clamp(y, bounds.minY, bounds.maxY),
            };
        };

        const settleBounds = () => {
            const api = transformRef.current;
            if (!api?.setTransform || !api.instance) return;
            const { scale, positionX, positionY } = api.instance.transformState;
            const next = clampPosition(positionX, positionY, scale);
            if (Math.abs(next.x - positionX) < 0.5 && Math.abs(next.y - positionY) < 0.5) return;
            api.setTransform(next.x, next.y, scale, 0);
        };

        const startInertia = () => {
            const api = transformRef.current;
            if (!api?.setTransform || !api.instance) return;
            settleBounds();
            const { scale, positionX, positionY } = api.instance.transformState;
            if (samples.length < 2 || scale <= 1.01) return;

            const newest = samples[samples.length - 1];
            const oldest = samples.find((sample) => newest.t - sample.t <= 90) || samples[0];
            const dt = Math.max(16, newest.t - oldest.t);
            const vx = (newest.x - oldest.x) / dt;
            const vy = (newest.y - oldest.y) / dt;
            if (Math.hypot(vx, vy) < 0.18) return;

            let dx = vx * 78;
            let dy = vy * 78;
            const distance = Math.hypot(dx, dy);
            const maxDistance = 58;
            if (distance > maxDistance) {
                dx *= maxDistance / distance;
                dy *= maxDistance / distance;
            }
            if (Math.hypot(dx, dy) < 4) return;

            const startX = positionX;
            const startY = positionY;
            const started = performance.now();
            const duration = 130;
            const tick = (now) => {
                const progress = Math.min(1, (now - started) / duration);
                const eased = 1 - Math.pow(1 - progress, 3);
                const next = clampPosition(startX + dx * eased, startY + dy * eased, scale);
                api.setTransform(next.x, next.y, scale, 0);
                if (progress < 1) panInertiaRef.current = requestAnimationFrame(tick);
                else panInertiaRef.current = null;
            };
            panInertiaRef.current = requestAnimationFrame(tick);
        };

        const beginDrag = (clientX, clientY, target) => {
            if (!wrapper.contains(target)) return;
            stopInertia();
            dragging = true;
            samples = [{ x: clientX, y: clientY, t: performance.now() }];
        };

        const moveDrag = (clientX, clientY) => {
            if (!dragging) return;
            const now = performance.now();
            samples.push({ x: clientX, y: clientY, t: now });
            samples = samples.filter((sample) => now - sample.t <= 120);
        };

        const endDrag = () => {
            if (!dragging) return;
            dragging = false;
            startInertia();
        };

        const handleMouseDown = (event) => {
            if (event.button !== 0) return;
            beginDrag(event.clientX, event.clientY, event.target);
        };
        const handleMouseMove = (event) => moveDrag(event.clientX, event.clientY);
        const handleTouchStart = (event) => {
            const touch = event.touches[0];
            if (!touch || event.touches.length !== 1) return;
            beginDrag(touch.clientX, touch.clientY, event.target);
        };
        const handleTouchMove = (event) => {
            const touch = event.touches[0];
            if (!touch) return;
            moveDrag(touch.clientX, touch.clientY);
        };
        const handleWheelStopInertia = () => stopInertia();

        wrapper.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', endDrag);
        wrapper.addEventListener('touchstart', handleTouchStart, { passive: true });
        wrapper.addEventListener('touchmove', handleTouchMove, { passive: true });
        wrapper.addEventListener('touchend', endDrag);
        wrapper.addEventListener('wheel', handleWheelStopInertia, { passive: true });

        return () => {
            stopInertia();
            wrapper.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', endDrag);
            wrapper.removeEventListener('touchstart', handleTouchStart);
            wrapper.removeEventListener('touchmove', handleTouchMove);
            wrapper.removeEventListener('touchend', endDrag);
            wrapper.removeEventListener('wheel', handleWheelStopInertia);
        };
    }, [fillSquareFrame]);

    // 各地域グループの状態を更新
    useEffect(() => {
        // containerRefからSVG要素を取得
        const svgElement = containerRef.current?.querySelector('svg');
        if (!svgElement) return;
        svgElement.querySelector('#neighbors')?.setAttribute('pointer-events', 'none');

        const correctSet = new Set(correctAnswers);
        const districtById = new Map(allDistricts.map((district) => [district.id, district]));

        const getStatus = (districtName) => {
            if (!isGameStarted) return { fill: '#e2e8f0', showText: false };
            const isCorrect = districtName && correctSet.has(districtName);
            if (isSurrendered && !isCorrect) return { fill: '#e2e8f0', showText: true, isUnanswered: true };
            return isCorrect ? { fill: '#10b981', showText: true } : { fill: '#e2e8f0', showText: false };
        };

        const getWorldLabelArea = (textElement) => {
            const key = textElement?.dataset.districtKey;
            const group = key ? svgElement.querySelector(`#${CSS.escape(key)}`) : null;
            const area = Number(group?.getAttribute('data-area'));
            if (Number.isFinite(area)) return area;
            const fontSize = Number(textElement?.getAttribute('font-size') || 11);
            if (fontSize <= 7.5) return 20;
            if (fontSize <= 9) return 80;
            return 400;
        };

        const minWorldLabelArea = (scale) => {
            if (scale >= 2.9) return 0;
            if (scale >= 2.55) return 6;
            if (scale >= 2.2) return 18;
            if (scale >= 1.9) return 48;
            if (scale >= 1.65) return 95;
            if (scale >= 1.4) return 140;
            if (scale >= 1.2) return 210;
            return 400;
        };

        const worldLabelMinGap = (scale) => {
            if (scale >= 2.9) return 0.6;
            if (scale >= 2.4) return 1.4;
            if (scale >= 1.8) return 2.6;
            if (scale >= 1.3) return 3.6;
            return 4.8;
        };

        const mustKeepWorldLabel = (area, textElement) => area >= 800 || textElement?.textContent.trim() === '日本';

        const showWorldLabel = (textElement) => {
            if (!textElement) return;
            textElement.style.opacity = '1';
            textElement.style.visibility = 'visible';
            textElement.style.display = 'block';
            textElement.style.pointerEvents = 'none';
        };

        const isIslandMarkerPath = (path) => /^M[-\d.]+ [-\d.]+a[\d.]+ /.test(path?.getAttribute('d') || '');

        const islandMarkerInGroup = (group) => {
            if (!group) return null;
            return Array.from(group.querySelectorAll('path')).find(isIslandMarkerPath) || null;
        };

        const islandMarkerCache = new Map();
        const findIslandMarkerForText = (textElement) => {
            const key = textElement?.dataset.districtKey;
            if (key) {
                const lifted = svgElement.querySelector(`#quiz-markers path[data-district-key="${CSS.escape(key)}"]`);
                if (lifted) return lifted;
            }
            const group = key ? svgElement.querySelector(`#${CSS.escape(key)}`) : textElement?.parentElement;
            return islandMarkerInGroup(group);
        };
        const islandMarkerForText = (textElement) => {
            if (!textElement) return findIslandMarkerForText(textElement);
            const key = textElement.dataset.districtKey;
            const cached = islandMarkerCache.get(textElement);
            if (cached && cached.key === key) return cached.marker;
            const marker = findIslandMarkerForText(textElement);
            islandMarkerCache.set(textElement, { key, marker });
            return marker;
        };

        const shouldHideSmallWorldLabel = (textElement) => {
            if (gameid !== 'world' || !textElement) return false;
            if (islandMarkerForText(textElement)) return mapScale < 2.2;
            return getWorldLabelArea(textElement) < minWorldLabelArea(mapScale);
        };

        const applyMapLabelFont = (textElement) => {
            if (!textElement) return;
            if (gameid === 'world') {
                textElement.dataset.baseFontSize = '13';
            } else if (!textElement.dataset.baseFontSize) {
                textElement.dataset.baseFontSize = textElement.getAttribute('font-size') || '14';
            }
            const parsedBase = parseFloat(textElement.dataset.baseFontSize);
            const base = Number.isFinite(parsedBase) ? parsedBase : (gameid === 'world' ? 13 : 14);
            textElement.dataset.baseFontSize = String(base);
            const scale = Math.max(1, mapScale);
            const exponent = gameid === 'world' ? 0.9 : 0.58;
            const minScreen = gameid === 'world' ? 9.2 : 11;
            const fitted = Math.min(base, Math.max(minScreen / scale, base / Math.pow(scale, exponent)));
            const size = gameid === 'world' || fitted >= base ? fitted : snapLabelFontSize(fitted);
            textElement.setAttribute('font-size', size.toFixed(2));
            textElement.dataset.labelFontSize = size.toFixed(2);
        };

        const islandMarkerPath = (cx, cy, r) => {
            const radius = Number(r.toFixed(2));
            return `M${(cx - radius).toFixed(2)} ${cy.toFixed(2)}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0Z`;
        };

        const applyWorldIslandMarkers = () => {
            if (gameid !== 'world') return;
            const scale = Math.max(1, mapScale);
            const svgWidth = svgElement.getBoundingClientRect().width || 1280;
            const pxPerUnit = Math.max(0.2, svgWidth / 1280);
            const unscaledPxPerUnit = pxPerUnit / scale;
            const markers = [
                ...svgElement.querySelectorAll('#quiz-markers path'),
                ...Array.from(svgElement.querySelectorAll('#group g')).map(islandMarkerInGroup).filter(Boolean),
            ];
            markers.forEach((marker) => {
                if (!marker) return;
                if (!marker.dataset.baseRadius) {
                    const match = (marker.getAttribute('d') || '').match(/^M([-\d.]+) ([-\d.]+)a([-\d.]+) /);
                    if (!match) return;
                    const baseRadius = Number(match[3]);
                    marker.dataset.baseRadius = String(baseRadius);
                    marker.dataset.baseCx = String(Number(match[1]) + baseRadius);
                    marker.dataset.baseCy = match[2];
                    marker.dataset.baseStroke = marker.getAttribute('stroke-width') || '1';
                }
                const baseRadius = Number(marker.dataset.baseRadius);
                const cx = Number(marker.dataset.baseCx);
                const cy = Number(marker.dataset.baseCy);
                const baseStroke = Number(marker.dataset.baseStroke);
                const baseScreenRadius = baseRadius * unscaledPxPerUnit;
                const grownScreenRadius = baseScreenRadius * Math.pow(scale, 0.35);
                const targetScreenRadius = scale <= 1.01
                    ? baseScreenRadius
                    : Math.min(baseScreenRadius * 2.6, Math.max(5.4, grownScreenRadius));
                const radius = Math.min(baseRadius, targetScreenRadius / pxPerUnit);
                const stroke = Math.max(0.22, Math.min(baseStroke, baseStroke / Math.pow(scale, 0.78)));
                marker.setAttribute('d', islandMarkerPath(cx, cy, radius));
                marker.setAttribute('stroke-width', stroke.toFixed(2));
            });
        };

        const hideWorldLabel = (textElement) => {
            if (!textElement) return;
            textElement.style.opacity = '0';
            textElement.style.visibility = 'hidden';
            textElement.style.display = 'none';
            textElement.style.pointerEvents = 'none';
        };

        const islandMarkerRadius = (marker) => {
            const match = (marker?.getAttribute('d') || '').match(/a([\d.]+)/);
            const radius = match ? Number(match[1]) : Number(marker?.dataset.baseRadius);
            return Number.isFinite(radius) ? radius : 4.2;
        };

        const islandLabelOffset = (textElement, direction = 0) => {
            const marker = islandMarkerForText(textElement);
            if (!marker) return { dx: 0, dy: 0 };
            const radius = islandMarkerRadius(marker);
            const fontSize = parseFloat(textElement.getAttribute('font-size') || '7.5') || 7.5;
            const box = textElement.getBBox();
            const gap = radius + Math.max(1.5, fontSize * 0.42);
            const dirs = [
                [0, 1],
                [1, 0],
                [-1, 0],
                [0, -1],
            ];
            const [dirX, dirY] = dirs[direction] || dirs[0];
            return {
                dx: dirX * (gap + (dirX ? box.width / 2 : 0)),
                dy: dirY * (gap + (dirY ? box.height / 2 : 0)),
            };
        };

        const placeIslandMarkerLabel = (textElement, direction = Number(textElement?.dataset.islandDir || 0)) => {
            if (!textElement || !islandMarkerForText(textElement)) return;
            const nextDirection = ((direction % 4) + 4) % 4;
            textElement.dataset.islandDir = String(nextDirection);
            const offset = islandLabelOffset(textElement, nextDirection);
            applyLabelOffset(textElement, offset.dx, offset.dy);
        };

        const resetWorldLabelPosition = (textElement) => {
            applyLabelOffset(textElement, 0, 0);
            if (islandMarkerForText(textElement)) placeIslandMarkerLabel(textElement, 0);
        };

        const placeVisibleIslandMarkerLabels = (labelsLayer) => {
            if (gameid !== 'world') return;
            const texts = Array.from(labelsLayer.querySelectorAll('text')).filter((text) => (
                islandMarkerForText(text) && text.style.display !== 'none' && text.style.visibility !== 'hidden'
            ));
            const othersOf = (text) => Array.from(labelsLayer.querySelectorAll('text')).filter((other) => (
                other !== text && other.style.display !== 'none' && other.style.visibility !== 'hidden'
            ));
            texts
                .sort((a, b) => getWorldLabelArea(b) - getWorldLabelArea(a))
                .forEach((text) => {
                    rememberLabelOrigin(text);
                    let chosen = 0;
                    for (let direction = 0; direction < 4; direction++) {
                        placeIslandMarkerLabel(text, direction);
                        const box = readLabelBox(text);
                        const collides = othersOf(text).some((other) => worldLabelsCollide(box, readLabelBox(other), worldLabelMinGap(mapScale)));
                        if (!collides) {
                            chosen = direction;
                            break;
                        }
                    }
                    placeIslandMarkerLabel(text, chosen);
                });
        };

        const getDistrictInfo = (districtName) => {
            return districtName ? districtById.get(districtName) || null : null;
        };

        const updateTextElement = (textElement, status) => {
            if (!textElement) return;
            textElement.style.transition = 'opacity 0.5s ease, visibility 0.5s ease, fill 0.3s ease';
            textElement.style.opacity = status.showText ? '1' : '0';
            textElement.style.visibility = status.showText ? 'visible' : 'hidden';
            textElement.style.display = status.showText ? 'block' : 'none';
            textElement.setAttribute('fill', status.isUnanswered ? '#ef4444' : '#000000');
            textElement.setAttribute('paint-order', 'stroke fill');
            textElement.setAttribute('stroke', status.isUnanswered ? '#fff1f2' : '#f8fafc');
            const labelFontSize = Number(textElement.dataset.labelFontSize || textElement.getAttribute('font-size') || 11);
            textElement.setAttribute('stroke-width', Math.max(0.28, labelFontSize * 0.26).toFixed(2));
            textElement.setAttribute('stroke-linejoin', 'round');
            textElement.style.fontWeight = 'bold';
            textElement.style.pointerEvents = 'none';
            textElement.style.cursor = 'default';
        };

        const ensureLabelsLayer = () => {
            let labelsLayer = svgElement.querySelector('#quiz-labels');
            if (!labelsLayer) {
                labelsLayer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                labelsLayer.setAttribute('id', 'quiz-labels');
                svgElement.appendChild(labelsLayer);
            } else if (labelsLayer.parentNode === svgElement) {
                svgElement.appendChild(labelsLayer);
            }
            labelsLayer.setAttribute('pointer-events', 'none');
            return labelsLayer;
        };

        const ensureMarkersLayer = () => {
            let markersLayer = svgElement.querySelector('#quiz-markers');
            if (!markersLayer) {
                markersLayer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                markersLayer.setAttribute('id', 'quiz-markers');
            }
            const labelsLayer = svgElement.querySelector('#quiz-labels');
            if (labelsLayer) svgElement.insertBefore(markersLayer, labelsLayer);
            else svgElement.appendChild(markersLayer);
            return markersLayer;
        };

        const liftDistrictMarker = (group, districtKey, markersLayer) => {
            if (!group || !markersLayer) return null;
            const lifted = markersLayer.querySelector(`path[data-district-key="${CSS.escape(districtKey)}"]`);
            if (lifted) return lifted;
            const marker = islandMarkerInGroup(group);
            if (!marker) return null;
            marker.dataset.districtKey = districtKey;
            markersLayer.appendChild(marker);
            return marker;
        };

        const liftDistrictText = (textElement, districtKey, labelsLayer) => {
            if (!textElement) return;
            if (!textElement.dataset.districtKey) textElement.dataset.districtKey = districtKey;
            if (textElement.parentNode !== labelsLayer) labelsLayer.appendChild(textElement);
        };

        const findLiftedText = (districtKey, labelsLayer) => {
            return labelsLayer.querySelector(`text[data-district-key="${CSS.escape(districtKey)}"]`);
        };

        const rememberLabelOrigin = (textElement) => {
            if (!textElement || textElement.dataset.origin) return;
            textElement.dataset.origin = JSON.stringify({
                x: textElement.getAttribute('x'),
                y: textElement.getAttribute('y'),
                transform: textElement.getAttribute('transform') || '',
            });
            textElement.dataset.dx = '0';
            textElement.dataset.dy = '0';
        };

        let deferredLabels = null;

        const writeLabelOffset = (textElement, origin, dx, dy) => {
            if (dx === 0 && dy === 0) {
                if (origin.x != null) textElement.setAttribute('x', origin.x);
                if (origin.y != null) textElement.setAttribute('y', origin.y);
                if (origin.transform) textElement.setAttribute('transform', origin.transform);
                else if (origin.x != null && origin.y != null) textElement.removeAttribute('transform');
                return;
            }
            if (origin.x != null && origin.y != null) {
                textElement.setAttribute('x', String(Number(origin.x) + dx));
                textElement.setAttribute('y', String(Number(origin.y) + dy));
            } else {
                const shift = `translate(${dx} ${dy})`;
                textElement.setAttribute('transform', origin.transform ? `${origin.transform} ${shift}` : shift);
            }
        };

        const applyLabelOffset = (textElement, dx, dy) => {
            rememberLabelOrigin(textElement);
            textElement.dataset.dx = String(dx);
            textElement.dataset.dy = String(dy);
            if (deferredLabels) {
                deferredLabels.add(textElement);
                return;
            }
            writeLabelOffset(textElement, JSON.parse(textElement.dataset.origin), dx, dy);
        };

        // isPointInFill はレイアウトを確定させるので、重なり解消の途中では DOM に書かずに位置を計算だけで持つ
        const beginDeferredLabelWrites = () => {
            deferredLabels = new Set();
        };

        const flushDeferredLabelWrites = () => {
            const labels = deferredLabels;
            deferredLabels = null;
            labels?.forEach((textElement) => {
                writeLabelOffset(
                    textElement,
                    JSON.parse(textElement.dataset.origin),
                    Number(textElement.dataset.dx),
                    Number(textElement.dataset.dy),
                );
            });
        };

        const labelPosition = (textElement) => {
            if (deferredLabels?.has(textElement)) {
                const origin = JSON.parse(textElement.dataset.origin);
                if (origin.x != null && origin.y != null) {
                    return {
                        x: Number(origin.x) + Number(textElement.dataset.dx),
                        y: Number(origin.y) + Number(textElement.dataset.dy),
                    };
                }
            }
            return {
                x: Number(textElement.getAttribute('x')),
                y: Number(textElement.getAttribute('y')),
            };
        };

        const readLabelBox = (text) => {
            const box = text.getBBox();
            return { x: box.x, y: box.y, width: box.width, height: box.height };
        };

        const countryPathsCache = new Map();
        const countryPathsForLabel = (textElement, fillsOnly = false) => {
            const key = textElement?.dataset.districtKey;
            if (!key) return [];
            const cacheKey = `${key}|${fillsOnly ? 1 : 0}`;
            const cached = countryPathsCache.get(cacheKey);
            if (cached) return cached;
            const group = svgElement.querySelector(`#${CSS.escape(key)}`);
            if (!group) return [];
            const paths = Array.from(group.querySelectorAll('path'));
            const fills = fillsOnly ? paths.filter((path) => !(path.getAttribute('d') || '').includes('a')) : paths;
            const result = fills.length ? fills : paths;
            countryPathsCache.set(cacheKey, result);
            return result;
        };

        const pathBoxCache = new WeakMap();
        const pathContainsPoint = (path, x, y) => {
            if (!pathBoxCache.has(path)) {
                let box = null;
                try {
                    box = path.getBBox();
                } catch {
                    box = null;
                }
                pathBoxCache.set(path, box);
            }
            const box = pathBoxCache.get(path);
            if (box && (x < box.x || y < box.y || x > box.x + box.width || y > box.y + box.height)) return false;
            const point = svgElement.createSVGPoint();
            point.x = x;
            point.y = y;
            return path.isPointInFill(point);
        };

        const pointInCountry = (paths, x, y) => paths.some((path) => pathContainsPoint(path, x, y));

        const labelAnchorInsideCountry = (textElement) => {
            const marker = islandMarkerForText(textElement);
            if (marker) {
                const { x, y } = labelPosition(textElement);
                const cx = Number(marker.dataset.baseCx);
                const cy = Number(marker.dataset.baseCy);
                if (![x, y, cx, cy].every(Number.isFinite)) return true;
                const radius = islandMarkerRadius(marker);
                const fontSize = parseFloat(textElement.getAttribute('font-size') || '7.5') || 7.5;
                return Math.hypot(x - cx, y - cy) <= radius + fontSize * 2.4 + 4;
            }
            const paths = countryPathsForLabel(textElement);
            if (!paths.length) return true;
            const { x, y } = labelPosition(textElement);
            if (!Number.isFinite(x) || !Number.isFinite(y)) return true;
            if (pointInCountry(paths, x, y)) return true;
            return [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].some(([dx, dy]) => pointInCountry(paths, x + dx, y + dy));
        };

        const applyWorldSafeOffset = (textElement, dx, dy) => {
            if (gameid !== 'world') {
                applyLabelOffset(textElement, dx, dy);
                return;
            }
            applyLabelOffset(textElement, dx, dy);
            if (labelAnchorInsideCountry(textElement)) return;

            let low = 0;
            let high = 1;
            for (let i = 0; i < 7; i++) {
                const mid = (low + high) / 2;
                applyLabelOffset(textElement, dx * mid, dy * mid);
                if (labelAnchorInsideCountry(textElement)) low = mid;
                else high = mid;
            }
            applyLabelOffset(textElement, dx * low, dy * low);
        };

        const resolveLabelOverlaps = (labelsLayer) => {
            const texts = Array.from(labelsLayer.querySelectorAll('text')).filter((text) => text.style.display !== 'none' && text.style.visibility !== 'hidden');
            texts.forEach((text) => {
                rememberLabelOrigin(text);
                resetWorldLabelPosition(text);
            });
            placeVisibleIslandMarkerLabels(labelsLayer);
            if (gameid !== 'world') return;
            if (texts.length < 2) return;
            if (mapScale < 2.2) return;

            const minGap = gameid === 'world' ? worldLabelMinGap(mapScale) : 7.6;
            const cellSize = 56;
            const boxes = texts.map(readLabelBox);
            const shiftLimit = gameid === 'world' ? (mapScale >= 4.5 ? 10 : 8) : 22;
            const clampShift = (value) => Math.max(-shiftLimit, Math.min(shiftLimit, value));

            const buildIndex = () => {
                const index = new Map();
                boxes.forEach((box, i) => {
                    const x0 = Math.floor((box.x - minGap) / cellSize);
                    const x1 = Math.floor((box.x + box.width + minGap) / cellSize);
                    const y0 = Math.floor((box.y - minGap) / cellSize);
                    const y1 = Math.floor((box.y + box.height + minGap) / cellSize);
                    for (let cx = x0; cx <= x1; cx++) {
                        for (let cy = y0; cy <= y1; cy++) {
                            const key = `${cx},${cy}`;
                            const list = index.get(key);
                            if (list) list.push(i);
                            else index.set(key, [i]);
                        }
                    }
                });
                return index;
            };

            beginDeferredLabelWrites();
            for (let iter = 0; iter < 80; iter++) {
                const index = buildIndex();
                const seen = new Set();
                let moved = false;
                for (const list of index.values()) {
                    for (let a = 0; a < list.length; a++) {
                        for (let b = a + 1; b < list.length; b++) {
                            const i = list[a];
                            const j = list[b];
                            const pair = i < j ? `${i}:${j}` : `${j}:${i}`;
                            if (seen.has(pair)) continue;
                            seen.add(pair);

                            const boxA = boxes[i];
                            const boxB = boxes[j];
                            const overlapX = Math.min(boxA.x + boxA.width, boxB.x + boxB.width) - Math.max(boxA.x, boxB.x);
                            const overlapY = Math.min(boxA.y + boxA.height, boxB.y + boxB.height) - Math.max(boxA.y, boxB.y);
                            if (overlapX <= -minGap || overlapY <= -minGap) continue;

                            const aDx = Number(texts[i].dataset.dx || 0);
                            const aDy = Number(texts[i].dataset.dy || 0);
                            const bDx = Number(texts[j].dataset.dx || 0);
                            const bDy = Number(texts[j].dataset.dy || 0);
                            if (overlapX + minGap < overlapY + minGap) {
                                const dir = (boxA.x + boxA.width / 2) <= (boxB.x + boxB.width / 2) ? -1 : 1;
                                const push = (overlapX + minGap) / 2 + 0.6;
                                applyWorldSafeOffset(texts[i], clampShift(aDx + dir * push), aDy);
                                applyWorldSafeOffset(texts[j], clampShift(bDx - dir * push), bDy);
                            } else {
                                const dir = (boxA.y + boxA.height / 2) <= (boxB.y + boxB.height / 2) ? -1 : 1;
                                const push = (overlapY + minGap) / 2 + 0.6;
                                applyWorldSafeOffset(texts[i], aDx, clampShift(aDy + dir * push));
                                applyWorldSafeOffset(texts[j], bDx, clampShift(bDy - dir * push));
                            }
                            boxes[i] = {
                                ...boxes[i],
                                x: boxes[i].x + (Number(texts[i].dataset.dx || 0) - aDx),
                                y: boxes[i].y + (Number(texts[i].dataset.dy || 0) - aDy),
                            };
                            boxes[j] = {
                                ...boxes[j],
                                x: boxes[j].x + (Number(texts[j].dataset.dx || 0) - bDx),
                                y: boxes[j].y + (Number(texts[j].dataset.dy || 0) - bDy),
                            };
                            if (
                                Number(texts[i].dataset.dx || 0) !== aDx
                                || Number(texts[i].dataset.dy || 0) !== aDy
                                || Number(texts[j].dataset.dx || 0) !== bDx
                                || Number(texts[j].dataset.dy || 0) !== bDy
                            ) {
                                moved = true;
                            }
                        }
                    }
                }
                if (!moved) break;
            }
            flushDeferredLabelWrites();
        };

        const worldLabelsCollide = (boxA, boxB, minGap) => {
            const overlapX = Math.min(boxA.x + boxA.width, boxB.x + boxB.width) - Math.max(boxA.x, boxB.x);
            const overlapY = Math.min(boxA.y + boxA.height, boxB.y + boxB.height) - Math.max(boxA.y, boxB.y);
            return overlapX > -minGap && overlapY > -minGap;
        };

        const hideCollidingWorldLabels = (labelsLayer) => {
            if (gameid !== 'world') return;
            const minGap = worldLabelMinGap(mapScale);
            const collisionHidden = [];

            for (let pass = 0; pass < 10; pass++) {
                const texts = Array.from(labelsLayer.querySelectorAll('text')).filter((text) => text.style.display !== 'none' && text.style.visibility !== 'hidden');
                if (texts.length < 2) break;

                const boxes = texts.map(readLabelBox);
                const areas = texts.map(getWorldLabelArea);
                const collisions = [];

                for (let i = 0; i < texts.length; i++) {
                    for (let j = i + 1; j < texts.length; j++) {
                        if (!worldLabelsCollide(boxes[i], boxes[j], minGap)) continue;
                        collisions.push({
                            i,
                            j,
                            score: 1,
                        });
                    }
                }

                if (!collisions.length) break;

                const hidden = new Set();
                collisions.forEach(({ i, j }) => {
                    if (hidden.has(i) || hidden.has(j)) return;
                    const islandI = Boolean(islandMarkerForText(texts[i]));
                    const islandJ = Boolean(islandMarkerForText(texts[j]));
                    const keepI = mustKeepWorldLabel(areas[i], texts[i]) || (islandI && !islandJ);
                    const keepJ = mustKeepWorldLabel(areas[j], texts[j]) || (islandJ && !islandI);
                    if (keepI && keepJ) return;
                    let hideIndex = areas[i] < areas[j] ? i : j;
                    if (keepI && !keepJ) hideIndex = j;
                    if (keepJ && !keepI) hideIndex = i;
                    if (areas[i] === areas[j] && keepI === keepJ) {
                        hideIndex = (texts[i].textContent || '').length >= (texts[j].textContent || '').length ? i : j;
                    }
                    hidden.add(hideIndex);
                });

                if (!hidden.size) break;
                hidden.forEach((index) => {
                    hideWorldLabel(texts[index]);
                    collisionHidden.push(texts[index]);
                });
                resolveLabelOverlaps(labelsLayer);
            }

            collisionHidden
                .sort((a, b) => getWorldLabelArea(b) - getWorldLabelArea(a))
                .forEach((text) => {
                    showWorldLabel(text);
                    resetWorldLabelPosition(text);
                    const box = readLabelBox(text);
                    const others = Array.from(labelsLayer.querySelectorAll('text')).filter((other) => other !== text && other.style.display !== 'none' && other.style.visibility !== 'hidden');
                    const collides = others.some((other) => worldLabelsCollide(box, readLabelBox(other), minGap));
                    if (collides) hideWorldLabel(text);
                });

            resolveLabelOverlaps(labelsLayer);

            const finalTexts = Array.from(labelsLayer.querySelectorAll('text')).filter((text) => text.style.display !== 'none' && text.style.visibility !== 'hidden');
            const finalBoxes = finalTexts.map(readLabelBox);
            const finalAreas = finalTexts.map(getWorldLabelArea);
            const finalHidden = new Set();
            for (let i = 0; i < finalTexts.length; i++) {
                for (let j = i + 1; j < finalTexts.length; j++) {
                    if (finalHidden.has(i) || finalHidden.has(j)) continue;
                    if (!worldLabelsCollide(finalBoxes[i], finalBoxes[j], minGap)) continue;
                    const islandI = Boolean(islandMarkerForText(finalTexts[i]));
                    const islandJ = Boolean(islandMarkerForText(finalTexts[j]));
                    const keepI = mustKeepWorldLabel(finalAreas[i], finalTexts[i]) || (islandI && !islandJ);
                    const keepJ = mustKeepWorldLabel(finalAreas[j], finalTexts[j]) || (islandJ && !islandI);
                    if (keepI && keepJ) continue;
                    let hideIndex = finalAreas[i] < finalAreas[j] ? i : j;
                    if (keepI && !keepJ) hideIndex = j;
                    if (keepJ && !keepI) hideIndex = i;
                    finalHidden.add(hideIndex);
                }
            }
            finalHidden.forEach((index) => hideWorldLabel(finalTexts[index]));
            if (finalHidden.size) resolveLabelOverlaps(labelsLayer);
        };

        const worldHostPathBox = (paths, x, y) => {
            const host = paths.find((path) => {
                const point = svgElement.createSVGPoint();
                point.x = x;
                point.y = y;
                return path.isPointInFill(point);
            }) || paths[0];
            return host.getBBox();
        };

        const worldLabelOverflowsCountry = (textElement) => {
            if (gameid !== 'world' || !textElement) return false;
            if (islandMarkerForText(textElement)) return false;
            const paths = countryPathsForLabel(textElement, true);
            if (!paths.length) return false;
            if (!labelAnchorInsideCountry(textElement)) return true;

            const box = textElement.getBBox();
            if (!box.width || !box.height) return false;

            const x = Number(textElement.getAttribute('x'));
            const y = Number(textElement.getAttribute('y'));
            const hostBox = worldHostPathBox(paths, x, y);
            const hostLooksSplit = hostBox.width > 220 || hostBox.height > 220;
            const fontSize = Number(textElement.getAttribute('font-size') || 11);
            const overflowPad = Math.max(1.4, fontSize * 0.55);
            const heightPad = Math.max(1.1, fontSize * 0.36);
            if (!hostLooksSplit && mapScale < 3.2) {
                if (box.width > hostBox.width * 1.08 && box.width - hostBox.width > overflowPad) return true;
                if (box.height > hostBox.height * 1.25 && box.height - hostBox.height > heightPad) return true;
            }

            const samplesX = 8;
            const samplesY = 5;
            let inside = 0;
            let total = 0;
            for (let ix = 0; ix < samplesX; ix++) {
                for (let iy = 0; iy < samplesY; iy++) {
                    const sx = box.x + (box.width * (ix + 0.5)) / samplesX;
                    const sy = box.y + (box.height * (iy + 0.5)) / samplesY;
                    total += 1;
                    if (pointInCountry(paths, sx, sy)) inside += 1;
                }
            }

            const minInside = mapScale >= 5.5 ? 0.32 : mapScale >= 3.2 ? 0.38 : mapScale >= 2.0 ? 0.40 : 0.44;
            return inside / total < minInside;
        };

        const hideOverflowingWorldLabels = (labelsLayer) => {
            if (gameid !== 'world') return;
            Array.from(labelsLayer.querySelectorAll('text')).forEach((text) => {
                if (text.style.display === 'none' || text.style.visibility === 'hidden') return;
                if (worldLabelOverflowsCountry(text)) hideWorldLabel(text);
            });
        };

        const centerJapanLabel = (textElement) => {
            if (gameid !== 'japan' || !textElement || textElement.dataset.centerAnchored === '1') return;
            const previousDisplay = textElement.style.display;
            const previousVisibility = textElement.style.visibility;
            const previousFont = textElement.getAttribute('font-size');
            const previousStroke = textElement.getAttribute('stroke');
            const base = parseFloat(textElement.dataset.baseFontSize || previousFont || '10.6667') || 10.6667;
            textElement.style.display = 'block';
            textElement.style.visibility = 'visible';
            textElement.setAttribute('font-size', String(base));
            textElement.setAttribute('text-anchor', 'start');
            textElement.setAttribute('stroke', 'none');
            const half = textElement.getBBox().width / 2;
            if (textElement.hasAttribute('x')) {
                const x = Number(textElement.getAttribute('x'));
                if (Number.isFinite(x)) textElement.setAttribute('x', String(x + half));
            } else {
                const transform = textElement.getAttribute('transform') || '';
                const match = transform.match(/translate\(\s*([-\d.]+)(?:\s*,\s*|\s+)([-\d.]+)\s*\)/);
                if (match) {
                    textElement.setAttribute('transform', `translate(${(Number(match[1]) + half).toFixed(3)} ${match[2]})`);
                }
            }
            textElement.setAttribute('text-anchor', 'middle');
            if (previousFont) textElement.setAttribute('font-size', previousFont);
            if (previousStroke) textElement.setAttribute('stroke', previousStroke);
            else textElement.removeAttribute('stroke');
            textElement.style.display = previousDisplay;
            textElement.style.visibility = previousVisibility;
            textElement.dataset.centerAnchored = '1';
            delete textElement.dataset.origin;
        };

        const processDistrict = (textElement, pathElements, registeredHandlers) => {
            const districtName = textElement?.textContent.trim() || null;
            const status = getStatus(districtName);
            if (status.showText && shouldHideSmallWorldLabel(textElement)) status.showText = false;
            const districtInfo = getDistrictInfo(districtName);

            centerJapanLabel(textElement);
            applyMapLabelFont(textElement);
            updateTextElement(textElement, status);

            pathElements.forEach((path) => {
                path.setAttribute('fill', status.fill);
                path.style.transition = 'fill 0.5s ease, filter 0.2s ease';
                path.style.pointerEvents = 'auto';
                path.style.cursor = districtInfo ? 'pointer' : 'default';
            });

            if (!districtInfo) return;

            const isCorrect = districtName && correctSet.has(districtName);
            const tooltipIsCorrect = isSurrendered ? true : isCorrect;
            const hoverTargets = [...pathElements].filter(Boolean);

            const setHoverState = (active) => {
                pathElements.forEach((path) => {
                    path.style.filter = active ? 'brightness(1.1) drop-shadow(0 2px 4px rgba(0,0,0,0.1))' : '';
                });
            };

            const handleMouseEnter = (e) => {
                if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
                setHoverState(true);
                setTooltip({ show: true, district: districtInfo, isCorrect: tooltipIsCorrect, x: e.clientX, y: e.clientY });
            };

            const handleMouseLeave = (e) => {
                const next = e.relatedTarget;
                if (next && hoverTargets.includes(next)) return;
                setHoverState(false);
                if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
                setTooltip(prev => prev.district?.id === districtInfo.id ? { show: false, district: null, isCorrect: false, x: 0, y: 0 } : prev);
            };

            const handleMouseMove = (e) => {
                setTooltip(prev => prev.show ? { ...prev, x: e.clientX, y: e.clientY } : prev);
            };

            hoverTargets.forEach((target) => {
                target.addEventListener('mouseenter', handleMouseEnter);
                target.addEventListener('mouseleave', handleMouseLeave);
                target.addEventListener('mousemove', handleMouseMove);
                registeredHandlers.push({ target, handleMouseEnter, handleMouseLeave, handleMouseMove });
            });
        };

        const registeredHandlers = [];
        const labelsLayer = ensureLabelsLayer();
        const markersLayer = gameid === 'world' ? ensureMarkersLayer() : null;
        ensureLabelsLayer();

        let groupElement = svgElement.querySelector('#group');

        if (groupElement) {
            // グループ内の地域を処理
            groupElement.querySelectorAll(':scope > g').forEach((group, index) => {
                const districtKey = group.id || `group-${index}`;
                const textElement = group.querySelector('text') || findLiftedText(districtKey, labelsLayer);
                liftDistrictText(textElement, districtKey, labelsLayer);
                const marker = liftDistrictMarker(group, districtKey, markersLayer);
                const pathElements = [...group.querySelectorAll('path'), marker].filter(Boolean);
                processDistrict(textElement, pathElements, registeredHandlers);
            });

            // グループ直下のpath要素を処理
            Array.from(groupElement.children)
                .filter(child => child.tagName === 'path')
                .forEach((path, index) => {
                    let nextSibling = path.nextElementSibling;
                    while (nextSibling && nextSibling.tagName !== 'text' && nextSibling.tagName !== 'g') {
                        nextSibling = nextSibling.nextElementSibling;
                    }
                    const districtKey = path.id || `path-${index}`;
                    const textElement = (nextSibling?.tagName === 'text' ? nextSibling : null) || findLiftedText(districtKey, labelsLayer);
                    liftDistrictText(textElement, districtKey, labelsLayer);
                    processDistrict(textElement, [path], registeredHandlers);
                });
        }

        applyWorldIslandMarkers();
        if (hintDistrictRef.current && hintHighlightTimerRef.current) {
            applyHintHighlight(hintDistrictRef.current);
        }

        const layoutFrame = requestAnimationFrame(() => {
            placeVisibleIslandMarkerLabels(labelsLayer);
            resolveLabelOverlaps(labelsLayer);
            hideOverflowingWorldLabels(labelsLayer);
            hideCollidingWorldLabels(labelsLayer);
            hideOverflowingWorldLabels(labelsLayer);
            placeVisibleIslandMarkerLabels(labelsLayer);
            hideCollidingWorldLabels(labelsLayer);
        });

        return () => {
            cancelAnimationFrame(layoutFrame);
            if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
            registeredHandlers.forEach(({ target, handleMouseEnter, handleMouseLeave, handleMouseMove }) => {
                target.removeEventListener('mouseenter', handleMouseEnter);
                target.removeEventListener('mouseleave', handleMouseLeave);
                target.removeEventListener('mousemove', handleMouseMove);
            });
        };
    }, [isGameStarted, correctAnswers, allDistricts, isSurrendered, mapScale, gameid, svgMarkup, fillSquareFrame]);

    return (
        <>
            {leaveGuardModal}
            {/* 降参確認モーダル */}
            {showSurrenderModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-md mx-4 text-center animate-fadeIn">
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-6">
                            降参しますか？
                        </h2>
                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={handleConfirmSurrender}
                                className="bg-red-500 text-white font-bold px-8 py-3 rounded-lg hover:bg-red-600 transition"
                            >
                                はい
                            </button>
                            <button
                                onClick={handleCancelSurrender}
                                className="bg-gray-500 text-white font-bold px-8 py-3 rounded-lg hover:bg-gray-600 transition"
                            >
                                いいえ
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* クリア時に表示するお祝いモーダル */}
            {showCongratulations && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md mx-4 text-center animate-fadeIn relative">
                        <button
                            onClick={() => setShowCongratulations(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
                            aria-label="閉じる"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        <div className="text-4xl md:text-6xl mb-4">🎉</div>
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-4">
                            全正解おめでとう！
                        </h2>
                        <p className="text-lg md:text-xl text-slate-600 mb-8">
                            クリアタイムは <span className="text-3xl md:text-4xl font-bold text-blue-600 mb-6">{formatTime(time)}</span> でした！
                        </p>

                        <div className="flex flex-col gap-4">
                            {gameid && (
                                <RankingAddButton
                                    gameid={gameid}
                                    cleartime={time}
                                    onSuccess={() => { setShowCongratulations(false); }}
                                />
                            )}
                            <button
                                onClick={() => { setShowCongratulations(false); }}
                                className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 font-bold"
                            >
                                閉じる
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* メインコンテンツエリア */}
            <div className="w-full my-2 bg-white py-5 px-2 md:px-5 rounded-xl shadow-lg relative">
                <QuizPageNav
                    gameid={gameid}
                    title={gameTitle}
                    heading="h2"
                    titleClassName="text-1xl text-slate-700 md:text-2xl lg:text-3xl"
                />

                {/* 地図エリア */}
                <div
                    ref={containerRef}
                    className={`relative w-full mx-auto mt-5 mb-2 rounded-2xl overflow-hidden shadow-2xl border border-slate-300/50 ${isWide ? 'aspect-square bg-[#CAEEFB] md:aspect-[1280/720] md:bg-[linear-gradient(135deg,#f0f9ff_0%,#e0f2fe_50%,#dbeafe_100%)]' : 'max-w-[640px] aspect-square'}`}
                    style={{
                        background: isWide ? undefined : 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #dbeafe 100%)',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.5)'
                    }}
                >
                    {/* ツールチップ */}
                    {tooltip.show && tooltip.district && tooltipPosition && (
                        <div
                            className="absolute z-50 text-white px-4 py-3 rounded-xl shadow-2xl whitespace-nowrap backdrop-blur-sm transition-all duration-200"
                            style={{
                                left: `${tooltipPosition.x}px`,
                                top: `${tooltipPosition.y}px`,
                                background: tooltip.isCorrect
                                    ? 'linear-gradient(135deg, #1e293b 0%, #334155 100%)'
                                    : 'linear-gradient(135deg, #475569 0%, #64748b 100%)',
                                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.2)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                animation: 'fadeIn 0.2s ease-out',
                                pointerEvents: 'none'
                            }}
                        >
                            {/* 漢字名：正解済みはそのまま、未正解は"？？？" */}
                            <div className={`font-bold text-base ${tooltip.isCorrect ? 'text-emerald-300' : 'text-slate-300'}`}>
                                {tooltip.isCorrect ? tooltip.district.id : '？？？'}
                            </div>
                            {/* ひらがな名：正解済みはそのまま、未正解は"？？？" */}
                            {getHiraganaName(tooltip.district) && (
                                <div className={`text-xs mt-1.5 ${tooltip.isCorrect ? 'text-emerald-200' : 'text-slate-400'}`}>
                                    {getMaskedText(getHiraganaName(tooltip.district), tooltip.isCorrect)}
                                </div>
                            )}
                        </div>
                    )}
                    <TransformWrapper
                        key={fillSquareFrame ? 'square-fill' : 'fit'}
                        ref={transformRef}
                        wheel={{ disabled: true }}
                        panning={{ velocityDisabled: true }}
                        initialScale={1}
                        centerOnInit={true}
                        limitToBounds={true}
                        minScale={1}
                        maxScale={maxMapScale}
                        zoomAnimation={{ size: 0 }}
                        alignmentAnimation={{ disabled: true }}
                        velocityAnimation={{ disabled: true }}
                        onTransformed={(_, state) => {
                            scheduleMapScale(state.scale);
                        }}
                    >
                        {/* ★ここから関数の形にする */}
                        {({ zoomIn, zoomOut, resetTransform }) => (
                            <>
                                {/* 1. ボタンコンテナ: relativeな親要素に対してabsoluteで配置 */}
                                <div className="absolute top-3 right-3 md:top-5 md:right-5 z-48 flex flex-col gap-1 transition-opacity duration-300">
                                    {/* 各ボタン：モダンなデザイン */}
                                    <button
                                        onClick={() => zoomIn()}
                                        className="opacity-80 w-8 h-8 md:w-12 md:h-12 bg-white border border-slate-200/50 rounded-xl shadow-lg flex items-center justify-center font-bold text-lg md:text-xl text-slate-700 hover:bg-white hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
                                        style={{
                                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                                        }}
                                    >
                                        +
                                    </button>

                                    <button
                                        onClick={() => zoomOut()}
                                        className="opacity-80 w-8 h-8 md:w-12 md:h-12 bg-white border border-slate-200/50 rounded-xl shadow-lg flex items-center justify-center font-bold text-lg md:text-xl text-slate-700 hover:bg-white hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
                                        style={{
                                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                                        }}
                                    >
                                        −
                                    </button>

                                    <button
                                        onClick={() => resetTransform()}
                                        className="opacity-80 w-8 h-8 md:w-12 md:h-12 bg-white border border-slate-200/50 rounded-xl shadow-lg flex items-center justify-center text-[9px] md:text-[11px] font-bold text-slate-600 hover:bg-white hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
                                        style={{
                                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                                        }}
                                    >
                                        RESET
                                    </button>

                                    <button
                                        type="button"
                                        onClick={focusUnansweredDistrict}
                                        disabled={!isGameStarted || isCleared}
                                        aria-label="未解答の区域へ移動"
                                        title="未解答の区域へ移動"
                                        className="opacity-80 w-8 h-8 md:w-12 md:h-12 bg-white border border-slate-200/50 rounded-xl shadow-lg flex items-center justify-center font-bold text-lg md:text-xl text-slate-700 hover:bg-white hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-default"
                                        style={{
                                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                                        }}
                                    >
                                        ？
                                    </button>
                                </div>

                                <TransformComponent
                                    wrapperStyle={{ width: '100%', height: '100%' }} // 表示する「窓」のサイズを固定
                                    contentStyle={fillSquareFrame
                                        ? { width: `${(100 * 1280) / 720}%`, height: '100%', maxWidth: 'none' }
                                        : { width: '100%', height: '100%' }} // 中身のベースサイズ
                                >
                                    <MapSvgHost svgMarkup={svgMarkup} />
                                </TransformComponent>
                            </>
                        )}
                    </TransformWrapper>
                </div>

                {/* 操作・統計エリア */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    {/* 入力欄 */}
                    <div className="flex gap-2 w-full max-w-full md:max-w-md px-2 md:px-0">
                        <input
                            ref={inputRef}
                            type="text"
                            placeholder={isSurrendered || isCleared ? "再挑戦は右のボタンを押してね" : isGameStarted ? "入力してEnterを押してね" : "開始を押してね"}
                            className="border-2 border-slate-300 rounded-lg px-4 py-2 grow focus:outline-none focus:border-blue-500 min-w-0"
                            disabled={!isGameStarted || isSurrendered}
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyPress={handleInputKeyPress}
                        />
                        <button
                            className={`font-bold px-6 py-2 rounded-lg transition shrink-0 ${showRetryButton
                                ? 'bg-green-500 text-white hover:bg-green-600'
                                : isGameStarted
                                    ? 'bg-blue-500 text-white hover:bg-blue-600'
                                    : 'bg-red-500 text-white hover:bg-red-600'
                                }`}
                            onClick={showRetryButton ? handleStart : (isGameStarted ? handleAnswer : handleStart)}
                            disabled={isSurrendered && !showRetryButton}
                        >
                            {showRetryButton ? '再挑戦' : (isGameStarted ? '回答' : '開始')}
                        </button>
                    </div>

                    {/* 統計数値 */}
                    <div className="flex gap-4 items-center text-slate-600">
                        <div>
                            <p className="text-[14px] uppercase tracking-widest text-slate-400">
                                経過時間
                            </p>
                            <p className="text-xl md:text-2xl font-mono font-bold">
                                {formatTime(time)}
                            </p>
                        </div>
                        <div>
                            <p className="text-[14px] uppercase tracking-widest text-slate-400">
                                正解数
                            </p>
                            <p className="text-xl md:text-2xl font-mono font-bold text-red-500">
                                {String(correctAnswers.length).padStart(2, '0')}/{districtIds.length}
                            </p>
                        </div>
                        {!isCleared && <button
                            className="bg-slate-500 text-white font-bold px-6 py-2 rounded-lg hover:bg-slate-600 transition shrink-0"
                            onClick={handleSurrender}
                            disabled={!isGameStarted || isCleared || isSurrendered}
                        >
                            降参
                        </button>
                        }
                        {(isCleared || isSurrendered) && (
                            <a
                                href={twitterShareUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-cyan-500 text-white font-bold px-6 py-2 rounded-lg hover:bg-cyan-600 transition shrink-0"
                            >
                                共有
                            </a>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white mt-8 mb-4 py-5 px-2 md:px-5 rounded-xl shadow-lg">
                <h3 className="lg:text-xl text-md font-extrabold text-slate-800 text-center">遊び方</h3>
                <p className="lg:text-base text-xs font-bold text-slate-600 w-fit mx-auto my-4 leading-loose">
                    ・「開始」をクリック後、地域名を入力してEnterキーを押すと正解かどうか判定されます。<br />
                    ・地域名はひらがなでも入力可能です。例：「新宿区」→「しんじゅくく」<br />
                    ・プレイ中に降参すると、未正解の地区が赤文字で表示されます。<br />
                    ・「？」を押すと、まだ答えていない区域へ移動します。もう一度押すと次の区域へ移ります。<br />
                    ・全問正解するとクリアになり、ランキング登録が可能になります。<br />
                    ・繰り返しプレイすることで記憶が定着し全問正解に近づきます。頑張ってください！
                </p>
            </div>
        </>
    );
};

const MapApp = ({ slug }) => {
    const [payload, setPayload] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;
        const loadSvg = svgModules[`../minigames/maps/${slug}.svg`];
        const loadData = dataModules[`../minigames/data/${slug}.json`];
        setPayload(null);
        setError(null);

        if (!loadSvg || !loadData) {
            setError('地図データを読み込めませんでした');
            return undefined;
        }

        Promise.all([loadSvg(), loadData()])
            .then(([svgMarkup, mod]) => {
                if (!cancelled) setPayload({ svgMarkup, data: mod.default });
            })
            .catch(() => {
                if (!cancelled) setError('地図データを読み込めませんでした');
            });

        return () => {
            cancelled = true;
        };
    }, [slug]);

    if (error) {
        return <p className="py-16 text-center text-[15px] text-[#4d4942]">{error}</p>;
    }

    if (!payload) {
        return <div className="flex min-h-[40vh] items-center justify-center font-bold text-[#4d4942]">Loading...</div>;
    }

    const { data, svgMarkup } = payload;
    const credit = data.credit || MAP_CREDITS[data.gameid] || (data.gameid === 'japan' ? '' : PREF_CREDIT);

    return (
        <>
            <MapAppGame
                key={slug}
                allDistricts={data.districts}
                svgMarkup={svgMarkup}
                gameTitle={data.gameTitle}
                gameid={data.gameid}
                isWide={data.isWide !== false}
            />
            {credit ? (
                <p className="mb-4 text-center text-[11px] text-[#4d4942]">{credit}</p>
            ) : null}
            <RecommendedGames key={slug} currentPath={`/${slug}`} />
        </>
    );
};

export default MapApp;