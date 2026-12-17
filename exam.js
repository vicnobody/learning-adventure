// Helper: converts "小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)" into <ruby>小<rt>ㄒㄧㄠˇ</rt></ruby>...
function r(annotated) {
  return annotated.replace(/([^\s()<>]+?)\(([^()]+)\)/g, "<ruby>$1<rt>$2</rt></ruby>");
}

// Hydrate static [data-ruby] elements in exam.html
document.querySelectorAll("[data-ruby]").forEach((el) => {
  el.innerHTML = r(el.getAttribute("data-ruby"));
});

const SUBJECTS = [
  { id: "chinese", icon: "📖", color: "#ef476f", label: "國(ㄍㄨㄛˊ)語(ㄩˇ)" },
  { id: "math", icon: "🔢", color: "#f77f00", label: "數(ㄕㄨˋ)學(ㄒㄩㄝˊ)" },
  { id: "life", icon: "🌼", color: "#10b981", label: "生(ㄕㄥ)活(ㄏㄨㄛˊ)" },
  { id: "english", icon: "🔤", color: "#118ab2", label: "英(ㄧㄥ)語(ㄩˇ)" }
];

const HANDWRITING_ITEMS = [
  { id: "hw1", char: "小", isBopomofo: false, ruby: "小(ㄒㄧㄠˇ)", tip: "先(ㄒㄧㄢ)寫(ㄒㄧㄝˇ)中(ㄓㄨㄥ)間(ㄐㄧㄢ)一(ㄧ)豎(ㄕㄨˋ)鉤(ㄍㄡ)，再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)左(ㄗㄨㄛˇ)點(ㄉㄧㄢˇ)和(ㄏㄢˋ)右(ㄧㄡˋ)點(ㄉㄧㄢˇ)。" },
  { id: "hw2", char: "水", isBopomofo: false, ruby: "水(ㄕㄨㄟˇ)", tip: "中(ㄓㄨㄥ)間(ㄐㄧㄢ)站(ㄓㄢˋ)穩(ㄨㄣˇ)，左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)橫(ㄏㄥˊ)撇(ㄆㄧㄝˇ)，右(ㄧㄡˋ)邊(ㄅㄧㄢ)撇(ㄆㄧㄝˇ)捺(ㄋㄚˋ)要(ㄧㄠˋ)舒(ㄕㄨ)展(ㄓㄢˇ)。" },
  { id: "hw3", char: "天", isBopomofo: false, ruby: "天(ㄊㄧㄢ)", tip: "上(ㄕㄤˋ)橫(ㄏㄥˊ)短(ㄉㄨㄢˇ)、下(ㄒㄧㄚˋ)橫(ㄏㄥˊ)長(ㄔㄤˊ)，撇(ㄆㄧㄝˇ)捺(ㄋㄚˋ)像(ㄒㄧㄤˋ)張(ㄓㄤ)開(ㄎㄞ)雙(ㄕㄨㄤ)腳(ㄐㄧㄠˇ)。" },
  { id: "hw4", char: "山", isBopomofo: false, ruby: "山(ㄕㄢ)", tip: "中(ㄓㄨㄥ)間(ㄐㄧㄢ)豎(ㄕㄨˋ)畫(ㄏㄨㄚˋ)最(ㄗㄨㄟˋ)高(ㄍㄠ)，兩(ㄌㄧㄤˇ)旁(ㄆㄤˊ)豎(ㄕㄨˋ)畫(ㄏㄨㄚˋ)對(ㄉㄨㄟˋ)稱(ㄔㄥˋ)站(ㄓㄢˋ)好(ㄏㄠˇ)。" },
  { id: "hw5", char: "ㄇㄚ", isBopomofo: true, ruby: "ㄇㄚ（媽(ㄇㄚ)）", tip: "練(ㄌㄧㄢˋ)習(ㄒㄧˊ)把(ㄅㄚˇ)注(ㄓㄨˋ)音(ㄧㄣ)「ㄇ」和(ㄏㄢˋ)「ㄚ」寫(ㄒㄧㄝˇ)得(˙ㄉㄜ)圓(ㄩㄢˊ)潤(ㄖㄨㄣˋ)端(ㄉㄨㄢ)正(ㄓㄥˋ)喔(˙ㄛ)！" }
];

const EXAM_DATA = {
  chinese: {
    mcTitle: "第(ㄉㄧˋ)二(ㄦˋ)關(ㄍㄨㄢ)：翰(ㄏㄢˋ)林(ㄌㄧㄣˊ)國(ㄍㄨㄛˊ)字(ㄗˋ)與(ㄩˇ)注(ㄓㄨˋ)音(ㄧㄣ)選(ㄒㄩㄢˇ)擇(ㄗㄜˊ)題(ㄊㄧˊ)",
    questions: [
      {
        id: "c1",
        prompt: "「請(ㄑㄧㄥˇ)問(ㄨㄣˋ)」的(˙ㄉㄜ)「請(ㄑㄧㄥˇ)」是(ㄕˋ)幾(ㄐㄧˇ)聲(ㄕㄥ)？",
        options: ["一(ㄧ)聲(ㄕㄥ) ˉ", "二(ㄦˋ)聲(ㄕㄥ) ˊ", "三(ㄙㄢ)聲(ㄕㄥ) ˇ", "四(ㄙˋ)聲(ㄕㄥ) ˋ"],
        answer: 2,
        explain: "「請(ㄑㄧㄥˇ)」讀(ㄉㄨˊ)作(ㄗㄨㄛˋ) ㄑㄧㄥˇ，是(ㄕˋ)三(ㄙㄢ)聲(ㄕㄥ)喔(˙ㄛ)！"
      },
      {
        id: "c2",
        prompt: "「山(ㄕㄢ)谷(ㄍㄨˇ)裡(ㄌㄧˇ)傳(ㄔㄨㄢˊ)來(ㄌㄞˊ)陣(ㄓㄣˋ)陣(ㄓㄣˋ)回(ㄏㄨㄟˊ)＿＿。」空(ㄎㄨㄥˋ)格(ㄍㄜˊ)應(ㄧㄥ)該(ㄍㄞ)填(ㄊㄧㄢˊ)哪(ㄋㄚˇ)一(ㄧ)個(˙ㄍㄜ)字(ㄗˋ)？",
        options: ["音(ㄧㄣ)", "因(ㄧㄣ)", "陰(ㄧㄣ)", "暗(ㄢˋ)"],
        answer: 0,
        explain: "聲(ㄕㄥ)音(ㄧㄣ)反(ㄈㄢˇ)彈(ㄊㄢˊ)回(ㄏㄨㄟˊ)來(ㄌㄞˊ)叫(ㄐㄧㄠˋ)作(ㄗㄨㄛˋ)「回(ㄏㄨㄟˊ)音(ㄧㄣ)」喔(˙ㄛ)！"
      },
      {
        id: "c3",
        prompt: "下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)哪(ㄋㄚˇ)一(ㄧ)個(˙ㄍㄜ)量(ㄌㄧㄤˋ)詞(ㄘˊ)用(ㄩㄥˋ)得(˙ㄉㄜ)最(ㄗㄨㄟˋ)正(ㄓㄥˋ)確(ㄑㄩㄝˋ)？",
        options: ["一(ㄧ)條(ㄊㄧㄠˊ)書(ㄕㄨ)", "一(ㄧ)隻(ㄓ)小(ㄒㄧㄠˇ)羊(ㄧㄤˊ)", "一(ㄧ)顆(ㄎㄜ)大(ㄉㄚˋ)樹(ㄕㄨˋ)", "一(ㄧ)張(ㄓㄤ)火(ㄏㄨㄛˇ)車(ㄔㄜ)"],
        answer: 1,
        explain: "小(ㄒㄧㄠˇ)動(ㄉㄨㄥˋ)物(ㄨˋ)通(ㄊㄨㄥ)常(ㄔㄤˊ)用(ㄩㄥˋ)「一(ㄧ)隻(ㄓ)」來(ㄌㄞˊ)數(ㄕㄨˇ)！"
      },
      {
        id: "c4",
        prompt: "「火(ㄏㄨㄛˇ)車(ㄔㄜ)過(ㄍㄨㄛˋ)山(ㄕㄢ)洞(ㄉㄨㄥˋ)」時(ㄕˊ)，山(ㄕㄢ)洞(ㄉㄨㄥˋ)裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)會(ㄏㄨㄟˋ)怎(ㄗㄣˇ)麼(˙ㄇㄜ)樣(ㄧㄤˋ)？",
        options: ["黑(ㄏㄟ)漆(ㄑㄧ)漆(ㄑㄧ)的(˙ㄉㄜ)", "像(ㄒㄧㄤˋ)游(ㄧㄡˊ)泳(ㄩㄥˇ)池(ㄔˊ)", "長(ㄓㄤˇ)滿(ㄇㄢˇ)雲(ㄩㄣˊ)朵(ㄉㄨㄛˇ)", "變(ㄅㄧㄢˋ)成(ㄔㄥˊ)冰(ㄅㄧㄥ)塊(ㄎㄨㄞˋ)"],
        answer: 0,
        explain: "陽(ㄧㄤˊ)光(ㄍㄨㄤ)照(ㄓㄠˋ)不(ㄅㄨˊ)進(ㄐㄧㄣˋ)山(ㄕㄢ)洞(ㄉㄨㄥˋ)，所(ㄙㄨㄛˇ)以(ㄧˇ)裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)黑(ㄏㄟ)漆(ㄑㄧ)漆(ㄑㄧ)的(˙ㄉㄜ)！"
      }
    ],
    reading: {
      title: "第(ㄉㄧˋ)三(ㄙㄢ)關(ㄍㄨㄢ)：閱(ㄩㄝˋ)讀(ㄉㄨˊ)小(ㄒㄧㄠˇ)故(ㄍㄨˋ)事(˙ㄕ)",
      passage: "早(ㄗㄠˇ)上(ㄕㄤˋ)太(ㄊㄞˋ)陽(ㄧㄤˊ)公(ㄍㄨㄥ)公(ㄍㄨㄥ)出(ㄔㄨ)來(ㄌㄞˊ)了(˙ㄌㄜ)，小(ㄒㄧㄠˇ)羊(ㄧㄤˊ)和(ㄏㄢˋ)小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)一(ㄧ)起(ㄑㄧˇ)去(ㄑㄩˋ)公(ㄍㄨㄥ)園(ㄩㄢˊ)玩(ㄨㄢˊ)。他(ㄊㄚ)們(˙ㄇㄣ)先(ㄒㄧㄢ)溜(ㄌㄧㄡ)七(ㄑㄧ)彩(ㄘㄞˇ)滑(ㄏㄨㄚˊ)梯(ㄊㄧ)，又(ㄧㄡˋ)去(ㄑㄩˋ)盪(ㄉㄤˋ)秋(ㄑㄧㄡ)千(ㄑㄧㄢ)。盪(ㄉㄤˋ)得(˙ㄉㄜ)高(ㄍㄠ)高(ㄍㄠ)的(˙ㄉㄜ)時(ㄕˊ)候(˙ㄏㄡ)，小(ㄒㄧㄠˇ)羊(ㄧㄤˊ)開(ㄎㄞ)心(ㄒㄧㄣ)的(˙ㄉㄜ)對(ㄉㄨㄟˋ)白(ㄅㄞˊ)雲(ㄩㄣˊ)大(ㄉㄚˋ)喊(ㄏㄢˇ)：「早(ㄗㄠˇ)安(ㄢ)！」",
      questions: [
        {
          id: "cr1",
          prompt: "小(ㄒㄧㄠˇ)羊(ㄧㄤˊ)和(ㄏㄢˋ)誰(ㄕㄟˊ)一(ㄧ)起(ㄑㄧˇ)去(ㄑㄩˋ)公(ㄍㄨㄥ)園(ㄩㄢˊ)玩(ㄨㄢˊ)？",
          options: ["小(ㄒㄧㄠˇ)貓(ㄇㄠ)", "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", "小(ㄒㄧㄠˇ)兔(ㄊㄨˋ)", "小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)"],
          answer: 1,
          explain: "故(ㄍㄨˋ)事(˙ㄕ)第(ㄉㄧˋ)一(ㄧ)句(ㄐㄩˋ)說(ㄕㄨㄛ)「小(ㄒㄧㄠˇ)羊(ㄧㄤˊ)和(ㄏㄢˋ)小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)一(ㄧ)起(ㄑㄧˇ)去(ㄑㄩˋ)公(ㄍㄨㄥ)園(ㄩㄢˊ)玩(ㄨㄢˊ)」喔(˙ㄛ)！"
        },
        {
          id: "cr2",
          prompt: "他(ㄊㄚ)們(˙ㄇㄣ)在(ㄗㄞˋ)公(ㄍㄨㄥ)園(ㄩㄢˊ)先(ㄒㄧㄢ)玩(ㄨㄢˊ)了(˙ㄌㄜ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？",
          options: ["堆(ㄉㄨㄟ)沙(ㄕㄚ)子(˙ㄗ)", "騎(ㄑㄧˊ)腳(ㄐㄧㄠˇ)踏(ㄊㄚˋ)車(ㄔㄜ)", "溜(ㄌㄧㄡ)七(ㄑㄧ)彩(ㄘㄞˇ)滑(ㄏㄨㄚˊ)梯(ㄊㄧ)", "踢(ㄊㄧ)足(ㄗㄨˊ)球(ㄑㄧㄡˊ)"],
          answer: 2,
          explain: "他(ㄊㄚ)們(˙ㄇㄣ)先(ㄒㄧㄢ)溜(ㄌㄧㄡ)七(ㄑㄧ)彩(ㄘㄞˇ)滑(ㄏㄨㄚˊ)梯(ㄊㄧ)，又(ㄧㄡˋ)去(ㄑㄩˋ)盪(ㄉㄤˋ)秋(ㄑㄧㄡ)千(ㄑㄧㄢ)！"
        },
        {
          id: "cr3",
          prompt: "小(ㄒㄧㄠˇ)羊(ㄧㄤˊ)盪(ㄉㄤˋ)秋(ㄑㄧㄡ)千(ㄑㄧㄢ)時(ㄕˊ)，對(ㄉㄨㄟˋ)著(˙ㄓㄜ)白(ㄅㄞˊ)雲(ㄩㄣˊ)喊(ㄏㄢˇ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？",
          options: ["晚(ㄨㄢˇ)安(ㄢ)", "早(ㄗㄠˇ)安(ㄢ)", "謝(ㄒㄧㄝˋ)謝(˙ㄒㄧㄝ)", "對(ㄉㄨㄟˋ)不(ㄅㄨˋ)起(ㄑㄧˇ)"],
          answer: 1,
          explain: "早(ㄗㄠˇ)上(ㄕㄤˋ)太(ㄊㄞˋ)陽(ㄧㄤˊ)公(ㄍㄨㄥ)公(ㄍㄨㄥ)出(ㄔㄨ)來(ㄌㄞˊ)了(˙ㄌㄜ)，小(ㄒㄧㄠˇ)羊(ㄧㄤˊ)開(ㄎㄞ)心(ㄒㄧㄣ)大(ㄉㄚˋ)喊(ㄏㄢˇ)「早(ㄗㄠˇ)安(ㄢ)」！"
        }
      ]
    }
  },
  math: {
    mcTitle: "翰(ㄏㄢˋ)林(ㄌㄧㄣˊ)一(ㄧ)上(ㄕㄤˋ)數(ㄕㄨˋ)學(ㄒㄩㄝˊ)期(ㄑㄧˊ)末(ㄇㄛˋ)大(ㄉㄚˋ)挑(ㄊㄧㄠˇ)戰(ㄓㄢˋ)",
    questions: [
      {
        id: "m1",
        prompt: "小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)排(ㄆㄞˊ)隊(ㄉㄨㄟˋ)買(ㄇㄞˇ)冰(ㄅㄧㄥ)，小(ㄒㄧㄠˇ)明(ㄇㄧㄥˊ)排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) 4 個(˙ㄍㄜ)，他(ㄊㄚ)後(ㄏㄡˋ)面(ㄇㄧㄢˋ)還(ㄏㄞˊ)有(ㄧㄡˇ) 3 個(˙ㄍㄜ)人(ㄖㄣˊ)，這(ㄓㄜˋ)一(ㄧ)排(ㄆㄞˊ)共(ㄍㄨㄥˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)？",
        visual: "🧒 👧 👦 🙋(小(ㄒㄧㄠˇ)明(ㄇㄧㄥˊ)第(ㄉㄧˋ)4) 👤 👤 👤",
        options: ["5 個(˙ㄍㄜ)人(ㄖㄣˊ)", "6 個(˙ㄍㄜ)人(ㄖㄣˊ)", "7 個(˙ㄍㄜ)人(ㄖㄣˊ)", "8 個(˙ㄍㄜ)人(ㄖㄣˊ)"],
        answer: 2,
        explain: "小(ㄒㄧㄠˇ)明(ㄇㄧㄥˊ)是(ㄕˋ)第(ㄉㄧˋ) 4 個(˙ㄍㄜ)，加(ㄐㄧㄚ)上(ㄕㄤˋ)後(ㄏㄡˋ)面(ㄇㄧㄢˋ) 3 個(˙ㄍㄜ)：4 ＋ 3 ＝ 7 個(˙ㄍㄜ)人(ㄖㄣˊ)！"
      },
      {
        id: "m2",
        prompt: "9 個(˙ㄍㄜ)草(ㄘㄠˇ)莓(ㄇㄟˊ)可(ㄎㄜˇ)以(ㄧˇ)分(ㄈㄣ)成(ㄔㄥˊ) 4 個(˙ㄍㄜ)和(ㄏㄢˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？",
        options: ["3 個(˙ㄍㄜ)", "4 個(˙ㄍㄜ)", "5 個(˙ㄍㄜ)", "6 個(˙ㄍㄜ)"],
        answer: 2,
        explain: "9 可(ㄎㄜˇ)以(ㄧˇ)分(ㄈㄣ)成(ㄔㄥˊ) 4 和(ㄏㄢˋ) 5，因(ㄧㄣ)為(ㄨㄟˋ) 4 ＋ 5 ＝ 9！"
      },
      {
        id: "m3",
        prompt: "桌(ㄓㄨㄛ)上(ㄕㄤˋ)有(ㄧㄡˇ) 10 顆(ㄎㄜ)糖(ㄊㄤˊ)果(ㄍㄨㄛˇ)，妹(ㄇㄟˋ)妹(˙ㄇㄟ)吃(ㄔ)掉(ㄉㄧㄠˋ) 6 顆(ㄎㄜ)，還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ)顆(ㄎㄜ)？",
        options: ["3 顆(ㄎㄜ)", "4 顆(ㄎㄜ)", "5 顆(ㄎㄜ)", "6 顆(ㄎㄜ)"],
        answer: 1,
        explain: "10 − 6 ＝ 4 顆(ㄎㄜ)喔(˙ㄛ)！"
      },
      {
        id: "m4",
        prompt: "2 個(˙ㄍㄜ)「十(ㄕˊ)」和(ㄏㄢˋ) 7 個(˙ㄍㄜ)「一(ㄧ)」合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)是(ㄕˋ)多(ㄉㄨㄛ)少(ㄕㄠˇ)？",
        options: ["17", "20", "27", "72"],
        answer: 2,
        explain: "十(ㄕˊ)位(ㄨㄟˋ)是(ㄕˋ) 2、個(˙ㄍㄜ)位(ㄨㄟˋ)是(ㄕˋ) 7，合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)是(ㄕˋ) 27！"
      },
      {
        id: "m5",
        prompt: "看(ㄎㄢˋ)看(˙ㄎㄢ)下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)時(ㄕˊ)鐘(ㄓㄨㄥ)，短(ㄉㄨㄢˇ)針(ㄓㄣ)在(ㄗㄞˋ) 3 和(ㄏㄢˋ) 4 中(ㄓㄨㄥ)間(ㄐㄧㄢ)，長(ㄔㄤˊ)針(ㄓㄣ)指(ㄓˇ)著(˙ㄓㄜ) 6，現(ㄒㄧㄢˋ)在(ㄗㄞˋ)是(ㄕˋ)幾(ㄐㄧˇ)點(ㄉㄧㄢˇ)？",
        clock: { hour: 3, minute: 30 },
        options: ["3 點(ㄉㄧㄢˇ)整(ㄓㄥˇ)", "3 點(ㄉㄧㄢˇ)半(ㄅㄢˋ)", "4 點(ㄉㄧㄢˇ)半(ㄅㄢˋ)", "6 點(ㄉㄧㄢˇ)整(ㄓㄥˇ)"],
        answer: 1,
        explain: "長(ㄔㄤˊ)針(ㄓㄣ)指(ㄓˇ)著(˙ㄓㄜ) 6 代(ㄉㄞˋ)表(ㄅㄧㄠˇ)「半(ㄅㄢˋ)」，短(ㄉㄨㄢˇ)針(ㄓㄣ)剛(ㄍㄤ)過(ㄍㄨㄛˋ) 3，所(ㄙㄨㄛˇ)以(ㄧˇ)是(ㄕˋ) 3 點(ㄉㄧㄢˇ)半(ㄅㄢˋ)！"
      }
    ]
  },
  life: {
    mcTitle: "生(ㄕㄥ)活(ㄏㄨㄛˊ)課(ㄎㄜˋ)程(ㄔㄥˊ)期(ㄑㄧˊ)末(ㄇㄛˋ)小(ㄒㄧㄠˇ)達(ㄉㄚˊ)人(ㄖㄣˊ)",
    questions: [
      {
        id: "l1",
        prompt: "早(ㄗㄠˇ)上(ㄕㄤˋ)面(ㄇㄧㄢˋ)對(ㄉㄨㄟˋ)東(ㄉㄨㄥ)邊(ㄅㄧㄢ)的(˙ㄉㄜ)太(ㄊㄞˋ)陽(ㄧㄤˊ)站(ㄓㄢˋ)著(˙ㄓㄜ)，你(ㄋㄧˇ)的(˙ㄉㄜ)影(ㄧㄥˇ)子(˙ㄗ)會(ㄏㄨㄟˋ)長(ㄓㄤˇ)在(ㄗㄞˋ)哪(ㄋㄚˇ)裡(ㄌㄧˇ)？",
        options: ["身(ㄕㄣ)體(ㄊㄧˇ)前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)", "身(ㄕㄣ)體(ㄊㄧˇ)後(ㄏㄡˋ)面(ㄇㄧㄢˋ)（西(ㄒㄧ)邊(ㄅㄧㄢ)）", "頭(ㄊㄡˊ)頂(ㄉㄧㄥˇ)上(ㄕㄤˋ)", "不(ㄅㄨˊ)會(ㄏㄨㄟˋ)有(ㄧㄡˇ)影(ㄧㄥˇ)子(˙ㄗ)"],
        answer: 1,
        explain: "光(ㄍㄨㄤ)從(ㄘㄨㄥˊ)前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)照(ㄓㄠˋ)過(ㄍㄨㄛˋ)來(ㄌㄞˊ)被(ㄅㄟˋ)身(ㄕㄣ)體(ㄊㄧˇ)擋(ㄉㄤˇ)住(ㄓㄨˋ)，影(ㄧㄥˇ)子(˙ㄗ)就(ㄐㄧㄡˋ)會(ㄏㄨㄟˋ)落(ㄌㄨㄛˋ)在(ㄗㄞˋ)後(ㄏㄡˋ)面(ㄇㄧㄢˋ)喔(˙ㄛ)！"
      },
      {
        id: "l2",
        prompt: "想(ㄒㄧㄤˇ)讓(ㄖㄤˋ)綠(ㄌㄩˋ)豆(ㄉㄡˋ)寶(ㄅㄠˇ)寶(˙ㄅㄠ)快(ㄎㄨㄞˋ)快(ㄎㄨㄞˋ)發(ㄈㄚ)芽(ㄧㄚˊ)，一(ㄧ)定(ㄉㄧㄥˋ)需(ㄒㄩ)要(ㄧㄠˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？",
        options: ["冰(ㄅㄧㄥ)塊(ㄎㄨㄞˋ)", "水(ㄕㄨㄟˇ)和(ㄏㄢˋ)空(ㄎㄨㄥ)氣(ㄑㄧˋ)", "彩(ㄘㄞˇ)色(ㄙㄜˋ)糖(ㄊㄤˊ)果(ㄍㄨㄛˇ)", "黑(ㄏㄟ)暗(ㄢˋ)的(˙ㄉㄜ)箱(ㄒㄧㄤ)子(˙ㄗ)"],
        answer: 1,
        explain: "種(ㄓㄨㄥˇ)子(˙ㄗ)喝(ㄏㄜ)到(ㄉㄠˋ)水(ㄕㄨㄟˇ)、吸(ㄒㄧ)到(ㄉㄠˋ)空(ㄎㄨㄥ)氣(ㄑㄧˋ)就(ㄐㄧㄡˋ)會(ㄏㄨㄟˋ)開(ㄎㄞ)心(ㄒㄧㄣ)發(ㄈㄚ)芽(ㄧㄚˊ)囉(˙ㄌㄨㄛ)！"
      },
      {
        id: "l3",
        prompt: "下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)哪(ㄋㄚˇ)一(ㄧ)樣(ㄧㄤˋ)東(ㄉㄨㄥ)西(˙ㄒㄧ)會(ㄏㄨㄟˋ)被(ㄅㄟˋ)磁(ㄘˊ)鐵(ㄊㄧㄝˇ)吸(ㄒㄧ)起(ㄑㄧˇ)來(ㄌㄞˊ)？",
        options: ["橡(ㄒㄧㄤˋ)皮(ㄆㄧˊ)擦(ㄘㄚ)", "木(ㄇㄨˋ)頭(˙ㄊㄡ)積(ㄐㄧ)木(ㄇㄨˋ)", "鐵(ㄊㄧㄝˇ)製(ㄓˋ)迴(ㄏㄨㄟˊ)紋(ㄨㄣˊ)針(ㄓㄣ)", "塑(ㄙㄨˋ)膠(ㄐㄧㄠ)尺(ㄔˇ)"],
        answer: 2,
        explain: "磁(ㄘˊ)鐵(ㄊㄧㄝˇ)最(ㄗㄨㄟˋ)喜(ㄒㄧˇ)歡(ㄏㄨㄢ)吸(ㄒㄧ)鐵(ㄊㄧㄝˇ)做(ㄗㄨㄛˋ)的(˙ㄉㄜ)東(ㄉㄨㄥ)西(˙ㄒㄧ)！"
      },
      {
        id: "l4",
        prompt: "在(ㄗㄞˋ)校(ㄒㄧㄠˋ)園(ㄩㄢˊ)走(ㄗㄡˇ)廊(ㄌㄤˊ)遇(ㄩˋ)到(ㄉㄠˋ)老(ㄌㄠˇ)師(ㄕ)和(ㄏㄢˋ)同(ㄊㄨㄥˊ)學(ㄒㄩㄝˊ)，怎(ㄗㄣˇ)麼(˙ㄇㄜ)做(ㄗㄨㄛˋ)最(ㄗㄨㄟˋ)棒(ㄅㄤˋ)？",
        options: ["快(ㄎㄨㄞˋ)速(ㄙㄨˋ)奔(ㄅㄣ)跑(ㄆㄠˇ)撞(ㄓㄨㄤˋ)過(ㄍㄨㄛˋ)去(ㄑㄩˋ)", "慢(ㄇㄢˋ)慢(ㄇㄢˋ)走(ㄗㄡˇ)並(ㄅㄧㄥˋ)微(ㄨㄟˊ)笑(ㄒㄧㄠˋ)打(ㄉㄚˇ)招(ㄓㄠ)呼(ㄏㄨ)", "大(ㄉㄚˋ)聲(ㄕㄥ)尖(ㄐㄧㄢ)叫(ㄐㄧㄠˋ)", "假(ㄐㄧㄚˇ)裝(ㄓㄨㄤ)沒(ㄇㄟˊ)看(ㄎㄢˋ)見(ㄐㄧㄢˋ)"],
        answer: 1,
        explain: "走(ㄗㄡˇ)廊(ㄌㄤˊ)不(ㄅㄨˋ)奔(ㄅㄣ)跑(ㄆㄠˇ)才(ㄘㄞˊ)安(ㄢ)全(ㄑㄩㄢˊ)，打(ㄉㄚˇ)招(ㄓㄠ)呼(ㄏㄨ)超(ㄔㄠ)有(ㄧㄡˇ)禮(ㄌㄧˇ)貌(ㄇㄠˋ)！"
      }
    ]
  },
  english: {
    mcTitle: "生(ㄕㄥ)活(ㄏㄨㄛˊ) ABC 趣(ㄑㄩˋ)味(ㄨㄟˋ)小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)",
    questions: [
      {
        id: "e1",
        prompt: "大(ㄉㄚˋ)寫(ㄒㄧㄝˇ)字(ㄗˋ)母(ㄇㄨˇ)「B」的(˙ㄉㄜ)小(ㄒㄧㄠˇ)寫(ㄒㄧㄝˇ)好(ㄏㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)是(ㄕˋ)誰(ㄕㄟˊ)？",
        options: ["d", "b", "p", "q"],
        answer: 1,
        explain: "「B」的(˙ㄉㄜ)小(ㄒㄧㄠˇ)寫(ㄒㄧㄝˇ)是(ㄕˋ)「b」，肚(ㄉㄨˋ)子(˙ㄗ)朝(ㄔㄠˊ)右(ㄧㄡˋ)邊(ㄅㄧㄢ)喔(˙ㄛ)！"
      },
      {
        id: "e2",
        prompt: "圖(ㄊㄨˊ)片(ㄆㄧㄢˋ)裡(ㄌㄧˇ)這(ㄓㄜˋ)隻(ㄓ)可(ㄎㄜˇ)愛(ㄞˋ)的(˙ㄉㄜ)小(ㄒㄧㄠˇ)動(ㄉㄨㄥˋ)物(ㄨˋ) 🐱 英(ㄧㄥ)文(ㄨㄣˊ)叫(ㄐㄧㄠˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？",
        options: ["dog", "cat", "bird", "fish"],
        answer: 1,
        explain: "C-A-T, cat！就(ㄐㄧㄡˋ)是(ㄕˋ)小(ㄒㄧㄠˇ)貓(ㄇㄠ)咪(ㄇㄧ)！"
      },
      {
        id: "e3",
        prompt: "早(ㄗㄠˇ)上(ㄕㄤˋ)到(ㄉㄠˋ)學(ㄒㄩㄝˊ)校(ㄒㄧㄠˋ)跟(ㄍㄣ)老(ㄌㄠˇ)師(ㄕ)說(ㄕㄨㄛ)「早(ㄗㄠˇ)安(ㄢ)」，英(ㄧㄥ)文(ㄨㄣˊ)怎(ㄗㄣˇ)麼(˙ㄇㄜ)說(ㄕㄨㄛ)？",
        options: ["Good night!", "Good morning!", "Goodbye!", "Thank you!"],
        answer: 1,
        explain: "早(ㄗㄠˇ)安(ㄢ)是(ㄕˋ) Good morning！"
      },
      {
        id: "e4",
        prompt: "數(ㄕㄨˇ)一(ㄧ)數(ㄕㄨˇ)有(ㄧㄡˇ)幾(ㄐㄧˇ)顆(ㄎㄜ)蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)：🍎🍎🍎🍎🍎，英(ㄧㄥ)文(ㄨㄣˊ)是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧ)個(˙ㄍㄜ)？",
        options: ["three", "four", "five", "six"],
        answer: 2,
        explain: "1 one, 2 two, 3 three, 4 four, 5 five！共(ㄍㄨㄥˋ)有(ㄧㄡˇ) five 顆(ㄎㄜ)！"
      }
    ]
  }
};

// State
let activeSubject = "chinese";
let activeHwIndex = 0;
let showTrace = true;
const mcAnswers = {}; // qId -> { chosenIdx, correct }
const hwScores = {};  // hwId -> { score, accuracy, center, strokeScore, stars, feedback }

// Canvas Handwriting State
let strokes = []; // array of arrays of {x, y}
let currentStroke = null;
let isDrawing = false;

function getSubjectMaxScore(subjId) {
  if (subjId === "chinese") return 100; // 5 hw (40) + 4 mc (30) + 3 reading (30)
  return 100;
}

function getSubjectScore(subjId) {
  if (subjId === "chinese") {
    const hwTotal = HANDWRITING_ITEMS.reduce((sum, h) => sum + ((hwScores[h.id]?.score || 0) * 0.08), 0); // max 40
    const mcQs = [...EXAM_DATA.chinese.questions, ...EXAM_DATA.chinese.reading.questions];
    const perQ = 60 / mcQs.length;
    const mcTotal = mcQs.reduce((sum, q) => sum + (mcAnswers[q.id]?.correct ? perQ : 0), 0);
    return Math.round(hwTotal + mcTotal);
  }
  const qs = EXAM_DATA[subjId].questions;
  const perQ = 100 / qs.length;
  return Math.round(qs.reduce((sum, q) => sum + (mcAnswers[q.id]?.correct ? perQ : 0), 0));
}

function updateTotalScore() {
  const sum = SUBJECTS.reduce((acc, s) => acc + getSubjectScore(s.id), 0);
  document.getElementById("totalScoreNum").textContent = sum;
}

function renderTabs() {
  const tabsEl = document.getElementById("subjectTabs");
  tabsEl.innerHTML = "";
  SUBJECTS.forEach((s) => {
    const btn = document.createElement("button");
    btn.type = "button";
    const isActive = s.id === activeSubject;
    btn.className = "subj-tab" + (isActive ? " active" : "");
    if (isActive) btn.style.background = s.color;
    const sc = getSubjectScore(s.id);
    btn.innerHTML = `
      <span>${s.icon} ${r(s.label)}</span>
      <span class="subj-score-badge">${sc} / 100 ${r("分(ㄈㄣ)")}</span>
    `;
    btn.onclick = () => {
      activeSubject = s.id;
      renderAll();
    };
    tabsEl.appendChild(btn);
  });
}

function renderClockSVG(hour, minute) {
  const hAngle = ((hour % 12) + minute / 60) * 30;
  const mAngle = minute * 6;
  return `
    <svg width="130" height="130" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="54" fill="#fffbeb" stroke="#f59e0b" stroke-width="4"/>
      <text x="55" y="20" font-size="11" font-weight="bold" fill="#334155">12</text>
      <text x="98" y="64" font-size="11" font-weight="bold" fill="#334155">3</text>
      <text x="57" y="108" font-size="11" font-weight="bold" fill="#334155">6</text>
      <text x="14" y="64" font-size="11" font-weight="bold" fill="#334155">9</text>
      <line x1="60" y1="60" x2="60" y2="32" stroke="#1e293b" stroke-width="4.5" stroke-linecap="round" transform="rotate(${hAngle} 60 60)"/>
      <line x1="60" y1="60" x2="60" y2="20" stroke="#ef4444" stroke-width="3" stroke-linecap="round" transform="rotate(${mAngle} 60 60)"/>
      <circle cx="60" cy="60" r="4.5" fill="#1e293b"/>
    </svg>
  `;
}

function renderQuestionsList(questions, startNum = 1) {
  return questions.map((q, i) => {
    const prev = mcAnswers[q.id];
    const visualHtml = q.clock
      ? `<div class="q-visual-hint">${renderClockSVG(q.clock.hour, q.clock.minute)}</div>`
      : q.visual
      ? `<div class="q-visual-hint" style="font-size:1.15rem;font-weight:800;">${r(q.visual)}</div>`
      : "";

    const optsHtml = q.options.map((opt, idx) => {
      let cls = "opt-btn";
      if (prev) {
        if (idx === q.answer) cls += " correct";
        else if (idx === prev.chosenIdx && !prev.correct) cls += " wrong";
      }
      return `<button class="${cls}" type="button" data-qid="${q.id}" data-oidx="${idx}" ${prev ? "disabled" : ""}>
        <span>(${idx + 1})</span> <span>${r(opt)}</span>
      </button>`;
    }).join("");

    const fbClass = prev ? `q-feedback show ${prev.correct ? "ok" : "no"}` : "q-feedback";
    const fbText = prev
      ? (prev.correct ? `⭕ ${r("答(ㄉㄚˊ)對(ㄉㄨㄟˋ)了(˙ㄌㄜ)！")} ${r(q.explain)}` : `💡 ${r("再(ㄗㄞˋ)想(ㄒㄧㄤˇ)想(ㄒㄧㄤˇ)喔(˙ㄛ)！")} ${r(q.explain)}`)
      : "";

    return `
      <div class="q-item">
        <div class="q-prompt">${startNum + i}. ${r(q.prompt)}</div>
        ${visualHtml}
        <div class="options-grid">${optsHtml}</div>
        <div class="${fbClass}" id="fb_${q.id}">${fbText}</div>
      </div>
    `;
  }).join("");
}

function bindQuestionClicks(questions) {
  document.querySelectorAll(".opt-btn").forEach((btn) => {
    btn.onclick = () => {
      const qId = btn.getAttribute("data-qid");
      const oIdx = Number(btn.getAttribute("data-oidx"));
      const q = questions.find((x) => x.id === qId);
      if (!q || mcAnswers[qId]) return;
      mcAnswers[qId] = { chosenIdx: oIdx, correct: oIdx === q.answer };
      renderAll();
    };
  });
}

function renderHandwritingSection() {
  const item = HANDWRITING_ITEMS[activeHwIndex];
  const saved = hwScores[item.id];

  const pillsHtml = HANDWRITING_ITEMS.map((h, idx) => {
    const isAct = idx === activeHwIndex;
    const isDone = Boolean(hwScores[h.id]);
    return `<button class="char-pill ${isAct ? "active" : ""} ${isDone ? "done" : ""}" type="button" data-hw="${idx}">
      ${r(h.ruby)} ${isDone ? `(${hwScores[h.id].score}${r("分(ㄈㄣ)")})` : ""}
    </button>`;
  }).join("");

  const evalHtml = saved
    ? `
      <div class="score-meter">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:0.9rem;font-weight:800;color:#64748b;">${r("綜(ㄗㄨㄥˋ)合(ㄏㄜˊ)美(ㄇㄟˇ)感(ㄍㄢˇ)評(ㄆㄧㄥˊ)分(ㄈㄣ)")}</div>
            <div class="score-big">${saved.score} ${r("分(ㄈㄣ)")} ${"⭐".repeat(saved.stars)}</div>
          </div>
          <div style="font-size:2.2rem;">${saved.score >= 85 ? "🎉" : saved.score >= 65 ? "👍" : "💪"}</div>
        </div>
        <div class="metric-row"><span>${r("字(ㄗˋ)形(ㄒㄧㄥˊ)準(ㄓㄨㄣˇ)確(ㄑㄩㄝˋ)度(ㄉㄨˋ)")}</span><strong>${saved.accuracy}%</strong></div>
        <div class="bar-track"><div class="bar-fill" style="width:${saved.accuracy}%"></div></div>
        <div class="metric-row"><span>${r("置(ㄓˋ)中(ㄓㄨㄥ)與(ㄩˇ)大(ㄉㄚˋ)小(ㄒㄧㄠˇ)比(ㄅㄧˇ)例(ㄌㄧˋ)")}</span><strong>${saved.center}%</strong></div>
        <div class="bar-track"><div class="bar-fill" style="width:${saved.center}%"></div></div>
        <div class="metric-row"><span>${r("筆(ㄅㄧˇ)畫(ㄏㄨㄚˋ)結(ㄐㄧㄝˊ)構(ㄍㄡˋ)流(ㄌㄧㄡˊ)暢(ㄔㄤˋ)")}</span><strong>${saved.strokeScore}%</strong></div>
        <div class="bar-track"><div class="bar-fill" style="width:${saved.strokeScore}%"></div></div>
        <p style="margin-top:12px;font-weight:800;color:#0f766e;background:#ecfdf5;padding:10px 12px;border-radius:12px;">
          💬 ${r(saved.feedback)}
        </p>
      </div>
    `
    : `<div class="score-meter" style="color:#64748b;font-weight:700;">
        ✏️ ${r("用(ㄩㄥˋ)手(ㄕㄡˇ)指(ㄓˇ)或(ㄏㄨㄛˋ)觸(ㄔㄨˋ)控(ㄎㄨㄥˋ)筆(ㄅㄧˇ)在(ㄗㄞˋ)左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)格(ㄍㄜˊ)子(˙ㄗ)寫(ㄒㄧㄝˇ)好(ㄏㄠˇ)後(ㄏㄡˋ)，按(ㄢˋ)「幫(ㄅㄤ)我(ㄨㄛˇ)評(ㄆㄧㄥˊ)分(ㄈㄣ)」！")}
      </div>`;

  return `
    <section class="section-card">
      <div class="section-title">✍️ ${r("第(ㄉㄧˋ)一(ㄧ)關(ㄍㄨㄢ)：手(ㄕㄡˇ)寫(ㄒㄧㄝˇ)國(ㄍㄨㄛˊ)字(ㄗˋ)與(ㄩˇ)注(ㄓㄨˋ)音(ㄧㄣ)美(ㄇㄟˇ)醜(ㄔㄡˇ)評(ㄆㄧㄥˊ)分(ㄈㄣ)")}</div>
      <div class="char-picker">${pillsHtml}</div>
      <div class="handwriting-wrap">
        <div class="pad-column">
          <div class="canvas-box">
            <svg class="grid-overlay" viewBox="0 0 300 300">
              <line x1="150" y1="0" x2="150" y2="300" stroke="#cbd5e1" stroke-dasharray="6 6" stroke-width="2"/>
              <line x1="0" y1="150" x2="300" y2="150" stroke="#cbd5e1" stroke-dasharray="6 6" stroke-width="2"/>
              <line x1="0" y1="0" x2="300" y2="300" stroke="#e2e8f0" stroke-dasharray="5 7" stroke-width="1.5"/>
              <line x1="300" y1="0" x2="0" y2="300" stroke="#e2e8f0" stroke-dasharray="5 7" stroke-width="1.5"/>
            </svg>
            <div class="trace-ghost ${item.isBopomofo ? "bopomofo" : ""}" style="display:${showTrace ? "grid" : "none"};">${item.char}</div>
            <canvas id="writeCanvas" width="300" height="300"></canvas>
          </div>
          <div class="pad-controls">
            <button class="pad-btn ${showTrace ? "active-trace" : ""}" id="toggleTraceBtn" type="button">👁️ ${r("描(ㄇㄧㄠˊ)紅(ㄏㄨㄥˊ)提(ㄊㄧˊ)示(ㄕˋ)")}</button>
            <button class="pad-btn" id="undoBtn" type="button">↩️ ${r("重(ㄔㄨㄥˊ)寫(ㄒㄧㄝˇ)一(ㄧ)筆(ㄅㄧˇ)")}</button>
            <button class="pad-btn" id="clearBtn" type="button">🧹 ${r("全(ㄑㄩㄢˊ)部(ㄅㄨˋ)清(ㄑㄧㄥ)除(ㄔㄨˊ)")}</button>
            <button class="pad-btn grade" id="gradeBtn" type="button">🌟 ${r("幫(ㄅㄤ)我(ㄨㄛˇ)評(ㄆㄧㄥˊ)分(ㄈㄣ)！")}</button>
          </div>
        </div>
        <div class="eval-panel">
          <div class="target-showcase">
            <div class="target-big-box">${r(item.ruby)}</div>
            <div>
              <div style="font-weight:900;font-size:1.1rem;margin-bottom:4px;">${r("小(ㄒㄧㄠˇ)老(ㄌㄠˇ)師(ㄕ)筆(ㄅㄧˇ)順(ㄕㄨㄣˋ)提(ㄊㄧˊ)醒(ㄒㄧㄥˇ)")}</div>
              <div style="color:#475569;font-weight:700;">${r(item.tip)}</div>
            </div>
          </div>
          ${evalHtml}
        </div>
      </div>
    </section>
  `;
}

function redrawCanvas() {
  const canvas = document.getElementById("writeCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 13;

  strokes.forEach((stroke) => {
    if (stroke.length === 0) return;
    ctx.beginPath();
    ctx.moveTo(stroke[0].x, stroke[0].y);
    for (let i = 1; i < stroke.length; i++) {
      ctx.lineTo(stroke[i].x, stroke[i].y);
    }
    ctx.stroke();
  });
}

function setupCanvasEvents() {
  const canvas = document.getElementById("writeCanvas");
  if (!canvas) return;

  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height
    };
  };

  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    isDrawing = true;
    currentStroke = [getPos(e)];
    strokes.push(currentStroke);
    redrawCanvas();
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!isDrawing || !currentStroke) return;
    e.preventDefault();
    currentStroke.push(getPos(e));
    redrawCanvas();
  });

  const endDraw = () => {
    isDrawing = false;
    currentStroke = null;
  };
  canvas.addEventListener("pointerup", endDraw);
  canvas.addEventListener("pointercancel", endDraw);

  document.querySelectorAll(".char-pill").forEach((btn) => {
    btn.onclick = () => {
      activeHwIndex = Number(btn.getAttribute("data-hw"));
      strokes = [];
      renderAll();
    };
  });

  document.getElementById("toggleTraceBtn").onclick = () => {
    showTrace = !showTrace;
    renderAll();
  };

  document.getElementById("undoBtn").onclick = () => {
    strokes.pop();
    redrawCanvas();
  };

  document.getElementById("clearBtn").onclick = () => {
    strokes = [];
    redrawCanvas();
  };

  document.getElementById("gradeBtn").onclick = () => evaluateHandwriting();
  redrawCanvas();
}

// Evaluate character accuracy, centering/proportion, and stroke structure
function evaluateHandwriting() {
  const canvas = document.getElementById("writeCanvas");
  if (!canvas || strokes.length === 0) {
    alert("請先在格子裡寫字喔！");
    return;
  }

  const item = HANDWRITING_ITEMS[activeHwIndex];
  const size = 150;

  // 1. Render user strokes onto 150x150 offscreen canvas
  const uCan = document.createElement("canvas");
  uCan.width = size;
  uCan.height = size;
  const uCtx = uCan.getContext("2d");
  uCtx.lineCap = "round";
  uCtx.lineJoin = "round";
  uCtx.strokeStyle = "#000";
  uCtx.lineWidth = 7;
  strokes.forEach((st) => {
    if (!st.length) return;
    uCtx.beginPath();
    uCtx.moveTo(st[0].x / 2, st[0].y / 2);
    for (let i = 1; i < st.length; i++) uCtx.lineTo(st[i].x / 2, st[i].y / 2);
    uCtx.stroke();
  });

  // 2. Render reference character template onto 150x150 offscreen canvas
  const rCan = document.createElement("canvas");
  rCan.width = size;
  rCan.height = size;
  const rCtx = rCan.getContext("2d");
  rCtx.fillStyle = "#000";
  rCtx.textAlign = "center";
  rCtx.textBaseline = "middle";
  rCtx.font = item.isBopomofo
    ? "700 68px 'PingFang TC', 'Noto Sans TC', sans-serif"
    : "700 108px 'PingFang TC', 'Noto Sans TC', sans-serif";
  rCtx.fillText(item.char, size / 2, size / 2);

  // Dilated reference for tolerance
  const rDil = document.createElement("canvas");
  rDil.width = size;
  rDil.height = size;
  const dCtx = rDil.getContext("2d");
  for (let dx = -5; dx <= 5; dx += 2) {
    for (let dy = -5; dy <= 5; dy += 2) {
      dCtx.drawImage(rCan, dx, dy);
    }
  }

  const uData = uCtx.getImageData(0, 0, size, size).data;
  const rData = rCan.getImageData(0, 0, size, size).data;
  const dData = dCtx.getImageData(0, 0, size, size).data;

  let uPixels = 0, rPixels = 0, hitUser = 0, hitRef = 0;
  let sumX = 0, sumY = 0;
  let minX = size, maxX = 0, minY = size, maxY = 0;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const aIdx = (y * size + x) * 4 + 3;
      const uOn = uData[aIdx] > 40;
      const rOn = rData[aIdx] > 40;
      const dOn = dData[aIdx] > 40;

      if (uOn) {
        uPixels++;
        sumX += x;
        sumY += y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (dOn) hitUser++;
      }
      if (rOn) {
        rPixels++;
        // Check if user drew near this reference pixel
        if (uOn || (x > 2 && uData[((y) * size + (x - 2)) * 4 + 3] > 40)) {
          hitRef++;
        }
      }
    }
  }

  if (uPixels < 30) {
    alert("筆畫太少囉，請完整寫完再評分！");
    return;
  }

  const precision = hitUser / uPixels;
  const recall = Math.min(1, (hitRef / Math.max(1, rPixels)) * 1.45);
  const accuracy = Math.round(Math.min(100, (precision * 0.62 + recall * 0.38) * 105));

  // Centering & size proportion
  const cx = sumX / uPixels;
  const cy = sumY / uPixels;
  const distFromCenter = Math.hypot(cx - size / 2, cy - size / 2);
  const boxW = maxX - minX;
  const boxH = maxY - minY;
  const sizeOk = (boxW > 38 && boxH > 38 && boxW < 138 && boxH < 138) ? 100 : 72;
  const centerScore = Math.round(Math.max(40, Math.min(100, 100 - distFromCenter * 1.1) * 0.6 + sizeOk * 0.4));

  // Stroke structure
  const sCount = strokes.length;
  const strokeScore = (sCount >= 2 && sCount <= 8) ? 95 : sCount === 1 ? 70 : 75;

  const total = Math.round(accuracy * 0.55 + centerScore * 0.3 + strokeScore * 0.15);
  const stars = total >= 85 ? 3 : total >= 65 ? 2 : 1;

  let feedback = "";
  if (total >= 88) {
    feedback = "太(ㄊㄞˋ)美(ㄇㄟˇ)了(˙ㄌㄜ)！站(ㄓㄢˋ)在(ㄗㄞˋ)格(ㄍㄜˊ)子(˙ㄗ)正(ㄓㄥˋ)中(ㄓㄨㄥ)間(ㄐㄧㄢ)，像(ㄒㄧㄤˋ)小(ㄒㄧㄠˇ)小(ㄒㄧㄠˇ)書(ㄕㄨ)法(ㄈㄚˇ)家(ㄐㄧㄚ)！";
  } else if (total >= 70) {
    feedback = distFromCenter > 16
      ? "寫(ㄒㄧㄝˇ)得(˙ㄉㄜ)很(ㄏㄣˇ)棒(ㄅㄤˋ)喔(˙ㄛ)！下(ㄒㄧㄚˋ)次(ㄘˋ)再(ㄗㄞˋ)往(ㄨㄤˇ)格(ㄍㄜˊ)子(˙ㄗ)中(ㄓㄨㄥ)間(ㄐㄧㄢ)靠(ㄎㄠˋ)一(ㄧ)點(ㄉㄧㄢˇ)會(ㄏㄨㄟˋ)更(ㄍㄥˋ)美(ㄇㄟˇ)！"
      : "很(ㄏㄣˇ)工(ㄍㄨㄥ)整(ㄓㄥˇ)喔(˙ㄛ)！再(ㄗㄞˋ)照(ㄓㄠˋ)著(˙ㄓㄜ)描(ㄇㄧㄠˊ)紅(ㄏㄨㄥˊ)練(ㄌㄧㄢˋ)習(ㄒㄧˊ)一(ㄧ)次(ㄘˋ)就(ㄐㄧㄡˋ)滿(ㄇㄢˇ)分(ㄈㄣ)了(˙ㄌㄜ)！";
  } else {
    feedback = "加(ㄐㄧㄚ)油(ㄧㄡˊ)喔(˙ㄛ)！試(ㄕˋ)著(˙ㄓㄜ)打(ㄉㄚˇ)開(ㄎㄞ)「描(ㄇㄧㄠˊ)紅(ㄏㄨㄥˊ)提(ㄊㄧˊ)示(ㄕˋ)」，一(ㄧ)筆(ㄅㄧˇ)一(ㄧ)畫(ㄏㄨㄚˋ)慢(ㄇㄢˋ)慢(ㄇㄢˋ)寫(ㄒㄧㄝˇ)！";
  }

  hwScores[item.id] = { score: total, accuracy, center: centerScore, strokeScore, stars, feedback };
  renderAll();
}

function renderMain() {
  const mainEl = document.getElementById("examMain");

  if (activeSubject === "chinese") {
    const c = EXAM_DATA.chinese;
    mainEl.innerHTML = `
      ${renderHandwritingSection()}
      <section class="section-card">
        <div class="section-title">📝 ${r(c.mcTitle)}</div>
        ${renderQuestionsList(c.questions, 1)}
      </section>
      <section class="section-card">
        <div class="section-title">📖 ${r(c.reading.title)}</div>
        <div class="reading-passage">${r(c.reading.passage)}</div>
        ${renderQuestionsList(c.reading.questions, 1)}
      </section>
    `;
    setupCanvasEvents();
    bindQuestionClicks([...c.questions, ...c.reading.questions]);
  } else {
    const subjData = EXAM_DATA[activeSubject];
    mainEl.innerHTML = `
      <section class="section-card">
        <div class="section-title">🌟 ${r(subjData.mcTitle)}</div>
        ${renderQuestionsList(subjData.questions, 1)}
      </section>
    `;
    bindQuestionClicks(subjData.questions);
  }
}

function openReport() {
  const body = document.getElementById("reportBody");
  let total = 0;
  const rows = SUBJECTS.map((s) => {
    const sc = getSubjectScore(s.id);
    total += sc;
    return `
      <div class="report-row">
        <span>${s.icon} ${r(s.label)}</span>
        <span style="color:${s.color};font-size:1.15rem;">${sc} / 100 ${r("分(ㄈㄣ)")}</span>
      </div>
    `;
  }).join("");

  const avg = Math.round(total / SUBJECTS.length);
  const msg = avg >= 85
    ? "超(ㄔㄠ)級(ㄐㄧˊ)厲(ㄌㄧˋ)害(ㄏㄞˋ)！你(ㄋㄧˇ)是(ㄕˋ)小(ㄒㄧㄠˇ)一(ㄧ)期(ㄑㄧˊ)末(ㄇㄛˋ)考(ㄎㄠˇ)小(ㄒㄧㄠˇ)英(ㄧㄥ)雄(ㄒㄩㄥˊ)！"
    : "表(ㄅㄧㄠˇ)現(ㄒㄧㄢˋ)很(ㄏㄣˇ)棒(ㄅㄤˋ)喔(˙ㄛ)！把(ㄅㄚˇ)還(ㄏㄞˊ)沒(ㄇㄟˊ)寫(ㄒㄧㄝˇ)完(ㄨㄢˊ)的(˙ㄉㄜ)題(ㄊㄧˊ)目(ㄇㄨˋ)和(ㄏㄢˋ)手(ㄕㄡˇ)寫(ㄒㄧㄝˇ)字(ㄗˋ)補(ㄅㄨˇ)完(ㄨㄢˊ)會(ㄏㄨㄟˋ)更(ㄍㄥˋ)高(ㄍㄠ)分(ㄈㄣ)！";

  body.innerHTML = `
    ${rows}
    <div style="text-align:center;margin-top:16px;padding:16px;background:#fffbeb;border-radius:18px;">
      <div style="font-size:1.5rem;font-weight:900;color:#b45309;">${r("總(ㄗㄨㄥˇ)分(ㄈㄣ)")}：${total} / 400 ${r("分(ㄈㄣ)")}</div>
      <p style="margin-top:8px;font-weight:800;color:#374151;">${r(msg)}</p>
    </div>
  `;
  document.getElementById("reportModal").classList.add("open");
}

function renderAll() {
  renderTabs();
  renderMain();
  updateTotalScore();
}

document.getElementById("openReportBtn").onclick = openReport;
document.getElementById("closeReportBtn").onclick = () => {
  document.getElementById("reportModal").classList.remove("open");
};
document.getElementById("reportModal").onclick = (e) => {
  if (e.target.id === "reportModal") document.getElementById("reportModal").classList.remove("open");
};

renderAll();
