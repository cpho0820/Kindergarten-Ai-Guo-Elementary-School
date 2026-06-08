const classes = ["海豚班", "鯨魚班", "企鵝班", "小熊班"];
const activeClassKey = "aiguo-kindergarten-active-class-v2";
const familyKey = "aiguo-kindergarten-family-wall-v2";
const recordsKey = "aiguo-kindergarten-records-v2";

const blockedTerms = [
  "幹你娘", "幹你媽", "幹您娘", "幹拎娘", "幹林娘", "幹譙", "幹",
  "淦", "肏", "ㄍㄢ", "gan", "靠北", "靠杯", "靠腰", "三小", "殺小",
  "操你媽", "操你娘", "他媽的", "媽的", "ㄇㄉ", "md", "雞掰", "機掰", "姬掰", "懶叫",
  "白痴", "智障", "低能", "腦殘", "廢物", "垃圾", "人渣", "賤人",
  "王八蛋", "混蛋", "畜生", "死小孩", "死三八", "去死", "找死",
  "閉嘴", "滾開", "滾蛋", "爛人", "臭俗辣", "俗辣", "北七", "87",
  "婊子", "破麻", "賤貨", "臭婊", "肥宅", "死胖子", "死肥仔",
  "死老人", "死殘廢", "死同性戀", "娘炮", "死娘炮", "低端人口",
  "支那", "台巴子", "外勞滾", "原住民滾", "客家死要錢", "母豬",
  "強姦", "輪姦", "性侵", "自殺去", "你去自殺"
];

const defaultFamilyPosts = [
  {
    parentName: "陳小晴媽媽",
    childClass: "海豚班",
    message: "孩子回家一直分享今天的合作遊戲，還主動說要把玩具收好。謝謝老師每天溫柔陪伴。",
    date: "2026-06-06",
    photo: null
  },
  {
    parentName: "許品安爸爸",
    childClass: "鯨魚班",
    message: "今天看到孩子願意嘗試新的任務，也更會說出自己的需要，謝謝老師細心引導。",
    date: "2026-06-06",
    photo: null
  },
  {
    parentName: "林以安爸爸",
    childClass: "小熊班",
    message: "看到孩子願意在團體前說出自己的想法，真的很感動。這是很珍貴的一步。",
    date: "2026-06-05",
    photo: null
  }
];

const defaultRecords = [
  {
    recordClass: "海豚班",
    activityTitle: "校園自然尋寶",
    activityDate: "2026-06-02",
    activityNote: "孩子在校園裡尋找不同形狀的葉子，完成觀察後回到教室分享自己的發現。",
    photo: null
  },
  {
    recordClass: "鯨魚班",
    activityTitle: "故事劇場",
    activityDate: "2026-06-03",
    activityNote: "透過角色扮演理解故事情節，也在同伴回應中練習傾聽與接續表達。",
    photo: null
  },
  {
    recordClass: "企鵝班",
    activityTitle: "色彩小實驗",
    activityDate: "2026-06-04",
    activityNote: "孩子用滴管觀察顏色混合，從等待、輪流到描述變化，練習把看到的現象說出來。",
    photo: null
  },
  {
    recordClass: "小熊班",
    activityTitle: "生活小幫手",
    activityDate: "2026-06-05",
    activityNote: "孩子練習整理自己的物品，也一起討論怎麼照顧教室環境。",
    photo: null
  }
];

let activeClass = loadActiveClass();
let familyPosts = loadItems(familyKey, defaultFamilyPosts);
let activityRecords = loadItems(recordsKey, defaultRecords);

const activeClassSelect = document.querySelector("#activeClassSelect");
const familyForm = document.querySelector("#familyForm");
const recordForm = document.querySelector("#recordForm");
const familyWall = document.querySelector("#familyWall");
const recordList = document.querySelector("#recordList");
const emptyTemplate = document.querySelector("#emptyStateTemplate");
const familyError = document.querySelector("#familyError");
const recordError = document.querySelector("#recordError");

function loadActiveClass() {
  const stored = localStorage.getItem(activeClassKey);
  return classes.includes(stored) ? stored : classes[0];
}

function loadItems(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

function saveItems(key, items) {
  localStorage.setItem(key, JSON.stringify(items));
}

function saveActiveClass() {
  localStorage.setItem(activeClassKey, activeClass);
}

function formatDate(value) {
  if (!value) return new Date().toLocaleDateString("zh-TW");
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("zh-TW", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function escapeText(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeForModeration(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{Script=Han}\p{Script=Bopomofo}a-z0-9]/gu, "")
    .replace(/[ㄧ一]/g, "一")
    .replace(/[妳祢]/g, "你");
}

function validateCleanFields(fields) {
  const combined = normalizeForModeration(fields.join(""));
  const hit = blockedTerms.some((term) => combined.includes(normalizeForModeration(term)));
  if (hit) {
    throw new Error("留言包含不適當字眼，系統不予刊登；請修改後再送出。");
  }
}

function isClean(fields) {
  try {
    validateCleanFields(fields);
    return true;
  } catch {
    return false;
  }
}

function removeExistingBlockedContent() {
  const cleanFamilyPosts = familyPosts.filter((post) => isClean([post.parentName, post.message]));
  const cleanActivityRecords = activityRecords.filter((record) => isClean([record.activityTitle, record.activityNote]));

  if (cleanFamilyPosts.length !== familyPosts.length) {
    familyPosts = cleanFamilyPosts;
    saveItems(familyKey, familyPosts);
  }

  if (cleanActivityRecords.length !== activityRecords.length) {
    activityRecords = cleanActivityRecords;
    saveItems(recordsKey, activityRecords);
  }
}

function showError(target, message = "") {
  target.textContent = message;
  target.classList.toggle("is-visible", Boolean(message));
}

function makePlaceholder(label) {
  const hue = {
    "海豚班": "#4f9edb",
    "鯨魚班": "#0f9b8e",
    "企鵝班": "#8071d5",
    "小熊班": "#f36f5f"
  }[label] || "#f4b63d";

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="${hue}"/>
          <stop offset="1" stop-color="#fff3c8"/>
        </linearGradient>
      </defs>
      <rect width="900" height="620" fill="url(#bg)"/>
      <circle cx="720" cy="110" r="115" fill="rgba(255,255,255,.32)"/>
      <circle cx="155" cy="500" r="150" fill="rgba(255,255,255,.28)"/>
      <path d="M170 362c95-112 191-124 287-35 74 68 141 74 274 17v156H170z" fill="rgba(255,255,255,.52)"/>
      <text x="80" y="150" fill="#fff" font-family="Arial, sans-serif" font-size="54" font-weight="700">${label}</text>
      <text x="80" y="218" fill="rgba(255,255,255,.88)" font-family="Arial, sans-serif" font-size="32">Learning Moment</text>
    </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function readImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || file.size === 0) {
      resolve(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      reject(new Error("請選擇圖片檔。"));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("圖片讀取失敗。"));
    reader.readAsDataURL(file);
  });
}

function bindPreview(inputSelector, previewSelector) {
  const input = document.querySelector(inputSelector);
  const preview = document.querySelector(previewSelector);

  input.addEventListener("change", async () => {
    const file = input.files[0];
    preview.innerHTML = "";
    preview.classList.remove("is-visible");

    if (!file || file.size === 0) return;

    try {
      const image = await readImage(file);
      preview.innerHTML = `<img src="${image}" alt="照片預覽">`;
      preview.classList.add("is-visible");
    } catch (error) {
      preview.textContent = error.message;
      preview.classList.add("is-visible");
    }
  });
}

function renderEmpty(target) {
  target.append(emptyTemplate.content.cloneNode(true));
}

function updateActiveClassUI() {
  activeClassSelect.value = activeClass;
  document.querySelectorAll("[data-active-class]").forEach((node) => {
    node.textContent = activeClass;
  });
  document.querySelectorAll("[data-class-jump]").forEach((button) => {
    button.classList.toggle("is-current", button.dataset.classJump === activeClass);
  });
}

function renderFamilyWall() {
  familyWall.innerHTML = "";
  const visiblePosts = familyPosts.filter((post) => post.childClass === activeClass);

  if (!visiblePosts.length) {
    renderEmpty(familyWall);
    return;
  }

  visiblePosts.forEach((post) => {
    const article = document.createElement("article");
    article.className = "share-card";
    article.innerHTML = `
      <img src="${post.photo || makePlaceholder(post.childClass)}" alt="${escapeText(post.childClass)}家長分享照片">
      <div class="card-body">
        <div class="meta">
          <span class="badge">${escapeText(post.childClass)}</span>
          <span>${formatDate(post.date)}</span>
        </div>
        <h3>${escapeText(post.parentName)}</h3>
        <p>${escapeText(post.message)}</p>
      </div>
    `;
    familyWall.append(article);
  });
}

function renderRecords() {
  recordList.innerHTML = "";
  const visibleRecords = activityRecords.filter((record) => record.recordClass === activeClass);

  if (!visibleRecords.length) {
    renderEmpty(recordList);
    return;
  }

  visibleRecords.forEach((record) => {
    const article = document.createElement("article");
    article.className = "record-card";
    article.innerHTML = `
      <img src="${record.photo || makePlaceholder(record.recordClass)}" alt="${escapeText(record.activityTitle)}活動照片">
      <div class="card-body">
        <div class="meta">
          <span class="badge">${escapeText(record.recordClass)}</span>
          <span>${formatDate(record.activityDate)}</span>
        </div>
        <h3>${escapeText(record.activityTitle)}</h3>
        <p>${escapeText(record.activityNote)}</p>
      </div>
    `;
    recordList.append(article);
  });
}

function renderAll() {
  updateActiveClassUI();
  renderFamilyWall();
  renderRecords();
}

activeClassSelect.addEventListener("change", () => {
  activeClass = activeClassSelect.value;
  saveActiveClass();
  showError(familyError);
  showError(recordError);
  renderAll();
});

familyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showError(familyError);
  const formData = new FormData(familyForm);
  const parentName = formData.get("parentName").trim();
  const message = formData.get("message").trim();

  try {
    validateCleanFields([parentName, message]);
    const photo = await readImage(formData.get("photo"));
    familyPosts.unshift({
      parentName,
      childClass: activeClass,
      message,
      date: new Date().toISOString().slice(0, 10),
      photo
    });
    saveItems(familyKey, familyPosts);
    familyForm.reset();
    document.querySelector("#familyPreview").classList.remove("is-visible");
    document.querySelector("#familyPreview").innerHTML = "";
    renderFamilyWall();
  } catch (error) {
    showError(familyError, error.message);
  }
});

recordForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showError(recordError);
  const formData = new FormData(recordForm);
  const activityTitle = formData.get("activityTitle").trim();
  const activityNote = formData.get("activityNote").trim();

  try {
    validateCleanFields([activityTitle, activityNote]);
    const photo = await readImage(formData.get("activityPhoto"));
    activityRecords.unshift({
      recordClass: activeClass,
      activityTitle,
      activityDate: formData.get("activityDate"),
      activityNote,
      photo
    });
    saveItems(recordsKey, activityRecords);
    recordForm.reset();
    recordForm.elements.activityDate.value = new Date().toISOString().slice(0, 10);
    document.querySelector("#recordPreview").classList.remove("is-visible");
    document.querySelector("#recordPreview").innerHTML = "";
    renderRecords();
  } catch (error) {
    showError(recordError, error.message);
  }
});

document.querySelectorAll("[data-class-jump]").forEach((button) => {
  button.addEventListener("click", () => {
    activeClass = button.dataset.classJump;
    saveActiveClass();
    renderAll();
    document.querySelector("#family-wall").scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll("[data-clear]").forEach((button) => {
  button.addEventListener("click", () => {
    const target = button.dataset.clear;
    if (target === "family") {
      familyPosts = familyPosts.filter((post) => post.childClass !== activeClass);
      saveItems(familyKey, familyPosts);
      renderFamilyWall();
    }
    if (target === "records") {
      activityRecords = activityRecords.filter((record) => record.recordClass !== activeClass);
      saveItems(recordsKey, activityRecords);
      renderRecords();
    }
  });
});

bindPreview('input[name="photo"]', "#familyPreview");
bindPreview('input[name="activityPhoto"]', "#recordPreview");
recordForm.elements.activityDate.value = new Date().toISOString().slice(0, 10);
removeExistingBlockedContent();
renderAll();
