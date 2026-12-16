
"use client";

export const dynamic = "force-dynamic";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Scroll, Sparkles, Bird, Plus, Download, Upload, Trash2, Pencil, X, Check } from "lucide-react";

const originalPoems = [
  { text: "その水に馴染めている魚は、その水について考えない。その水に馴染めない魚だけが、その水について考え続けるのだ。", author: "武田砂鉄「べつに怒ってない」" },
  { text: "和して同ぜず", author: "論語" },
  { text: "他人の幸せは自分の不幸じゃない", author: "KUPPIE’S music" },
  { text: "歩くって少し止まるとかきますし、立ち止まる日もあなたの一歩。", author: "Unknown" },
  { text: "生き方そのものを夢にする生き方もある。", author: "魔法少女まどか☆マギカ" },
  { text: "98%の信頼", author: "渡辺和子「置かれた場所で咲きなさい」" },
  { text: "筋の通った遅さ", author: "岡潔" },
  { text: "Eat Well, Live Well.\n\n(よく食べ、よく生きる。)", author: "味の素株式会社" },
  { text: "Love is like a fart, if you push it, it's probably shit.\n\n(愛は屁のようなもの。無理に押し出そうとすれば、それはきっと糞である。)", author: "Unknown" },
  { text: "自分にしてもらいたいように、人に対してもせよ", author: "黄金律" },
  { text: "Good enough mother\n\n（ほどよい母親）", author: "DONALD WINNICOTT" },
  { text: "あー、、、このまま一生ヒマでいたいな、、、\n私ヒマが好き、、、", author: "さくらももこ" },
  { text: "Never take a person's dignity: it is worth everything to them, and nothing to you.\n\n(他人の尊厳を奪ってはいけない。それは彼らにとってのすべてであり、あなたにとっては無価値なものなのだから。)", author: "Frank Barron" },
  { text: "気づいた分だけ、世界は愛おしくなる。", author: "グッデイCM" },
  { text: "Garbage can", author: "言葉遊び" },
  { text: "理解することと感情が動かないことは必ずしも同じではない。", author: "Chappy" },
  { text: "Thank you for trying!\n\n（挑戦してくれてありがとう！)", author: "育児の定番フレーズ" },
  { text: "不自由と不幸はイコールじゃない。哀れに思われる理由はないよ。", author: "鋼の錬金術師 / アルフォンス" },
  { text: "今日の空振りは明日への素振り", author: "MOROHA" },
];

const scrollPositions = [
  { left: 13, top: 12, size: 25, rotate: -18, duration: 7, delay: 0 },
  { left: 67, top: 8, size: 21, rotate: 25, duration: 9, delay: -3 },
  { left: 39, top: 20, size: 29, rotate: 12, duration: 8, delay: -5 },
  { left: 78, top: 31, size: 24, rotate: -30, duration: 10, delay: -2 },
  { left: 18, top: 38, size: 20, rotate: 35, duration: 8, delay: -4 },
  { left: 51, top: 43, size: 27, rotate: -12, duration: 11, delay: -6 },
  { left: 31, top: 55, size: 23, rotate: 20, duration: 9, delay: -1 },
  { left: 73, top: 59, size: 28, rotate: -25, duration: 7, delay: -4 },
  { left: 10, top: 70, size: 26, rotate: 15, duration: 10, delay: -7 },
  { left: 45, top: 75, size: 21, rotate: -35, duration: 8, delay: -3 },
  { left: 82, top: 79, size: 24, rotate: 28, duration: 9, delay: -5 },
  { left: 59, top: 88, size: 22, rotate: -10, duration: 11, delay: -2 },
];

const STORAGE_KEY = "free-a-poem-daily";
const LIBRARY_KEY = "free-a-poem-library";

const getToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const makeId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export default function PoemPage() {
  const [poem, setPoem] = useState(null);
  const [dailyPoem, setDailyPoem] = useState(null);
  const [isOpening, setIsOpening] = useState(false);
  const [hasDrawnToday, setHasDrawnToday] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [selectedScroll, setSelectedScroll] = useState(null);

  const [customPoems, setCustomPoems] = useState([]);
  const [enabledOriginalIds, setEnabledOriginalIds] = useState(
    originalPoems.map((_, i) => i)
  );

  const [newText, setNewText] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editAuthor, setEditAuthor] = useState("");
  const [showOriginals, setShowOriginals] = useState(false);
  const [showMyPoems, setShowMyPoems] = useState(true);
  const [message, setMessage] = useState("");

  // 保存データの読み込み
  useEffect(() => {
    try {
      const savedLibrary = localStorage.getItem(LIBRARY_KEY);

      if (savedLibrary) {
        const parsed = JSON.parse(savedLibrary);

        if (Array.isArray(parsed.customPoems)) {
          setCustomPoems(parsed.customPoems);
        }

        if (Array.isArray(parsed.enabledOriginalIds)) {
          setEnabledOriginalIds(
            parsed.enabledOriginalIds.filter(
              (id) => Number.isInteger(id) && id >= 0 && id < originalPoems.length
            )
          );
        }
      }

      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (parsed.date === getToday() && parsed.poem) {
          setDailyPoem(parsed.poem);
          setPoem(parsed.poem);
          setHasDrawnToday(true);
          setSelectedScroll(parsed.scrollIndex);
        }
      }
    } catch (err) {
      console.error("Storage error:", err);
    }

    setIsReady(true);
  }, []);

  const saveLibrary = (nextCustomPoems, nextEnabledIds) => {
    try {
      localStorage.setItem(
        LIBRARY_KEY,
        JSON.stringify({
          customPoems: nextCustomPoems,
          enabledOriginalIds: nextEnabledIds,
        })
      );
    } catch (err) {
      console.error("Library save error:", err);
      setMessage("保存できませんでした。ブラウザの保存容量を確認してください。");
    }
  };

  // 言葉を追加
  const addPoem = () => {
    const text = newText.trim();
    if (!text) return;

    const next = [
      ...customPoems,
      {
        id: makeId(),
        text,
        author: newAuthor.trim() || "Unknown",
      },
    ];

    setCustomPoems(next);
    saveLibrary(next, enabledOriginalIds);
    setNewText("");
    setNewAuthor("");
    setMessage("Your words have been saved.");
  };

  // 編集開始
  const startEditing = (item) => {
    setEditingId(item.id);
    setEditText(item.text);
    setEditAuthor(item.author || "");
  };

  // 編集保存
  const saveEdit = () => {
    if (!editText.trim()) return;

    const next = customPoems.map((item) =>
      item.id === editingId
        ? {
            ...item,
            text: editText.trim(),
            author: editAuthor.trim() || "Unknown",
          }
        : item
    );

    setCustomPoems(next);
    saveLibrary(next, enabledOriginalIds);
    setEditingId(null);
    setMessage("Your words have been updated.");
  };

  // 削除
  const deletePoem = (id) => {
    const next = customPoems.filter((item) => item.id !== id);
    setCustomPoems(next);
    saveLibrary(next, enabledOriginalIds);

    if (editingId === id) {
      setEditingId(null);
    }

    setMessage("The word has been removed.");
  };

  // 既存の言葉のオン・オフ
  const toggleOriginal = (index) => {
    const next = enabledOriginalIds.includes(index)
      ? enabledOriginalIds.filter((id) => id !== index)
      : [...enabledOriginalIds, index];

    setEnabledOriginalIds(next);
    saveLibrary(customPoems, next);
  };

  // 既存の言葉を一括オン・オフ
  const toggleAllOriginals = (enabled) => {
    const next = enabled ? originalPoems.map((_, i) => i) : [];
    setEnabledOriginalIds(next);
    saveLibrary(customPoems, next);
  };

  // エクスポート
  const exportPoems = () => {
    const data = {
      format: "free-a-poem",
      version: 1,
      exportedAt: new Date().toISOString(),
      customPoems,
      enabledOriginalIds,
    };

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `free-a-poem-backup-${getToday()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setMessage("Your words have been exported.");
  };

  // インポート
  const importPoems = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const content = await file.text();
      const data = JSON.parse(content);

      if (
        data.format !== "free-a-poem" ||
        !Array.isArray(data.customPoems)
      ) {
        throw new Error("Invalid backup file");
      }

      const validPoems = data.customPoems.filter(
        (item) =>
          item &&
          typeof item.text === "string" &&
          item.text.trim().length > 0
      );

      const existingKeys = new Set(
        customPoems.map(
          (item) => `${item.text.trim()}|||${(item.author || "").trim()}`
        )
      );

      const imported = validPoems
        .filter((item) => {
          const key = `${item.text.trim()}|||${(item.author || "").trim()}`;
          if (existingKeys.has(key)) return false;
          existingKeys.add(key);
          return true;
        })
        .map((item) => ({
          id: makeId(),
          text: item.text.trim(),
          author: (item.author || "Unknown").trim(),
        }));

      const nextCustomPoems = [...customPoems, ...imported];

      let nextEnabledIds = enabledOriginalIds;

      if (Array.isArray(data.enabledOriginalIds)) {
        nextEnabledIds = data.enabledOriginalIds.filter(
          (id) => Number.isInteger(id) && id >= 0 && id < originalPoems.length
        );
      }

      setCustomPoems(nextCustomPoems);
      setEnabledOriginalIds(nextEnabledIds);
      saveLibrary(nextCustomPoems, nextEnabledIds);

      setMessage(
        `${imported.length} new word(s) imported.`
      );
    } catch (err) {
      console.error("Import error:", err);
      setMessage("Could not import this file. Please check the JSON file.");
    }

    event.target.value = "";
  };

  const pullPoem = () => {
    if (!isReady || isOpening) return;

    if (hasDrawnToday) {
      if (!poem && dailyPoem) {
        setPoem(dailyPoem);
      }
      return;
    }

    const availableOriginals = enabledOriginalIds.map(
      (index) => ({
        ...originalPoems[index],
        source: "original",
      })
    );

    const availableCustom = customPoems.map((item) => ({
      ...item,
      source: "custom",
    }));

    const availablePoems = [
      ...availableOriginals,
      ...availableCustom,
    ];

    if (availablePoems.length === 0) {
      setMessage("Please turn on or add at least one word.");
      return;
    }

    const randomScroll = Math.floor(
      Math.random() * scrollPositions.length
    );

    const randomIndex = Math.floor(
      Math.random() * availablePoems.length
    );

    const randomPoem = availablePoems[randomIndex];

    const selectedPoem = {
      text: randomPoem.text || "言葉が見つかりませんでした。",
      author: randomPoem.author || "Unknown",
    };

    setSelectedScroll(randomScroll);
    setIsOpening(true);
    setHasDrawnToday(true);
    setDailyPoem(selectedPoem);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          date: getToday(),
          poem: selectedPoem,
          scrollIndex: randomScroll,
        })
      );
    } catch (err) {
      console.error("Storage error:", err);
    }

    setTimeout(() => {
      setPoem(selectedPoem);
      setIsOpening(false);
    }, 1800);
  };

  const enabledCount = enabledOriginalIds.length + customPoems.length;

  return (
    <div className={`min-h-screen p-8 transition-colors duration-[1500ms] ${poem ? 'bg-[#D1D5DB]' : 'bg-[#9CA3AF]'}`}>
      <div className="max-w-md mx-auto h-[90vh] flex flex-col relative">

        <Link href="/menu" className="text-[10px] tracking-[0.3em] font-bold opacity-40 uppercase flex items-center gap-2 mb-8 hover:opacity-100 transition-all text-[#4F5D6B]">
          <ArrowLeft size={12} /> Back to Menu
        </Link>

        <header className="mb-12 text-center space-y-3 text-[#4F5D6B]">
          <h1 className="text-[13px] font-bold tracking-[0.2em] opacity-80">Free a poem</h1>
          <p className="text-[11px] leading-relaxed opacity-50 font-light tracking-wide">
            鳥かごの中に眠る言葉たちが、<br />
            今のあなたに必要な一節を届けてくれます。
          </p>
        </header>

        {/* 鳥かごエリア */}
        <div className="flex-1 flex flex-col items-center justify-center relative">
          <div className="relative w-64 h-[26rem] group">

            <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex flex-col items-center">
              <div className="w-8 h-8 border-[3px] border-[#4F5D6B]/30 rounded-full" />
              <div className="w-[3px] h-6 bg-gradient-to-b from-[#4F5D6B]/40 to-transparent" />
            </div>

            <div className="birdcage-body relative w-full h-full border-[2.5px] border-[#4F5D6B]/60 rounded-t-[12rem] rounded-b-lg overflow-hidden bg-gradient-to-b from-white/10 to-[#4F5D6B]/10 backdrop-blur-[4px]">

              <div className="absolute inset-0 wire-grid opacity-25" />

              <div className="absolute top-[45%] left-0 w-full h-[1.5px] bg-[#4F5D6B]/20" />

              <Bird size={28} className="absolute top-[42%] left-1/2 -translate-x-1/2 opacity-10 text-[#4F5D6B]" />

              {scrollPositions.map((item, i) => (
                <div
                  key={i}
                  className="absolute"
                  style={{
                    left: `${item.left}%`,
                    top: `${item.top}%`,
                    zIndex: selectedScroll === i ? 10 : 1
                  }}
                >
                  <Scroll
                    size={item.size}
                    className={`text-[#C2B280] opacity-60 ${
                      isOpening && selectedScroll === i
                        ? "animate-float-out"
                        : "animate-drift"
                    }`}
                    style={{
                      "--rotation": `${item.rotate}deg`,
                      animationDuration: isOpening && selectedScroll === i
                        ? "1.8s"
                        : `${item.duration}s`,
                      animationDelay: isOpening && selectedScroll === i
                        ? "0s"
                        : `${item.delay}s`
                    }}
                  />
                </div>
              ))}

              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  onClick={pullPoem}
                  disabled={!isReady || isOpening}
                  className="z-20 px-10 py-4 bg-[#4F5D6B]/90 text-[#E6E1CF] rounded-sm text-[11px] font-bold tracking-[0.4em] shadow-2xl hover:bg-[#4F5D6B] active:scale-95 transition-all disabled:cursor-default"
                >
                  {!isReady
                    ? ""
                    : isOpening
                    ? ""
                    : hasDrawnToday
                    ? "Read again"
                    : "Free a poem"}
                </button>
              </div>
            </div>
          </div>

          {/* ポエム表示エリア */}
          {poem && (
            <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none p-4">
              <div
                className="w-full max-w-[320px] animate-scroll-unroll pointer-events-auto"
                onClick={() => setPoem(null)}
              >
                <div className="bg-[#F4F1E1] border-y border-[#C2B280]/40 p-10 shadow-[0_20px_50px_rgba(0,0,0,0.3)] relative border-x-[12px] border-x-[#C2B280]/15 rounded-sm cursor-pointer hover:scale-[1.02] transition-transform">

                  <Sparkles className="absolute top-3 right-4 opacity-20 text-[#C2B280]" size={22} />

                  <p className="text-[15px] font-serif italic leading-relaxed mb-8 text-[#2D363F] whitespace-pre-wrap">
                    {poem.text}
                  </p>

                  <div className="flex justify-end pt-4 border-t border-[#4F5D6B]/10">
                    <p className="text-[9px] font-bold tracking-[0.2em] uppercase opacity-60 text-[#4F5D6B]">
                      {poem.author}
                    </p>
                  </div>

                  <p className="text-[8px] text-center tracking-[0.2em] opacity-30 mt-6 text-[#4F5D6B]">
                    ONE POEM A DAY
                  </p>

                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 言葉の管理エリア */}
      <section className="max-w-md mx-auto mt-16 pb-16 text-[#4F5D6B]">

        <div className="border-t border-[#4F5D6B]/20 pt-8 mb-8">
          <p className="text-[9px] tracking-[0.3em] font-bold opacity-50 text-center mb-2">
            YOUR LITTLE LIBRARY
          </p>
          <h2 className="text-center text-sm tracking-[0.2em] font-bold">
            Words to keep
          </h2>
          <p className="text-center text-[10px] opacity-50 mt-2">
            {enabledCount} words available for today's draw
          </p>
        </div>

        {/* 自分の言葉を追加 */}
        <div className="bg-white/20 border border-white/20 rounded-sm p-5 mb-5">
          <h3 className="text-[10px] tracking-[0.2em] font-bold mb-4 flex items-center gap-2">
            <Plus size={13} /> ADD YOUR WORDS
          </h3>

          <textarea
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="言葉を書いてね..."
            rows={3}
            className="w-full bg-white/30 border border-[#4F5D6B]/15 rounded-sm p-3 text-xs text-[#2D363F] placeholder:text-[#4F5D6B]/40 outline-none focus:border-[#4F5D6B]/50 resize-y"
          />

          <input
            value={newAuthor}
            onChange={(e) => setNewAuthor(e.target.value)}
            placeholder="出典・作者（任意）"
            className="w-full mt-2 bg-white/30 border border-[#4F5D6B]/15 rounded-sm p-3 text-xs text-[#2D363F] placeholder:text-[#4F5D6B]/40 outline-none focus:border-[#4F5D6B]/50"
          />

          <button
            onClick={addPoem}
            disabled={!newText.trim()}
            className="mt-3 w-full py-3 bg-[#4F5D6B]/90 text-[#E6E1CF] text-[10px] tracking-[0.2em] font-bold rounded-sm hover:bg-[#4F5D6B] disabled:opacity-30 transition-all"
          >
            SAVE WORD
          </button>
        </div>

        {/* 自分の言葉一覧 */}
        <div className="border border-[#4F5D6B]/15 rounded-sm mb-5">
          <button
            onClick={() => setShowMyPoems(!showMyPoems)}
            className="w-full flex items-center justify-between p-4 text-[10px] tracking-[0.15em] font-bold"
          >
            <span>MY WORDS ({customPoems.length})</span>
            <span>{showMyPoems ? "−" : "+"}</span>
          </button>

          {showMyPoems && (
            <div className="px-4 pb-4 space-y-3">
              {customPoems.length === 0 && (
                <p className="text-[10px] opacity-40 text-center py-4">
                  まだ言葉が登録されていません。
                </p>
              )}

              {customPoems.map((item) => (
                <div key={item.id} className="bg-white/20 p-3 rounded-sm">
                  {editingId === item.id ? (
                    <div>
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        rows={3}
                        className="w-full bg-white/40 border border-[#4F5D6B]/20 p-2 text-xs text-[#2D363F] outline-none resize-y"
                      />
                      <input
                        value={editAuthor}
                        onChange={(e) => setEditAuthor(e.target.value)}
                        placeholder="出典・作者"
                        className="w-full mt-2 bg-white/40 border border-[#4F5D6B]/20 p-2 text-xs text-[#2D363F] outline-none"
                      />
                      <div className="flex justify-end gap-3 mt-3">
                        <button onClick={() => setEditingId(null)} className="text-[10px] opacity-50">
                          <X size={15} />
                        </button>
                        <button onClick={saveEdit} className="text-[10px]">
                          <Check size={15} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs leading-relaxed whitespace-pre-wrap text-[#2D363F]">
                        {item.text}
                      </p>
                      <div className="flex justify-between items-center mt-3 pt-2 border-t border-[#4F5D6B]/10">
                        <span className="text-[9px] opacity-50">{item.author}</span>
                        <div className="flex gap-3">
                          <button onClick={() => startEditing(item)} className="opacity-50 hover:opacity-100">
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => deletePoem(item.id)} className="opacity-50 hover:opacity-100">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 最初から入っている言葉のオン・オフ */}
        <div className="border border-[#4F5D6B]/15 rounded-sm mb-5">
          <button
            onClick={() => setShowOriginals(!showOriginals)}
            className="w-full flex items-center justify-between p-4 text-[10px] tracking-[0.15em] font-bold"
          >
            <span>ORIGINAL WORDS ({enabledOriginalIds.length}/{originalPoems.length})</span>
            <span>{showOriginals ? "−" : "+"}</span>
          </button>

          {showOriginals && (
            <div className="px-4 pb-4">
              <div className="flex justify-end gap-4 mb-3">
                <button
                  onClick={() => toggleAllOriginals(true)}
                  className="text-[9px] underline opacity-60"
                >
                  Turn all on
                </button>
                <button
                  onClick={() => toggleAllOriginals(false)}
                  className="text-[9px] underline opacity-60"
                >
                  Turn all off
                </button>
              </div>

              <div className="space-y-2">
                {originalPoems.map((item, index) => {
                  const enabled = enabledOriginalIds.includes(index);

                  return (
                    <label
                      key={index}
                      className={`flex items-start gap-3 p-3 rounded-sm cursor-pointer transition-all ${
                        enabled ? "bg-white/25" : "opacity-40"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={() => toggleOriginal(index)}
                        className="mt-1 accent-[#4F5D6B]"
                      />
                      <span className="flex-1 min-w-0">
                        <span className="block text-[11px] leading-relaxed whitespace-pre-wrap">
                          {item.text}
                        </span>
                        <span className="block text-[9px] opacity-50 mt-1">
                          {item.author}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* インポート・エクスポート */}
        <div className="bg-white/20 border border-white/20 rounded-sm p-5">
          <h3 className="text-[10px] tracking-[0.2em] font-bold mb-2">
            BACKUP & TRANSFER
          </h3>
          <p className="text-[10px] opacity-50 leading-relaxed mb-4">
            言葉のコレクションをファイルに保存したり、別の端末から読み込んだりできます。
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={exportPoems}
              className="flex items-center justify-center gap-2 py-3 bg-[#4F5D6B]/90 text-[#E6E1CF] text-[9px] tracking-[0.15em] font-bold rounded-sm hover:bg-[#4F5D6B] transition-all"
            >
              <Download size={13} /> EXPORT
            </button>

            <label className="flex items-center justify-center gap-2 py-3 border border-[#4F5D6B]/30 text-[9px] tracking-[0.15em] font-bold rounded-sm cursor-pointer hover:bg-white/20 transition-all">
              <Upload size={13} /> IMPORT
              <input
                type="file"
                accept=".json,application/json"
                onChange={importPoems}
                className="hidden"
              />
            </label>
          </div>

          <p className="text-[9px] opacity-40 mt-3 leading-relaxed">
            Import adds new words without deleting your existing collection.
            Duplicate words are skipped.
          </p>
        </div>

        {message && (
          <p className="text-center text-[10px] mt-4 opacity-60">
            {message}
          </p>
        )}

      </section>

      <style jsx global>{`
        .wire-grid {
          background-image:
            linear-gradient(to right, #4F5D6B 1.5px, transparent 1.5px),
            linear-gradient(to bottom, #4F5D6B 1px, transparent 1px);
          background-size: 20px 45px;
        }

        @keyframes drift {
          0% {
            transform: translate(0, 0) rotate(var(--rotation));
          }
          25% {
            transform: translate(9px, -12px) rotate(calc(var(--rotation) + 12deg));
          }
          50% {
            transform: translate(-5px, -22px) rotate(calc(var(--rotation) - 8deg));
          }
          75% {
            transform: translate(-11px, -8px) rotate(calc(var(--rotation) + 8deg));
          }
          100% {
            transform: translate(0, 0) rotate(var(--rotation));
          }
        }

        @keyframes float-out {
          0% {
            transform: translateY(0) rotate(0deg) scale(1);
            opacity: 0.6;
          }
          100% {
            transform: translateY(-400px) rotate(180deg) scale(1.4);
            opacity: 0;
          }
        }

        @keyframes scroll-unroll {
          from {
            transform: scaleY(0);
            opacity: 0;
            filter: blur(8px);
          }
          to {
            transform: scaleY(1);
            opacity: 1;
            filter: blur(0);
          }
        }

        .animate-drift {
          animation-name: drift;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }

        .animate-float-out {
          animation: float-out 1.8s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        .animate-scroll-unroll {
          animation: scroll-unroll 1.2s cubic-bezier(0.19, 1, 0.22, 1) forwards;
        }
      `}</style>
    </div>
  );
}
