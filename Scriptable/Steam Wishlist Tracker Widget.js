const url = "https://raw.githubusercontent.com/kotaaaaaaaa12/Steam-Wishlist-Tracker/main/wishlist_sale_under_1000.json";

let req = new Request(url);
req.headers = { "Cache-Control": "no-cache" };
let text = await req.loadString();
console.log("status: " + req.response.statusCode);
console.log(text.slice(0, 200));
let games = JSON.parse(text);

// 重複排除（appidでユニーク）
let seen = new Set();
games = games.filter(game => {
  if (seen.has(game.appid)) return false;
  seen.add(game.appid);
  return true;
});

// 割引率大きい順にソート
games = games
  .sort((a, b) => b.discount_percent - a.discount_percent)
  .slice(0, 16);

// Widget作成
let widget = new ListWidget();
widget.backgroundColor = new Color("#1e1e1e");

// --- タイトル追加 ---
let header = widget.addText("Steam セールで1000円以下のゲーム");
header.font = Font.boldSystemFont(16);
header.textColor = Color.white();
header.centerAlignText();
widget.addSpacer(8);

let mainStack = widget.addStack();
mainStack.layoutVertically();
mainStack.spacing = 6;

let cols = 2;
let colWidth = 150;

function hsvToColor(h, s, v) {
  let i = Math.floor(h * 6);
  let f = h * 6 - i;
  let p = v * (1 - s);
  let q = v * (1 - f * s);
  let t = v * (1 - (1 - f) * s);

  let r, g, b;

  switch (i % 6) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
  }

  return new Color(
    `#${((1 << 24) +
      (Math.round(r * 255) << 16) +
      (Math.round(g * 255) << 8) +
      Math.round(b * 255))
      .toString(16)
      .slice(1)}`
  );
}

function discountToColor(discount) {
  if (discount >= 100) {
    return hsvToColor(280/360, 1, 1);
  }

  let hue;

  if (discount <= 50) {
    let t = (discount - 1) / 49;
    hue = 220 - (160 * t);
  } else {
    let t = (discount - 50) / 49;
    hue = 60 - (60 * t);
  }

  return hsvToColor(hue / 360, 1, 1);
}

for (let i = 0; i < games.length; i += cols) {
  let rowStack = mainStack.addStack();
  rowStack.layoutHorizontally();
  rowStack.spacing = 10;

  for (let j = 0; j < cols; j++) {
    if (i + j >= games.length) break;
    let game = games[i + j];

    let colStack = rowStack.addStack();
    colStack.layoutVertically();
    colStack.spacing = 2;
    colStack.size = new Size(colWidth, 0);

    // タップでストアページを開く
    colStack.url = `https://store.steampowered.com/app/${game.appid}`;
    // Steamアプリで開きたい場合はこちら
    // colStack.url = `steam://openurl/https://store.steampowered.com/app/${game.appid}`;

    let title = colStack.addText(game.name);
    title.font = Font.mediumSystemFont(12);
    title.textColor = Color.white();
    title.lineLimit = 0;
    title.minimumScaleFactor = 0.7;

    let priceStack = colStack.addStack();
    priceStack.layoutHorizontally();
    priceStack.spacing = 4;

    let discountText = `${game.discount_percent}%OFF`;
    let discountColor = discountToColor(game.discount_percent);

    let discount = priceStack.addText(discountText);
    discount.font = Font.semiboldSystemFont(12);
    discount.textColor = discountColor;

    let price = priceStack.addText(`${game.final_price}円`);
    price.font = Font.mediumSystemFont(12);
    price.textColor = Color.white();

    colStack.addSpacer(4);
  }
}

Script.setWidget(widget);
widget.presentLarge();
Script.complete();
