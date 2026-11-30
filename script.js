// Вымышленные данные для демонстрации
const accounts = {
  SK1799990000001234567890: {
    owner: "Тестовый клиент А",
    status: "Активен", statusClass: "active",
    balance: 4850.75, blocked: 120,
    type: "Текущий", clientId: "DEMO-0001",
    opened: "15.03.2022", check: "Пройдена",
    operations: [
      ["28.11.2026", "Зачисление зарплаты", 1850],
      ["27.11.2026", "Оплата коммунальных услуг", -142.3],
      ["25.11.2026", "Покупка в магазине", -56.45]
    ]
  },
  SK2299990000009876543210: {
    owner: "Тестовый клиент Б",
    status: "Ограничен", statusClass: "limited",
    balance: 920.4, blocked: 300,
    type: "Сберегательный", clientId: "DEMO-0002",
    opened: "02.09.2024", check: "Нужно обновить документы",
    operations: [
      ["26.11.2026", "Пополнение счёта", 200],
      ["20.11.2026", "Перевод на другой счёт", -75]
    ]
  }
};

const clean = value => value.replace(/\s/g, "").toUpperCase();
const group = value => value.replace(/(.{4})/g, "$1 ").trim();
const money = value =>
  new Intl.NumberFormat("ru-RU", { style: "currency", currency: "EUR" }).format(value);

// Проверка контрольной суммы IBAN (MOD 97)
function isValidIban(iban) {
  const moved = iban.slice(4) + iban.slice(0, 4);
  const digits = moved.replace(/[A-Z]/g, ch => ch.charCodeAt(0) - 55);
  let rest = 0;
  for (const d of digits) rest = (rest * 10 + Number(d)) % 97;
  return rest === 1;
}

function initSearch(form) {
  const input = document.getElementById("iban");
  const error = document.getElementById("error");

  input.addEventListener("input", () => {
    input.value = group(clean(input.value).replace(/[^A-Z0-9]/g, "").slice(0, 24));
    error.textContent = "";
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const iban = clean(input.value);

    if (!/^SK\d{22}$/.test(iban)) {
      error.textContent = "Введите SK и ещё 22 цифры.";
    } else if (!isValidIban(iban)) {
      error.textContent = "Ошибка контрольной суммы. Проверьте IBAN.";
    } else if (!accounts[iban]) {
      error.textContent = "Счёт не найден в тестовой базе.";
    } else {
      try {
        sessionStorage.setItem("demoIban", iban);
        location.href = "account.html";
      } catch {
        error.textContent = "Разрешите хранение данных в браузере.";
      }
    }
  });
}

function initAccount(card) {
  let iban = null;
  try { iban = sessionStorage.getItem("demoIban"); } catch {}
  const data = accounts[iban];

  if (!data) {
    location.replace("index.html");
    return;
  }

  const set = (id, text) => (document.getElementById(id).textContent = text);

  ["owner", "type", "clientId", "opened", "check", "status"]
    .forEach(key => set(key, data[key]));
  set("accountIban", group(iban));
  set("balance", money(data.balance));
  set("blocked", money(data.blocked));
  set("available", money(data.balance - data.blocked));
  document.getElementById("status").classList.add(data.statusClass);

  const body = document.getElementById("operations");
  data.operations.forEach(([date, text, sum]) => {
    const row = body.insertRow();
    row.insertCell().textContent = date;
    row.insertCell().textContent = text;
    const cell = row.insertCell();
    cell.textContent = (sum > 0 ? "+" : "") + money(sum);
    if (sum > 0) cell.className = "income";
  });

  card.hidden = false;
}

// Фон: ночной город
function drawCity() {
  const canvas = document.getElementById("city");
  const ctx = canvas.getContext("2d");
  const w = (canvas.width = window.innerWidth);
  const h = (canvas.height = window.innerHeight);

  // Постоянная "случайность", чтобы город не менялся
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#02060e");
  sky.addColorStop(1, "#12365a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  [["#0c2037", 0.38], ["#06101f", 0.27]].forEach(([color, maxHeight]) => {
    for (let x = 0; x < w; ) {
      const width = 35 + random() * 60;
      const height = h * (0.08 + random() * maxHeight);
      ctx.fillStyle = color;
      ctx.fillRect(x, h - height, width, height);

      for (let wx = x + 6; wx < x + width - 6; wx += 10) {
        for (let wy = h - height + 8; wy < h - 6; wy += 13) {
          if (random() > 0.78) {
            ctx.fillStyle = random() > 0.4 ? "#6ec9e8" : "#e8bd78";
            ctx.fillRect(wx, wy, 3, 5);
          }
        }
      }
      x += width + 2;
    }
  });
}

drawCity();
window.addEventListener("resize", drawCity);

const searchForm = document.getElementById("searchForm");
const accountCard = document.getElementById("account");
if (searchForm) initSearch(searchForm);
if (accountCard) initAccount(accountCard);
