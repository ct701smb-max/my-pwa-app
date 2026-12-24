// お知らせデータ集
const noticesData = [
    {
        title: "レポート課題の提出について",
        tag: "重要",
        tagClass: "bg-red-500 text-white",
        date: "締切: 2026年12月1日 16:00",
        bgClass: "note-yellow",
        body: `レポート課題の最終提出に関するご案内です。

【概要】
・木工作品のまとめレポート（CAD）
・時間割（ドキュメント）
・表計算練習課題（スプレッドシート）
・スマホカタログ（スライド）    を提出してください。

【提出方法】
Classroomの各課題提出フォームより、ファイルをアップロードして送信する。

※期限を過ぎた場合は成績に反映できないので注意してください。`,
        link: "https://classroom.google.com/"
    },
    {
        title: "２学期中間テストの範囲について",
        tag: "連絡",
        tagClass: "bg-sky-600 text-white",
        date: "対象日: 10月9日（金）３限",
        bgClass: "note-blue",
        body: `中間テストの範囲は以下の通りです。※30分テスト！

教科書P40〜87、198〜203、276〜281
◯ 材料と加工の技術
    ・工具や機械、材料の正式名称と使い方
    ・等角図による製図（※定規が必要です。）
    ・JIS（日本産業規格）
◯ 情報の技術
・ハードウェアとソフトウェア
・表計算ソフトの使い方
・コンピュータの能力（スペック）

※当日は等角図の製図問題があるため、定規が必要です。
※テスト当日の提出物はありません。`,
        link: "https://classroom.google.com/"
    },
    {
        title: "来年度の授業について",
        tag: "お知らせ",
        tagClass: "bg-pink-600 text-white",
        date: "開催日: 未定",
        bgClass: "note-pink",
        body: `【授業内容】
・「生物育成に関する技術」
・「エネルギー変換に関する技術」
・「情報に関する技術」

【持ち物】
・教科書
・ノート（B5）※今年度の続きで大丈夫です。
（教科書・ノートは紛失した場合のみ新しく購入してください。）
・パソコン

今年度のものを大切に保管しておいてください。`,
        link: "https://classroom.google.com/"
    },
    {
        title: "技術室の整理について",
        tag: "案内",
        tagClass: "bg-emerald-700 text-white",
        date: "締切: 2026年9月30日(水)",
        bgClass: "note-green",
        body: `今年度製作した木工作品を技術室に置いている人は取りに来てください。

今後補習の開催予定はありません。`,
        link: "./system/gallery/gallery.html"
    }
];

// 掲示板の表示・非表示切り替え
function toggleNoticeBoard() {
    const board = document.getElementById('notice-board-section');
    const text = document.getElementById('toggle-notice-text');
    const icon = document.getElementById('toggle-notice-icon');

    const isHidden = board.classList.toggle('hidden');

    if (isHidden) {
        text.innerText = 'お知らせ・連絡掲示板を表示';
        icon.className = 'fa-solid fa-thumbtack text-red-400';
    } else {
        text.innerText = 'お知らせ・連絡掲示板を非表示';
        icon.className = 'fa-solid fa-eye-slash text-amber-300';
    }
}

// お知らせモーダルを開く
function openNoticeModal(id) {
    const data = noticesData[id];
    if (!data) return;

    const modal = document.getElementById('notice-modal');
    const card = document.getElementById('modal-card');
    
    // カードの背景色クラスをセット
    card.className = `relative w-full max-w-lg rounded-xl shadow-2xl overflow-hidden p-6 animate-modal transition-all ${data.bgClass}`;
    
    document.getElementById('modal-tag').className = `text-xs font-bold px-2.5 py-1 rounded-full ${data.tagClass}`;
    document.getElementById('modal-tag').innerText = data.tag;
    document.getElementById('modal-date').innerText = data.date;
    document.getElementById('modal-title').innerText = data.title;
    document.getElementById('modal-body').innerText = data.body;
    document.getElementById('modal-link').href = data.link;

    modal.classList.remove('hidden');
}

// お知らせモーダルを閉じる
function closeNoticeModal() {
    document.getElementById('notice-modal').classList.add('hidden');
}

// 背景タップでモーダルを閉じる
window.addEventListener('click', function(e) {
    const noticeModal = document.getElementById('notice-modal');
    const gameModal = document.getElementById('game-modal');
    if (e.target === noticeModal) closeNoticeModal();
    if (e.target === gameModal) toggleGameModal(false);
    const langModal = document.getElementById('lang-modal');
    if (e.target === noticeModal) closeNoticeModal();
    if (e.target === gameModal) toggleLangModal(false);
});

// カテゴリ切り替えスクリプト
function showCategory(cat) {
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.add('hidden');
    });

    const targetContent = document.getElementById(`content-${cat}`);
    if (targetContent) {
        targetContent.classList.remove('hidden');
    }

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.className = "tab-btn px-4 py-3 rounded-xl font-bold text-sm sm:text-base border flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer bg-white text-gray-600 border-gray-200 hover:bg-gray-50";
    });

    const activeBtn = document.getElementById(`btn-${cat}`);
    if (activeBtn) {
        const activeStyles = {
            'a': 'bg-amber-500 text-white border-amber-500 shadow-md',
            'b': 'bg-emerald-500 text-white border-emerald-500 shadow-md',
            'c': 'bg-sky-500 text-white border-sky-500 shadow-md',
            'd': 'bg-indigo-500 text-white border-indigo-500 shadow-md'
        };
        activeBtn.className = `tab-btn px-4 py-3 rounded-xl font-bold text-sm sm:text-base border flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${activeStyles[cat]}`;
    }
}

// ゲームモーダル表示切り替えスクリプト
function toggleGameModal(show) {
    const modal = document.getElementById('game-modal');
    if (show) {
        modal.classList.remove('hidden');
    } else {
        modal.classList.add('hidden');
    }
}
// 言語モーダル表示切り替えスクリプト
function toggleLangModal(show) {
    const modal = document.getElementById('lang-modal');
    if (show) {
        modal.classList.remove('hidden');
    } else {
        modal.classList.add('hidden');
    }
}