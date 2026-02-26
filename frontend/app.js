const outputEl = document.getElementById("output");
const checkHealthBtn = document.getElementById("checkHealthBtn");
const createUserForm = document.getElementById("createUserForm");
const createOrderForm = document.getElementById("createOrderForm");

function baseUrls() {
  return {
    user: document.getElementById("userBaseUrl").value.trim().replace(/\/$/, ""),
    order: document.getElementById("orderBaseUrl").value.trim().replace(/\/$/, "")
  };
}

function render(data, isError = false) {
  outputEl.textContent =
    typeof data === "string" ? data : JSON.stringify(data, null, 2);
  outputEl.className = isError ? "status-bad" : "status-ok";
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });

  let payload;
  try {
    payload = await response.json();
  } catch (_error) {
    payload = { message: "No JSON response body." };
  }

  if (!response.ok) {
    throw new Error(
      `${response.status} ${response.statusText}\n${JSON.stringify(payload, null, 2)}`
    );
  }

  return payload;
}

checkHealthBtn.addEventListener("click", async () => {
  const { user, order } = baseUrls();
  try {
    const [userHealth, orderHealth] = await Promise.all([
      request(`${user}/health`),
      request(`${order}/health`)
    ]);
    render({ userHealth, orderHealth });
  } catch (error) {
    render(error.message, true);
  }
});

createUserForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const { user } = baseUrls();
  const body = {
    name: document.getElementById("userName").value.trim(),
    email: document.getElementById("userEmail").value.trim()
  };

  try {
    const payload = await request(`${user}/api/users`, {
      method: "POST",
      body: JSON.stringify(body)
    });
    if (payload && payload._id) {
      document.getElementById("orderUserId").value = payload._id;
    }
    render(payload);
  } catch (error) {
    render(error.message, true);
  }
});

createOrderForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const { order } = baseUrls();

  const quantity = Number(document.getElementById("itemQuantity").value);
  const price = Number(document.getElementById("itemPrice").value);
  const body = {
    userId: document.getElementById("orderUserId").value.trim(),
    items: [
      {
        name: document.getElementById("itemName").value.trim(),
        quantity,
        price
      }
    ],
    totalPrice: Number((quantity * price).toFixed(2))
  };

  try {
    const payload = await request(`${order}/api/orders`, {
      method: "POST",
      body: JSON.stringify(body)
    });
    render(payload);
  } catch (error) {
    render(error.message, true);
  }
});
