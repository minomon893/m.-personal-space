
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Plus,
  X,
  RotateCcw,
  Sparkles,
  ArrowLeft,
  Heart,
  Lock,
  Edit2,
  Trash2
} from "lucide-react";
import Link from "next/link";

const getSeasonTheme = () => {
  const month = new Date().getMonth() + 1;
  if (month >= 3 && month <= 5) return { name: "spring", colors: "from-[#FDF2F4] to-[#F9FDF9]", accent: "#D4A5A5", text: "#7A6363", glow: "rgba(212, 165, 165, 0.4)" };
  if (month >= 6 && month <= 8) return { name: "summer", colors: "from-[#F0F4F8] to-[#FFFFFF]", accent: "#9BB7D4", text: "#5F6F7A", glow: "rgba(155, 183, 212, 0.4)" };
  if (month >= 9 && month <= 11) return { name: "autumn", colors: "from-[#F5F2ED] to-[#EBE4D9]", accent: "#A68B6D", text: "#635A51", glow: "rgba(166, 139, 109, 0.4)" };
  return { name: "winter", colors: "from-[#EDF0F2] to-[#D9E1E8]", accent: "#7A8A99", text: "#535D66", glow: "rgba(122, 138, 153, 0.4)" };
};

const BINGO_EMOJIS = {
  "official-0": ["🌿", "☁️", "🍀"],
  "official-1": ["☀️", "🍞", "☕", "🌤️"],
  "official-2": ["🌙", "✨", "🕯️", "💤"],
  "official-3": ["🍵", "🧸", "🌱", "💭"],
  "default": ["🫧", "🕊️", "🍃", "✉️"]
};

const BINGO_MESSAGES = ["いい感じです。", "一列そろいましたね。", "いい調子です。"];

// 文字数に応じてフォントサイズを調整
const getCellFontSize = (text) => {
  const length = text.length;

  if (length <= 10) return "text-[11px]";
  if (length <= 20) return "text-[10px]";
  if (length <= 30) return "text-[9px]";
  return "text-[8px]";
};

const OFFICIAL_BINGOS = [
  { id: "official-0", title: "日々ンゴ", is_official: true, grid: ["起きる", "朝ごはん", "歩く", "できることから", "お風呂に入る", "髪ちゃんと乾かす", "夜ごはん", "明日すること確認", "寝る"] },
  { id: "official-1", title: "朝のゆとり日々ンゴ", is_official: true, grid: ["起きる時にうにゃーーと伸びをする", "朝ごはんにスープを飲む", "パンのにおいを嗅ぐ", "歯磨き後の歯を舌でなぞる", "朝シャワー", "目を瞑って太陽の方を見る", "触り心地で服を選ぶ", "BGMをかける", "窓を開ける。"] },
  { id: "official-2", title: "夜の癒やし日々ンゴ", is_official: true, grid: ["湯船につかる", "歌詞を見ながら１曲を聴いてみる", "いい香りのアイテムを使用する", "目の前にあるものをスケッチする", "余洗いをちゃんとしてみる", "誰かにボイスメッセージを送る", "夜散歩", "ベッドの上でストレッチをする", "セルフハグ＆よしよし"] },
  { id: "official-3", title: "セルフチェック日々ンゴ", is_official: true, grid: ["何時にどのくらい寝てる？", "食事の時間とバランスは？", "生理周期は？", "薬関連飲み忘れてない？", "音楽聞いてる？聞ける状況？", "何日学校行けてない？", "友達と話してる？話せそう？", "部屋の散らかり度は？", "やるべきことなにか減らせない？"] }
];

export default function BingoPage() {
  const [mounted, setMounted] = useState(false);
  const [theme] = useState(getSeasonTheme());
  const [bingos, setBingos] = useState(OFFICIAL_BINGOS);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [progress, setProgress] = useState(Array(9).fill(false));
  const [favorites, setFavorites] = useState([]);
  const [showIntro, setShowIntro] = useState(false);
  const [showReward, setShowReward] = useState(false);
  const [rewardText, setRewardText] = useState("");
  const [savedReward, setSavedReward] = useState("");
  const [bingoEffect, setBingoEffect] = useState(false);
  const [messageIdx, setMessageIdx] = useState(0);

  const [showCreate, setShowCreate] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newTitle, setNewTitle] = useState("");
  const [newGrid, setNewGrid] = useState(Array(9).fill(""));
  const [activeInputIdx, setActiveInputIdx] = useState(0);

  const [lockoutTime, setLockoutTime] = useState(null);
  const [timeLeft, setTimeLeft] = useState("");

  // 並び替え用：番号ではなくビンゴIDで管理
  const [draggingId, setDraggingId] = useState(null);

  const canSave = useMemo(() => {
    return newTitle.trim().length > 0 && newGrid.every(v => v.trim().length > 0);
  }, [newTitle, newGrid]);

  const currentBingo = bingos[selectedIdx];
  const isOfficial = currentBingo?.id.toString().startsWith("official-");

  useEffect(() => {
    setMounted(true);

    const savedBingos = JSON.parse(localStorage.getItem("user-bingos") || "[]");
    const savedFavs = JSON.parse(localStorage.getItem("bingo-favorites") || "[]");
    const savedOrder = JSON.parse(localStorage.getItem("bingo-order") || "[]");

    const allBingos = [...OFFICIAL_BINGOS, ...savedBingos];

    // 保存済みの並び順を復元
    if (savedOrder.length > 0) {
      allBingos.sort((a, b) => {
        const indexA = savedOrder.indexOf(a.id);
        const indexB = savedOrder.indexOf(b.id);

        if (indexA === -1 && indexB === -1) return 0;
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;

        return indexA - indexB;
      });
    }

    setBingos(allBingos);
    setFavorites(savedFavs);
  }, []);

  useEffect(() => {
    if (!currentBingo) return;

    const data = JSON.parse(localStorage.getItem(`progress-${currentBingo.id}`) || "null");

    if (data) {
      setProgress(data.checked);
    } else {
      setProgress(Array(9).fill(false));
    }

    const lockData = localStorage.getItem(`lock-${currentBingo.id}`);

    if (lockData) {
      setLockoutTime(parseInt(lockData, 10));
    } else {
      setLockoutTime(null);
    }

    const rewardData = localStorage.getItem(`reward-${currentBingo.id}`);

    if (rewardData) {
      setSavedReward(rewardData);
    } else {
      setSavedReward("");
    }
  }, [currentBingo]);

  useEffect(() => {
    if (!lockoutTime) return;

    const updateTimer = () => {
      const now = Date.now();
      const diff = lockoutTime - now;

      if (diff <= 0) {
        setLockoutTime(null);
        setTimeLeft("");
        localStorage.removeItem(`lock-${currentBingo?.id}`);
        localStorage.removeItem(`reward-${currentBingo?.id}`);
        setSavedReward("");
      } else {
        const h = Math.floor(diff / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${h}時間 ${m}分 ${s}秒`);
      }
    };

    updateTimer();
    const timerId = setInterval(updateTimer, 1000);

    return () => clearInterval(timerId);
  }, [lockoutTime, currentBingo?.id]);

  const checkBingoCount = (p) => {
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    return lines.filter(line => line.every(i => p[i])).length;
  };

  const toggleCell = (i) => {
    if (lockoutTime && lockoutTime > Date.now()) return;

    const newProgress = [...progress];
    const prevCount = checkBingoCount(progress);
    newProgress[i] = !newProgress[i];
    setProgress(newProgress);

    if (checkBingoCount(newProgress) > prevCount) {
      setBingoEffect(true);
      setMessageIdx((prev) => (prev + 1) % BINGO_MESSAGES.length);
      setTimeout(() => setBingoEffect(false), 3500);
    }

    if (newProgress.every(v => v)) {
      setTimeout(() => setShowReward(true), 1000);
    }

    localStorage.setItem(`progress-${currentBingo.id}`, JSON.stringify({
      checked: newProgress
    }));
  };

  const toggleFavorite = (e, text) => {
    e.stopPropagation();

    const newFavs = favorites.includes(text)
      ? favorites.filter(f => f !== text)
      : [...favorites, text];

    setFavorites(newFavs);
    localStorage.setItem("bingo-favorites", JSON.stringify(newFavs));
  };

  const handleSaveBingo = () => {
    const newBingo = {
      id: editingId || `custom-${Date.now()}`,
      title: newTitle.trim(),
      grid: newGrid.map(v => v.trim()),
      is_official: false
    };

    const updated = editingId
      ? bingos.map(b => b.id === editingId ? newBingo : b)
      : [...bingos, newBingo];

    setBingos(updated);
    localStorage.setItem("user-bingos", JSON.stringify(updated.filter(b => !b.is_official)));
    localStorage.setItem("bingo-order", JSON.stringify(updated.map(b => b.id)));

    resetForm();
  };

  // 削除確認後に実行する関数
  const handleDeleteBingo = () => {
    if (isOfficial || !currentBingo) return;

    const updated = bingos.filter(b => b.id !== currentBingo.id);

    setBingos(updated);
    localStorage.setItem("user-bingos", JSON.stringify(updated.filter(b => !b.is_official)));
    localStorage.setItem("bingo-order", JSON.stringify(updated.map(b => b.id)));

    localStorage.removeItem(`progress-${currentBingo.id}`);
    localStorage.removeItem(`lock-${currentBingo.id}`);
    localStorage.removeItem(`reward-${currentBingo.id}`);

    setShowDeleteConfirm(false);
    setSelectedIdx(0);
  };

  const resetForm = () => {
    setShowCreate(false);
    setEditingId(null);
    setNewTitle("");
    setNewGrid(Array(9).fill(""));
    setActiveInputIdx(0);
  };

  const insertFavorite = (text) => {
    const next = [...newGrid];
    next[activeInputIdx] = text.slice(0, 30);
    setNewGrid(next);

    if (activeInputIdx < 8) setActiveInputIdx(activeInputIdx + 1);
  };

  // ビンゴの並び替え
  const handleDragStart = (e, bingoId) => {
    setDraggingId(bingoId);

    // コピーではなく移動として扱う
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", bingoId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();

    // ドラッグ中のプラスアイコンを防ぐ
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = "move";
    }
  };

  const handleDrop = (e, targetId) => {
    e.preventDefault();
    e.stopPropagation();

    const sourceId = e.dataTransfer.getData("text/plain") || draggingId;

    if (!sourceId || sourceId === targetId) {
      setDraggingId(null);
      return;
    }

    const sourceIndex = bingos.findIndex(b => b.id === sourceId);
    const targetIndex = bingos.findIndex(b => b.id === targetId);

    if (sourceIndex === -1 || targetIndex === -1) {
      setDraggingId(null);
      return;
    }

    const updated = [...bingos];
    const [movedItem] = updated.splice(sourceIndex, 1);
    updated.splice(targetIndex, 0, movedItem);

    setBingos(updated);

    // 並び替え前に選択していたビンゴを維持
    const selectedId = currentBingo?.id;
    const newSelectedIndex = updated.findIndex(b => b.id === selectedId);

    if (newSelectedIndex !== -1) {
      setSelectedIdx(newSelectedIndex);
    }

    localStorage.setItem("bingo-order", JSON.stringify(updated.map(b => b.id)));

    setDraggingId(null);
  };

  const currentEmojis = useMemo(
    () => BINGO_EMOJIS[currentBingo?.id] || BINGO_EMOJIS["default"],
    [currentBingo]
  );

  return (
    <main className={`min-h-screen bg-gradient-to-b ${theme.colors} transition-colors duration-[2000ms] flex flex-col items-center overflow-hidden font-sans relative`}>
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {mounted && [...Array(10)].map((_, i) => (
          <motion.div
            key={`${selectedIdx}-${i}`}
            initial={{ top: -50, left: `${Math.random() * 100}%` }}
            animate={{ top: "110%", rotate: 360 }}
            transition={{ duration: 10 + Math.random() * 10, repeat: Infinity, delay: Math.random() * 10, ease: "linear" }}
            className="absolute text-2xl opacity-30"
          >
            {currentEmojis[i % currentEmojis.length]}
          </motion.div>
        ))}
      </div>

      <div className="w-full flex justify-between items-center px-6 pt-8 z-50">
        <Link href="/menu" className="px-4 py-2 bg-white/40 backdrop-blur-md rounded-full border border-white/60 text-stone-500 hover:bg-white transition-all shadow-sm flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
          <ArrowLeft size={18} /> Back to Menu
        </Link>
        <button onClick={() => setShowIntro(true)} className="p-3 bg-white/40 backdrop-blur-md rounded-full border border-white/60 text-stone-500 hover:bg-white transition-all shadow-sm">
          <BookOpen size={18} />
        </button>
      </div>

      <div className="w-full z-40 pt-4 pb-4 px-6 text-center">
        <h1 className="w-full text-center text-xl font-light tracking-[0.4em] opacity-80 mb-6" style={{ color: theme.text }}>
          日々ンゴ
        </h1>

        <div className="flex justify-center gap-3 overflow-x-auto no-scrollbar pb-2 snap-x max-w-md mx-auto">
          {bingos.map((b, i) => (
            <motion.button
              key={b.id}
              draggable
              onDragStart={(e) => handleDragStart(e, b.id)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, b.id)}
              onDragEnd={() => setDraggingId(null)}
              onClick={() => setSelectedIdx(i)}
              className={`min-w-[110px] px-4 py-2.5 rounded-2xl border transition-all duration-500 snap-center text-center cursor-grab active:cursor-grabbing ${
                selectedIdx === i
                  ? "bg-white shadow-lg border-white scale-105"
                  : "bg-white/20 border-transparent opacity-40 scale-95"
              } ${draggingId === b.id ? "opacity-30" : ""}`}
            >
              <p className="text-[10px] font-bold truncate opacity-80" style={{ color: theme.text }}>
                {b.title}
              </p>
            </motion.button>
          ))}
        </div>
        <p className="text-[9px] text-stone-400 mt-1 tracking-widest">
          タブをドラッグして並び替えできます
        </p>
      </div>

      <div className="flex-1 w-full max-w-sm px-6 pt-4 pb-20 z-10 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {currentBingo && (
            <motion.div
              key={currentBingo.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="w-full aspect-square grid grid-cols-3 grid-rows-3 gap-4 relative"
            >

              {lockoutTime && lockoutTime > Date.now() && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-stone-900/40 backdrop-blur-sm">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white/95 p-10 w-full max-w-sm rounded-[3rem] shadow-2xl border border-stone-100 text-center flex flex-col items-center"
                  >
                    <Lock className="text-stone-400 mb-4" size={32} />
                    <p className="text-sm font-bold tracking-widest mb-2" style={{ color: theme.text }}>
                      今はご褒美タイムです。
                    </p>
                    {savedReward && (
                      <p className="text-[11px] text-stone-500 font-medium mb-4 bg-stone-50 px-4 py-2 rounded-xl border border-stone-100">
                        ご褒美：{savedReward}
                      </p>
                    )}
                    <p className="text-stone-400 text-[12px] font-mono tracking-wider">
                      次のプレイまで: {timeLeft}
                    </p>
                  </motion.div>
                </div>
              )}

              {currentBingo.grid.map((text, i) => (
                <motion.div
                  key={i}
                  whileTap={(!lockoutTime || lockoutTime <= Date.now()) ? { scale: 0.94 } : {}}
                  onClick={() => toggleCell(i)}
                  className={`relative min-w-0 min-h-0 aspect-square overflow-hidden p-2 flex items-center justify-center text-center border transition-all duration-700 rounded-[2rem] cursor-pointer ${
                    progress[i]
                      ? "bg-black/[0.05] border-transparent text-stone-300 shadow-inner"
                      : "bg-white/80 border-white shadow-xl text-stone-600"
                  }`}
                >
                  <button
                    onClick={(e) => toggleFavorite(e, text)}
                    className="absolute top-3 right-3 z-20"
                  >
                    <Heart size={14} className={favorites.includes(text) ? "fill-red-300 text-red-400" : "text-stone-300 opacity-60"} />
                  </button>
                  <span className={`relative z-10 font-medium px-1 leading-tight break-words whitespace-pre-wrap ${getCellFontSize(text)}`}>
                    {text}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="h-16 mt-8 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {bingoEffect && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center gap-1 text-sm italic font-serif"
                style={{ color: theme.text }}
              >
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="animate-pulse" />
                  <span>{BINGO_MESSAGES[messageIdx]}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-auto flex flex-wrap justify-center gap-6">
          <button
            onClick={() => { resetForm(); setShowCreate(true); }}
            className="flex items-center gap-2 text-[10px] text-stone-400 hover:text-stone-600 transition-colors tracking-[0.2em] uppercase"
          >
            <Plus size={12} /> New
          </button>

          {!isOfficial && (
            <>
              <button
                onClick={() => {
                  setEditingId(currentBingo.id);
                  setNewTitle(currentBingo.title);
                  setNewGrid([...currentBingo.grid]);
                  setShowCreate(true);
                }}
                className="flex items-center gap-2 text-[10px] text-stone-400 hover:text-stone-600 transition-colors tracking-[0.2em] uppercase"
              >
                <Edit2 size={12} /> Edit
              </button>

              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="flex items-center gap-2 text-[10px] text-red-300 hover:text-red-400 transition-colors tracking-[0.2em] uppercase"
              >
                <Trash2 size={12} /> Delete
              </button>
            </>
          )}

          <button
            onClick={() => {
              if (confirm("進捗をリセットしますか？")) {
                localStorage.removeItem(`progress-${currentBingo.id}`);
                setProgress(Array(9).fill(false));
              }
            }}
            className="flex items-center gap-2 text-[10px] transition-colors tracking-[0.2em] uppercase text-stone-400 hover:text-stone-600"
          >
            <RotateCcw size={12} /> Reset
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-stone-900/20 backdrop-blur-xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white/95 w-full max-w-sm rounded-[2.5rem] shadow-2xl relative border border-white overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-8 overflow-y-auto no-scrollbar">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-sm font-bold tracking-widest" style={{ color: theme.text }}>
                    {editingId ? "日々ンゴを編集" : "オリジナル日々ンゴ"}
                  </h3>
                  <button onClick={resetForm} className="text-stone-400">
                    <X size={20} />
                  </button>
                </div>

                <div className="mb-4 p-4 bg-stone-50 rounded-2xl border border-stone-200">
                  <p className="text-[9px] text-stone-400 uppercase tracking-widest mb-2">
                    Title
                  </p>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="タイトルを入力"
                    className="w-full bg-transparent border-none text-[12px] outline-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 mb-6">
                  {newGrid.map((val, i) => {
                    const rows = Math.max(1, Math.min(4, Math.ceil(val.length / 8)));
                    const fontSize = getCellFontSize(val);

                    return (
                      <div
                        key={i}
                        className={`aspect-square min-w-0 relative rounded-xl border bg-white flex items-center justify-center overflow-hidden ${
                          activeInputIdx === i
                            ? "border-stone-400 ring-1 ring-stone-100"
                            : "border-stone-100"
                        }`}
                      >
                        <textarea
                          rows={rows}
                          maxLength={30}
                          onFocus={() => setActiveInputIdx(i)}
                          value={val}
                          onChange={(e) => {
                            const next = [...newGrid];
                            next[i] = e.target.value.slice(0, 30);
                            setNewGrid(next);
                          }}
                          placeholder=""
                          className={`w-full max-h-full px-2 bg-transparent resize-none outline-none text-center leading-[1.4] overflow-y-auto break-words ${fontSize}`}
                          style={{
                            height: `${rows * 1.4}em`,
                            minHeight: "1.4em"
                          }}
                        />
                      </div>
                    );
                  })}
                </div>

                <p className="text-[9px] text-stone-300 text-right -mt-4 mb-5">
                  各マス最大30文字
                </p>

                <div className="mb-8">
                  <p className="text-[9px] text-stone-400 mb-3 tracking-widest uppercase flex items-center gap-2">
                    <Heart size={10} className="fill-stone-300 text-stone-300" /> Favorites
                  </p>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1 no-scrollbar">
                    {favorites.length > 0 ? (
                      favorites.map((fav, idx) => (
                        <button
                          key={idx}
                          onClick={() => insertFavorite(fav)}
                          className="px-3 py-1.5 bg-stone-50 hover:bg-stone-100 border border-stone-100 rounded-full text-[10px] text-stone-500"
                        >
                          {fav}
                        </button>
                      ))
                    ) : (
                      <p className="text-[10px] text-stone-300 italic">
                        お気に入りはまだありません
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={handleSaveBingo}
                  disabled={!canSave}
                  className="w-full py-4 rounded-2xl text-white text-[12px] font-bold tracking-widest shadow-lg transition-all active:scale-95 disabled:bg-stone-200"
                  style={{
                    backgroundColor: !canSave ? "#e5e7eb" : "#D77D8D"
                  }}
                >
                  {editingId ? "更新する" : "保存してはじめる"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showIntro && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-stone-900/10 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white/95 w-full max-w-sm rounded-[2.5rem] shadow-2xl relative border border-white overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-8 overflow-y-auto no-scrollbar">
                <h3 className="text-sm font-bold mb-6 tracking-widest text-center" style={{ color: theme.text }}>
                  📖 日々ンゴについて
                </h3>

                <div className="text-[11px] leading-[2] text-stone-500 font-light space-y-6">
                  <p className="text-center">
                    日々ンゴは、<br/>
                    小さな行動を3×3に並べたビンゴです。<br/><br/>
                    その日の気分や状態に合わせて選びます。
                  </p>

                  <div className="space-y-2">
                    <p className="font-bold border-b border-stone-100 pb-1">1. 日々ンゴを選ぶ</p>
                    <p>その時の状態に近いものを選びます。</p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-bold border-b border-stone-100 pb-1">2. マスを押す</p>
                    <p>マスを押すと、その行動が記録されます。</p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-bold border-b border-stone-100 pb-1">3. 一列そろう</p>
                    <p>縦・横・斜めで一列そろうと、<br/>小さな演出が表示されます。</p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-bold border-b border-stone-100 pb-1">4. 全マス埋まる</p>
                    <p>9マスすべて埋まると、<br/>ご褒美を入力する画面が表示されます。</p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-bold border-b border-stone-100 pb-1">お気に入り</p>
                    <p>マス右上の♡で保存できます。作成時に利用可能です。</p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-bold border-b border-stone-100 pb-1">オリジナル日々ンゴ</p>
                    <p>自分で作成・編集・削除が可能です。</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowIntro(false)}
                className="w-full py-5 bg-stone-50 text-[10px] font-bold tracking-widest text-stone-400 border-t border-stone-100"
              >
                閉じる
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRMATION */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            key="delete-confirm-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-stone-900/50 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.35 }}
              className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl border border-white p-9 text-center"
            >
              <div className="text-3xl mb-5">🍃</div>

              <h3
                className="text-sm font-bold tracking-widest mb-4"
                style={{ color: theme.text }}
              >
                この日々ンゴを手放しますか？
              </h3>

              <p className="text-[10px] leading-[2] text-stone-400 mb-8">
                作った日々ンゴと、これまでの記録が削除されます。<br />
                この操作は元に戻せません。
              </p>

              <div className="flex flex-col gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="w-full py-4 rounded-2xl bg-stone-50 text-stone-500 text-[11px] font-bold tracking-widest hover:bg-stone-100 transition"
                >
                  やっぱり残しておく
                </button>

                <button
                  onClick={handleDeleteBingo}
                  className="w-full py-4 rounded-2xl text-white text-[11px] font-bold tracking-widest transition hover:opacity-80"
                  style={{ backgroundColor: theme.accent }}
                >
                  手放す
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReward && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-stone-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-10 w-full max-w-sm rounded-[3rem] shadow-2xl border border-stone-100 text-center"
            >
              <Sparkles className="mx-auto mb-6 text-yellow-400" size={32} />

              <h2 className="text-lg font-light mb-2" style={{ color: theme.text }}>
                全マス達成しましたね。<br/>ご褒美は何にしますか？
              </h2>

              <input
                type="text"
                value={rewardText}
                onChange={(e) => setRewardText(e.target.value)}
                placeholder="例：美味しいアイスを食べる"
                className="w-full bg-stone-50 border-none rounded-2xl px-5 py-4 text-[12px] mb-8 outline-none"
              />

              <button
  disabled={!rewardText.trim()}
  onClick={() => {
    const trimmedReward = rewardText.trim();
    setShowReward(false);
    setSavedReward(trimmedReward);
    setRewardText("");

    localStorage.setItem(`reward-${currentBingo.id}`, trimmedReward);
    localStorage.removeItem(`progress-${currentBingo.id}`);
    setProgress(Array(9).fill(false));

    const unlockAt = Date.now() + 24 * 60 * 60 * 1000;
    localStorage.setItem(`lock-${currentBingo.id}`, unlockAt.toString());
    setLockoutTime(unlockAt);
  }}
  className="w-full py-4 rounded-2xl text-white text-[12px] font-bold shadow-lg transition-all disabled:opacity-100 disabled:cursor-not-allowed"
  style={{
    backgroundColor: rewardText.trim() ? theme.accent : "#E5E7EB"
  }}
>
  入力を完了する
</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
