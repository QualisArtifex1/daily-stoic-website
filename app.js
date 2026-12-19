const bindings = ["#591523","#602125","#50121d","#70271f","#501722","#632226","#6c192a","#55141f"];
const card = document.querySelector(".quote-card");
const quoteElement = document.querySelector(".quote");
const attributionElement = document.querySelector(".attribution");

let quotes = [];
let renderedDateKey = "";

function dateKey(date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function getQuoteForDate(date) {
  const month = date.toLocaleString("en-US", { month: "long" });
  const day = date.getDate();
  return quotes.find((item) => item.month === month && item.day === day) ?? quotes[0];
}

function renderDailyQuote() {
  const today = new Date();
  const currentDateKey = dateKey(today);
  if (!quotes.length || currentDateKey === renderedDateKey) return;

  const dailyQuote = getQuoteForDate(today);
  const binding = bindings[(dailyQuote.dayNumber - 1) % bindings.length];
  document.body.style.setProperty("--leather", binding);
  const time = card.querySelector("time");
  time.textContent = dailyQuote.date;
  time.dateTime = [today.getFullYear(), String(today.getMonth()+1).padStart(2,"0"), String(today.getDate()).padStart(2,"0")].join("-");
  card.querySelector("h1").textContent = dailyQuote.title.replace(/’([ST])\b/g, match => match.toLowerCase());
  card.setAttribute("aria-label", `Daily Stoic quote for ${dailyQuote.date}`);

  quoteElement.className = "quote";
  if (dailyQuote.quote.length > 430) quoteElement.classList.add("quote--long");
  else if (dailyQuote.quote.length > 260) quoteElement.classList.add("quote--medium");
  quoteElement.textContent = `“${dailyQuote.quote}”`;

  attributionElement.querySelector(".author").textContent = dailyQuote.author;
  attributionElement.querySelector("cite").textContent = dailyQuote.work;
  renderedDateKey = currentDateKey;
}

async function start() {
  const response = await fetch(new URL("./app/quotes.json", import.meta.url));
  if (!response.ok) throw new Error(`Unable to load quotes: ${response.status}`);
  quotes = await response.json();
  renderDailyQuote();
  window.setInterval(renderDailyQuote, 60_000);
}

start().catch((error) => {
  console.error(error);
  quoteElement.textContent = "The reading could not load. Please refresh the page to try again.";
});
