// ===== PhishGuard detection logic =====
// Every trick found adds points. Total max = 100.

// ---------- Word lists ----------
var URGENCY_WORDS = ["urgent", "act now", "immediately", "expire", "limited time", "verify now", "2 hours left"];
var FEAR_WORDS = ["blocked", "suspended", "legal action", "police", "fine", "arrest", "account closed"];
var AUTHORITY_WORDS = ["bank", "jazzcash", "easypaisa", "nadra", "fia", "hec", "university admin"];
var GREED_WORDS = ["won", "lottery", "prize", "free", "cashback", "gift", "congratulations"];

// Psychology explanation shown for each trick
var PSYCHOLOGY = {
  urgency: "Urgency creates panic. Brain uses fast thinking and skips checking.",
  fear: "Fear triggers amygdala hijack. You obey to avoid punishment.",
  authority: "Milgram effect - we obey people who sound official.",
  greed: "Curiosity + reward. Brain focuses on prize, ignores risk.",
  link: "Fake links exploit trust in familiar brands. Your eyes skim, your guard drops.",
  sender: "A real bank never uses free email. This mismatch exploits brand trust."
};

// ---------- Helpers ----------
function hasAnyWord(text, words) {
  for (var i = 0; i < words.length; i++) {
    if (text.indexOf(words[i]) !== -1) return words[i];
  }
  return null;
}

// Check the link for shorteners, insecure http, IP addresses, or misspellings
function checkLink(link) {
  if (!link) return null;
  var l = link.toLowerCase();
  if (l.indexOf("bit.ly") !== -1 || l.indexOf("tinyurl") !== -1 || l.indexOf("t.ly") !== -1) return "shortened link";
  if (l.indexOf("http://") === 0) return "insecure http link";
  if (l.indexOf("192.") !== -1) return "IP address link";
  if (l.indexOf("jazzcashh") !== -1) return "misspelled domain";
  return null;
}

// ---------- Main detection ----------
function analyzeEmail(sender, subject, body, link) {
  // Rule 1: convert all text to lowercase first
  var allText = (sender + " " + subject + " " + body).toLowerCase();
  var bodyLower = (subject + " " + body).toLowerCase();
  var tricks = [];

  function addTrick(name, points, psyKey) {
    tricks.push({ name: name, points: points, psychology: PSYCHOLOGY[psyKey] });
  }

  var found;

  found = hasAnyWord(allText, URGENCY_WORDS);
  if (found) addTrick('Urgency (found: "' + found + '")', 15, "urgency");

  found = hasAnyWord(allText, FEAR_WORDS);
  if (found) addTrick('Fear (found: "' + found + '")', 15, "fear");

  found = hasAnyWord(allText, AUTHORITY_WORDS);
  if (found) addTrick('Authority (found: "' + found + '")', 10, "authority");

  found = hasAnyWord(allText, GREED_WORDS);
  if (found) addTrick('Greed (found: "' + found + '")', 15, "greed");

  // Suspicious link = +25
  var linkProblem = checkLink(link);
  if (linkProblem) addTrick("Suspicious Link (" + linkProblem + ")", 25, "link");

  // Sender mismatch = +20: official brand mentioned, but sender uses a free email
  var mentionsBrand = hasAnyWord(bodyLower, ["bank", "jazzcash", "nadra"]);
  var senderLower = sender.toLowerCase();
  var freeEmail = senderLower.indexOf("@gmail.com") !== -1 || senderLower.indexOf("@yahoo.com") !== -1;
  if (mentionsBrand && freeEmail) {
    addTrick("Sender Mismatch (official name but " + sender + ")", 20, "sender");
  }

  // Total, capped at 100
  var total = 0;
  for (var i = 0; i < tricks.length; i++) total += tricks[i].points;
  if (total > 100) total = 100;

  return { total: total, tricks: tricks };
}

// ---------- UI functions ----------
function getRiskLevel(total) {
  if (total <= 30) return "safe";
  if (total <= 60) return "suspicious";
  return "dangerous";
}

var RISK_LABELS = { safe: "Safe", suspicious: "Suspicious", dangerous: "Dangerous" };
var ADVICE = {
  safe: "This email looks safe. Still, never share your CNIC, OTP, or PIN with anyone who asks.",
  suspicious: "Be careful. Do not click any links. Contact the company using the official number from their website.",
  dangerous: "This is very likely a phishing scam. Do not reply, do not click links, and report/delete the email."
};

function showResult(result) {
  var level = getRiskLevel(result.total);

  // Score circle color + number
  document.getElementById("scoreCircle").className = "score-circle " + level;
  document.getElementById("scoreNum").textContent = result.total;

  // Risk label
  var label = document.getElementById("riskLabel");
  label.textContent = RISK_LABELS[level];
  label.className = "score-label label-" + level;

  // Tricks list with a psychology line for each trick
  var list = document.getElementById("tricksList");
  list.innerHTML = "";
  if (result.tricks.length === 0) {
    var empty = document.createElement("li");
    empty.textContent = "No manipulation tricks found in this email.";
    list.appendChild(empty);
  } else {
    for (var i = 0; i < result.tricks.length; i++) {
      var t = result.tricks[i];
      var li = document.createElement("li");
      var strong = document.createElement("strong");
      strong.textContent = t.name + " (+" + t.points + " points)";
      var psy = document.createElement("span");
      psy.className = "psy";
      psy.textContent = t.psychology;
      li.appendChild(strong);
      li.appendChild(psy);
      list.appendChild(li);
    }
  }

  // Advice box
  document.getElementById("adviceBox").textContent = ADVICE[level];

  // Breakdown bars: points earned per trick out of its maximum
  var bars = document.getElementById("breakdownBars");
  bars.innerHTML = "";
  var sources = [
    { name: "Urgency", points: 15 },
    { name: "Fear", points: 15 },
    { name: "Authority", points: 10 },
    { name: "Greed", points: 15 },
    { name: "Suspicious Link", points: 25 },
    { name: "Sender Mismatch", points: 20 }
  ];
  for (var j = 0; j < sources.length; j++) {
    var s = sources[j];
    var earned = 0;
    for (var k = 0; k < result.tricks.length; k++) {
      if (result.tricks[k].name.indexOf(s.name) === 0) earned = s.points;
    }

    var row = document.createElement("div");
    row.className = "bar-row";

    var title = document.createElement("div");
    title.className = "bar-title";
    var nameSpan = document.createElement("span");
    nameSpan.textContent = s.name;
    var ptsSpan = document.createElement("span");
    ptsSpan.textContent = earned + " / " + s.points;
    title.appendChild(nameSpan);
    title.appendChild(ptsSpan);

    var track = document.createElement("div");
    track.className = "bar-track";
    var fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = (earned / s.points) * 100 + "%";
    if (level === "dangerous") fill.style.background = "#e4573d";
    else if (level === "suspicious") fill.style.background = "#e3a72f";
    track.appendChild(fill);

    row.appendChild(title);
    row.appendChild(track);
    bars.appendChild(row);
  }

  // Reveal the result and breakdown cards
  document.getElementById("resultCard").classList.remove("hidden");
  document.getElementById("breakdownCard").classList.remove("hidden");
}

// ---------- Demo emails (auto-fill the form) ----------
var DEMOS = {
  safe: {
    sender: "team@company-newsletter.com",
    subject: "Your weekly team update",
    body: "Hi, here is your weekly project update. The meeting is on Friday at 10am in the main office. Have a great day!",
    link: ""
  },
  jazzcash: {
    sender: "support@jazzcashhelp.com@gmail.com",
    subject: "URGENT: Your JazzCash account will be blocked in 2 hours left",
    body: "Dear customer, your JazzCash account has been reported for illegal activity. Legal action and a fine will be applied by police if you do not verify now. Immediately confirm your CNIC and PIN or your account closed permanently.",
    link: "http://192.168.1.5/jazzcash-verify"
  },
  prize: {
    sender: "winner@easypaisa-prize.tk@yahoo.com",
    subject: "CONGRATULATIONS! You WON the Easypaisa lottery",
    body: "Congratulations! You have won a free prize of Rs. 500,000 cashback in the Easypaisa gift lottery. Claim your prize now, limited time offer. Send your CNIC and bank details to receive your gift immediately.",
    link: "https://bit.ly/easypaisa-prize"
  }
};

function fillDemo(key) {
  var d = DEMOS[key];
  document.getElementById("sender").value = d.sender;
  document.getElementById("subject").value = d.subject;
  document.getElementById("body").value = d.body;
  document.getElementById("link").value = d.link;
}

// ---------- Wire up events ----------
document.getElementById("checkBtn").addEventListener("click", function () {
  var sender = document.getElementById("sender").value.trim();
  var subject = document.getElementById("subject").value.trim();
  var body = document.getElementById("body").value.trim();
  var link = document.getElementById("link").value.trim();

  // Empty form check
  if (!sender && !subject && !body) {
    alert("Please paste email first");
    return;
  }

  var result = analyzeEmail(sender, subject, body, link);
  showResult(result);
});

// Demo buttons auto-fill the form, then run the check right away
var demoButtons = document.querySelectorAll(".demo-btn");
for (var d = 0; d < demoButtons.length; d++) {
  demoButtons[d].addEventListener("click", function () {
    fillDemo(this.getAttribute("data-demo"));
    document.getElementById("checkBtn").click();
  });
}